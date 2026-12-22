import { isPlatformBrowser } from '@angular/common';
import { Injectable, PLATFORM_ID, computed, inject, signal } from '@angular/core';
import {
  buildStudyRecommendations,
  calculateOverallMastery,
  computeLevelFromXp,
  evaluateBadges,
} from './learning-logic';
import type { EvaluationFeedback, StudentProgressState, SubmissionRecord } from './models';

const STORAGE_KEY = 'van9_ketnoi_progress_v1';

function createTodayIso(): string {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

function defaultState(): StudentProgressState {
  return {
    studentName: 'Học sinh lớp 9',
    xp: 45,
    streakDays: 1,
    lastActiveDate: createTodayIso(),
    masteredFlashcardIds: ['fc-1'],
    reviewFlashcardIds: [],
    quizBestAccuracy: 0,
    quizAttempts: 0,
    listenedPodcastIds: [],
    completedRevisionCount: 0,
    submissions: [],
  };
}

@Injectable({ providedIn: 'root' })
export class ProgressStore {
  private readonly platformId = inject(PLATFORM_ID);
  private readonly isBrowser = isPlatformBrowser(this.platformId);

  private readonly stateSignal = signal<StudentProgressState>(this.loadInitial());

  readonly state = this.stateSignal.asReadonly();
  readonly levelInfo = computed(() => computeLevelFromXp(this.stateSignal().xp));
  readonly mastery = computed(() => calculateOverallMastery(this.stateSignal()));
  readonly badges = computed(() => evaluateBadges(this.stateSignal()));
  readonly unlockedBadgeCount = computed(
    () => this.badges().filter((b) => b.unlocked).length,
  );
  readonly recommendations = computed(() =>
    buildStudyRecommendations(this.stateSignal()),
  );

  private loadInitial(): StudentProgressState {
    if (!this.isBrowser) return defaultState();
    try {
      const raw = window.localStorage.getItem(STORAGE_KEY);
      if (!raw) return defaultState();
      const parsed = JSON.parse(raw) as Partial<StudentProgressState>;
      return {
        ...defaultState(),
        ...parsed,
        masteredFlashcardIds: Array.isArray(parsed.masteredFlashcardIds)
          ? parsed.masteredFlashcardIds
          : [],
        reviewFlashcardIds: Array.isArray(parsed.reviewFlashcardIds)
          ? parsed.reviewFlashcardIds
          : [],
        listenedPodcastIds: Array.isArray(parsed.listenedPodcastIds)
          ? parsed.listenedPodcastIds
          : [],
        submissions: Array.isArray(parsed.submissions) ? parsed.submissions : [],
      };
    } catch {
      return defaultState();
    }
  }

  private persist(next: StudentProgressState): void {
    const today = createTodayIso();
    let streak = next.streakDays;
    if (next.lastActiveDate !== today) {
      const prevTime = new Date(next.lastActiveDate).getTime();
      const currTime = new Date(today).getTime();
      const diffDays = Math.round((currTime - prevTime) / (1000 * 60 * 60 * 24));
      streak = diffDays === 1 ? streak + 1 : 1;
    }
    const updated: StudentProgressState = {
      ...next,
      streakDays: streak,
      lastActiveDate: today,
    };
    this.stateSignal.set(updated);
    if (this.isBrowser) {
      try {
        window.localStorage.setItem(STORAGE_KEY, JSON.stringify(updated));
      } catch {
        // Ignore storage quota errors
      }
    }
  }

  updateStudentName(name: string): void {
    const cleaned = name.trim().slice(0, 40) || 'Học sinh lớp 9';
    this.persist({ ...this.stateSignal(), studentName: cleaned });
  }

  markFlashcard(cardId: string, mastered: boolean): void {
    const current = this.stateSignal();
    const masteredSet = new Set(current.masteredFlashcardIds);
    const reviewSet = new Set(current.reviewFlashcardIds);
    let xpBonus = 0;

    if (mastered) {
      if (!masteredSet.has(cardId)) xpBonus = 10;
      masteredSet.add(cardId);
      reviewSet.delete(cardId);
    } else {
      masteredSet.delete(cardId);
      reviewSet.add(cardId);
    }

    this.persist({
      ...current,
      xp: current.xp + xpBonus,
      masteredFlashcardIds: Array.from(masteredSet),
      reviewFlashcardIds: Array.from(reviewSet),
    });
  }

  recordQuizResult(accuracy: number, xpEarned: number): void {
    const current = this.stateSignal();
    this.persist({
      ...current,
      xp: current.xp + xpEarned,
      quizAttempts: current.quizAttempts + 1,
      quizBestAccuracy: Math.max(current.quizBestAccuracy, accuracy),
    });
  }

  markPodcastListened(episodeId: string): void {
    const current = this.stateSignal();
    if (current.listenedPodcastIds.includes(episodeId)) return;
    this.persist({
      ...current,
      xp: current.xp + 25,
      listenedPodcastIds: [...current.listenedPodcastIds, episodeId],
    });
  }

  recordEvaluationSubmission(
    targetId: string,
    targetTitle: string,
    attempt: number,
    feedback: EvaluationFeedback,
  ): { xpEarned: number; improvedBy: number | undefined } {
    const current = this.stateSignal();
    const previousForTarget = current.submissions.find(
      (s) => s.targetId === targetId && s.mode === feedback.mode,
    );
    const improvedBy = previousForTarget
      ? Math.round((feedback.totalScore - previousForTarget.totalScore) * 100) / 100
      : undefined;

    const findBreakdown = (keyword: string): number | undefined => {
      const hit = feedback.scoreBreakdown.find((b) =>
        b.label.toLowerCase().includes(keyword),
      );
      return hit?.score;
    };

    const record: SubmissionRecord = {
      id: `${targetId}-${Date.now()}`,
      mode: feedback.mode,
      targetId,
      targetTitle,
      attempt,
      timestamp: createTodayIso(),
      totalScore: feedback.totalScore,
      maxScore: feedback.maxScore,
      nhanBietScore:
        feedback.mode === 'reading' ? findBreakdown('nhận biết') : undefined,
      hieuScore:
        feedback.mode === 'reading' ? findBreakdown('hiểu') : undefined,
      vanDungScore:
        feedback.mode === 'reading' ? findBreakdown('vận dụng') : undefined,
      writingScore: feedback.mode === 'writing' ? feedback.totalScore : undefined,
      improvedBy,
      summaryNote: feedback.tierLabel,
    };

    const isRevision = attempt >= 2;
    const baseXp = feedback.mode === 'writing' ? 40 : 35;
    const improvementBonus = improvedBy && improvedBy > 0 ? 25 : 0;
    const revisionBonus = isRevision ? 15 : 0;
    const xpEarned = baseXp + improvementBonus + revisionBonus;

    this.persist({
      ...current,
      xp: current.xp + xpEarned,
      completedRevisionCount: current.completedRevisionCount + (isRevision ? 1 : 0),
      submissions: [record, ...current.submissions].slice(0, 30),
    });

    return { xpEarned, improvedBy };
  }

  resetProgress(): void {
    this.persist(defaultState());
  }
}
