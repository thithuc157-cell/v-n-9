import { isPlatformBrowser } from '@angular/common';
import { Injectable, PLATFORM_ID, computed, inject, signal } from '@angular/core';
import { getApp, getApps, initializeApp, type FirebaseApp } from 'firebase/app';
import {
  GoogleAuthProvider,
  getAuth,
  onAuthStateChanged,
  signInWithPopup,
  signOut,
  type Auth,
  type User,
} from 'firebase/auth';
import {
  collection,
  deleteDoc,
  doc,
  getDocFromServer,
  getDocs,
  getFirestore,
  limit,
  orderBy,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  type Firestore,
} from 'firebase/firestore';
import firebaseConfig from '../../../firebase-applet-config.json';
import {
  buildSubmissionDocId,
  type StudentSubmissionRecord,
} from './submission-logic';

export enum OperationType {
  CREATE = 'create',
  UPDATE = 'update',
  DELETE = 'delete',
  LIST = 'list',
  GET = 'get',
  WRITE = 'write',
}

export interface FirestoreErrorInfo {
  error: string;
  operationType: OperationType;
  path: string | null;
  authInfo: {
    userId?: string | null;
    email?: string | null;
    emailVerified?: boolean | null;
    isAnonymous?: boolean | null;
    tenantId?: string | null;
    providerInfo?: {
      providerId?: string | null;
      email?: string | null;
    }[];
  };
}

export interface CreateSubmissionPayload {
  studentKey: string;
  fullName: string;
  className: string;
  assessmentId: string;
  assessmentTitle: string;
  attempt: 1 | 2;
  quizScore: number;
  quizMaxScore: number;
  quizCorrectCount: number;
  quizTotalCount: number;
  quizAnswers: number[];
  essayAnswers: {
    readingQ1: string;
    readingQ2: string;
    essayText: string;
  };
  essayWordCount: number;
  prevAttemptQuizScore?: number;
  submittedAtText: string;
}

const SUBMISSIONS_COLLECTION = 'student_submissions';
const BOOTSTRAP_TEACHER_EMAIL = 'thithuc157@gmail.com';

@Injectable({ providedIn: 'root' })
export class FirebaseService {
  private readonly platformId = inject(PLATFORM_ID);
  private readonly isBrowser = isPlatformBrowser(this.platformId);

  private app: FirebaseApp | null = null;
  private db: Firestore | null = null;
  private auth: Auth | null = null;
  private readonly googleProvider = new GoogleAuthProvider();

  readonly user = signal<User | null>(null);
  readonly authReady = signal(false);
  readonly isAuthorizedTeacher = computed(() => {
    const u = this.user();
    return Boolean(u && u.emailVerified);
  });
  readonly isBootstrapTeacher = computed(() => {
    const u = this.user();
    return Boolean(u && u.email === BOOTSTRAP_TEACHER_EMAIL && u.emailVerified);
  });

  constructor() {
    if (this.isBrowser) {
      this.initBrowserFirebase();
    } else {
      this.authReady.set(true);
    }
  }

  private initBrowserFirebase(): void {
    this.app = getApps().length ? getApp() : initializeApp(firebaseConfig);
    // Always pass explicit firestoreDatabaseId (never rely on '(default)')
    this.db = getFirestore(this.app, firebaseConfig.firestoreDatabaseId);
    this.auth = getAuth(this.app);

    onAuthStateChanged(this.auth, (u) => {
      this.user.set(u);
      this.authReady.set(true);
    });

    void this.testConnection();
  }

  private async testConnection(): Promise<void> {
    if (!this.db) return;
    try {
      await getDocFromServer(doc(this.db, 'test', 'connection'));
    } catch (error) {
      if (
        error instanceof Error &&
        error.message.includes('the client is offline')
      ) {
        console.error('Please check your Firebase configuration.');
      }
    }
  }

  private handleFirestoreError(
    error: unknown,
    operationType: OperationType,
    path: string | null,
  ): never {
    const u = this.auth?.currentUser;
    const errInfo: FirestoreErrorInfo = {
      error: error instanceof Error ? error.message : String(error),
      authInfo: {
        userId: u?.uid ?? null,
        email: u?.email ?? null,
        emailVerified: u?.emailVerified ?? null,
        isAnonymous: u?.isAnonymous ?? null,
        tenantId: u?.tenantId ?? null,
        providerInfo:
          u?.providerData?.map((provider) => ({
            providerId: provider.providerId,
            email: provider.email,
          })) ?? [],
      },
      operationType,
      path,
    };
    console.error('Firestore Error: ', JSON.stringify(errInfo));
    throw new Error(JSON.stringify(errInfo));
  }

  async signInTeacherWithGoogle(): Promise<User> {
    if (!this.auth) {
      throw new Error('Firebase chưa sẵn sàng trên trình duyệt.');
    }
    const result = await signInWithPopup(this.auth, this.googleProvider);
    this.user.set(result.user);
    return result.user;
  }

  async signOutTeacher(): Promise<void> {
    if (!this.auth) return;
    await signOut(this.auth);
    this.user.set(null);
  }

  async submitStudentAssessment(
    payload: CreateSubmissionPayload,
  ): Promise<{ docId: string; status: 'created' | 'already_submitted' }> {
    if (!this.db) {
      throw new Error('Firebase chỉ khả dụng trên trình duyệt.');
    }

    const docId = buildSubmissionDocId(
      payload.studentKey,
      payload.assessmentId,
      payload.attempt,
    );
    const path = `${SUBMISSIONS_COLLECTION}/${docId}`;

    const docData: Record<string, unknown> = {
      studentKey: payload.studentKey.slice(0, 80),
      fullName: payload.fullName.trim().slice(0, 80),
      className: payload.className.trim().slice(0, 20),
      assessmentId: payload.assessmentId.slice(0, 64),
      assessmentTitle: payload.assessmentTitle.trim().slice(0, 160),
      attempt: payload.attempt,
      quizScore: Number(payload.quizScore),
      quizMaxScore: Number(payload.quizMaxScore),
      quizCorrectCount: Math.round(payload.quizCorrectCount),
      quizTotalCount: Math.round(payload.quizTotalCount),
      quizAnswers: payload.quizAnswers.slice(0, 20).map((n) => Number(n)),
      essayAnswers: {
        readingQ1: payload.essayAnswers.readingQ1.slice(0, 2000),
        readingQ2: payload.essayAnswers.readingQ2.slice(0, 2000),
        essayText: payload.essayAnswers.essayText.slice(0, 4000),
      },
      essayWordCount: Math.min(5000, Math.max(0, Math.round(payload.essayWordCount))),
      submittedAt: serverTimestamp(),
      submittedAtText: payload.submittedAtText.slice(0, 40),
    };

    if (
      payload.attempt === 2 &&
      typeof payload.prevAttemptQuizScore === 'number' &&
      Number.isFinite(payload.prevAttemptQuizScore)
    ) {
      docData['prevAttemptQuizScore'] = Math.max(
        0,
        Math.min(10, Number(payload.prevAttemptQuizScore)),
      );
    }

    try {
      await setDoc(doc(this.db, SUBMISSIONS_COLLECTION, docId), docData);
      return { docId, status: 'created' };
    } catch (error) {
      const msg = error instanceof Error ? error.message : String(error);
      if (/permission-denied|PERMISSION_DENIED|Missing or insufficient permissions/i.test(msg)) {
        // Deterministic doc ID already exists on server -> student already submitted this attempt
        return { docId, status: 'already_submitted' };
      }
      this.handleFirestoreError(error, OperationType.CREATE, path);
    }
  }

  async listAllSubmissions(): Promise<StudentSubmissionRecord[]> {
    if (!this.db) return [];
    const uid = this.auth?.currentUser?.uid;
    if (!uid) {
      throw new Error('Vui lòng đăng nhập Google giáo viên trước khi tải danh sách bài nộp.');
    }

    const path = SUBMISSIONS_COLLECTION;
    try {
      const q = query(
        collection(this.db, path),
        orderBy('submittedAt', 'desc'),
        limit(300),
      );
      const snap = await getDocs(q);
      return snap.docs.map((d) => {
        const raw = d.data() as Record<string, unknown>;
        const essayRaw = (raw['essayAnswers'] ?? {}) as Record<string, unknown>;
        return {
          id: d.id,
          studentKey: String(raw['studentKey'] ?? ''),
          fullName: String(raw['fullName'] ?? ''),
          className: String(raw['className'] ?? ''),
          assessmentId: String(raw['assessmentId'] ?? ''),
          assessmentTitle: String(raw['assessmentTitle'] ?? ''),
          attempt: raw['attempt'] === 2 ? 2 : 1,
          quizScore: Number(raw['quizScore'] ?? 0),
          quizMaxScore: Number(raw['quizMaxScore'] ?? 5),
          quizCorrectCount: Number(raw['quizCorrectCount'] ?? 0),
          quizTotalCount: Number(raw['quizTotalCount'] ?? 5),
          quizAnswers: Array.isArray(raw['quizAnswers'])
            ? raw['quizAnswers'].map((x) => Number(x))
            : [],
          essayAnswers: {
            readingQ1: String(essayRaw['readingQ1'] ?? ''),
            readingQ2: String(essayRaw['readingQ2'] ?? ''),
            essayText: String(essayRaw['essayText'] ?? ''),
          },
          essayWordCount: Number(raw['essayWordCount'] ?? 0),
          prevAttemptQuizScore:
            typeof raw['prevAttemptQuizScore'] === 'number'
              ? raw['prevAttemptQuizScore']
              : undefined,
          submittedAtText: String(raw['submittedAtText'] ?? ''),
          teacherEssayScore:
            typeof raw['teacherEssayScore'] === 'number'
              ? raw['teacherEssayScore']
              : undefined,
          teacherComment:
            typeof raw['teacherComment'] === 'string'
              ? raw['teacherComment']
              : undefined,
        };
      });
    } catch (error) {
      this.handleFirestoreError(error, OperationType.LIST, path);
    }
  }

  async saveTeacherGrade(
    docId: string,
    teacherEssayScore: number,
    teacherComment: string,
  ): Promise<void> {
    if (!this.db) return;
    const path = `${SUBMISSIONS_COLLECTION}/${docId}`;
    const clampedScore = Math.max(
      0,
      Math.min(10, Math.round(teacherEssayScore * 4) / 4),
    );
    const cleanedComment = teacherComment.trim().slice(0, 1000);

    try {
      await updateDoc(doc(this.db, SUBMISSIONS_COLLECTION, docId), {
        teacherEssayScore: clampedScore,
        teacherComment: cleanedComment,
        gradedAt: serverTimestamp(),
      });
    } catch (error) {
      this.handleFirestoreError(error, OperationType.UPDATE, path);
    }
  }

  async deleteSubmission(docId: string): Promise<void> {
    if (!this.db) return;
    const path = `${SUBMISSIONS_COLLECTION}/${docId}`;
    try {
      await deleteDoc(doc(this.db, SUBMISSIONS_COLLECTION, docId));
    } catch (error) {
      this.handleFirestoreError(error, OperationType.DELETE, path);
    }
  }
}
