import type { AssessmentQuizItem } from './assessment-data';

export interface StudentSubmissionRecord {
  id: string;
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
  teacherEssayScore?: number;
  teacherComment?: string;
}

export function normalizeStudentKey(className: string, fullName: string): string {
  const strip = (s: string): string =>
    s
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .replace(/đ/g, 'd')
      .replace(/Đ/g, 'd')
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '_')
      .replace(/^_+|_+$/g, '');

  const cls = strip(className) || 'lop';
  const name = strip(fullName) || 'hs';
  const combined = `${cls}_${name}`.slice(0, 78);
  return combined.length >= 2 ? combined : `${combined}_hs`;
}

export function buildSubmissionDocId(
  studentKey: string,
  assessmentId: string,
  attempt: 1 | 2,
): string {
  return `${studentKey}__${assessmentId}__lan${attempt}`;
}

export function countVietnameseWords(text: string): number {
  const cleaned = text.trim();
  if (!cleaned) return 0;
  return cleaned.split(/\s+/).filter(Boolean).length;
}

export function scoreAssessmentQuiz(
  questions: AssessmentQuizItem[],
  selectedIndices: number[],
): {
  correctCount: number;
  totalCount: number;
  score: number;
  maxScore: number;
  missedItems: { index: number; prompt: string; correctText: string; hint: string }[];
} {
  let correctCount = 0;
  let score = 0;
  let maxScore = 0;
  const missedItems: {
    index: number;
    prompt: string;
    correctText: string;
    hint: string;
  }[] = [];

  questions.forEach((q, idx) => {
    maxScore += q.points;
    const chosen = selectedIndices[idx] ?? -1;
    if (chosen === q.correctIndex) {
      correctCount += 1;
      score += q.points;
    } else {
      missedItems.push({
        index: idx + 1,
        prompt: q.prompt,
        correctText: q.options[q.correctIndex] ?? '',
        hint: q.hintOnMiss,
      });
    }
  });

  return {
    correctCount,
    totalCount: questions.length,
    score: Math.round(score * 100) / 100,
    maxScore: Math.round(maxScore * 100) / 100,
    missedItems,
  };
}

export function formatVietnameseTimestamp(date: Date): string {
  const pad = (n: number): string => String(n).padStart(2, '0');
  return `${pad(date.getDate())}/${pad(date.getMonth() + 1)}/${date.getFullYear()} ${pad(date.getHours())}:${pad(date.getMinutes())}`;
}

export function escapeCsvCell(raw: string | number | undefined | null): string {
  const str = raw === undefined || raw === null ? '' : String(raw);
  // Neutralize Excel/Sheets formula injection if cell begins with dangerous trigger characters
  const safe = /^[=+\-@\t\r]/.test(str) ? `'${str}` : str;
  const escaped = safe.replace(/"/g, '""');
  return `"${escaped}"`;
}

export function generateSubmissionsCsvWithBom(
  rows: StudentSubmissionRecord[],
): string {
  const headers = [
    'STT',
    'Họ và tên',
    'Lớp',
    'Đề kiểm tra',
    'Lần nộp',
    'Điểm trắc nghiệm',
    'Điểm TN tối đa',
    'Số câu TN đúng',
    'Điểm TN lần 1',
    'Tiến bộ TN',
    'Điểm tự luận (GV)',
    'Tổng điểm',
    'Trả lời Đọc hiểu 1',
    'Trả lời Đọc hiểu 2',
    'Bài viết tự luận',
    'Số từ tự luận',
    'Nhận xét GV',
    'Thời gian nộp',
  ];

  const lines: string[] = [headers.map((h) => escapeCsvCell(h)).join(',')];

  rows.forEach((r, idx) => {
    const hasTeacherScore =
      typeof r.teacherEssayScore === 'number' &&
      Number.isFinite(r.teacherEssayScore);
    const totalScore = hasTeacherScore
      ? Math.round((r.quizScore + (r.teacherEssayScore ?? 0)) * 100) / 100
      : r.quizScore;
    const improvement =
      r.attempt === 2 && typeof r.prevAttemptQuizScore === 'number'
        ? Math.round((r.quizScore - r.prevAttemptQuizScore) * 100) / 100
        : '';

    const cells = [
      idx + 1,
      r.fullName,
      r.className,
      r.assessmentTitle,
      `Lần ${r.attempt}`,
      r.quizScore,
      r.quizMaxScore,
      `${r.quizCorrectCount}/${r.quizTotalCount}`,
      r.prevAttemptQuizScore ?? '',
      improvement === '' ? '' : improvement > 0 ? `+${improvement}` : `${improvement}`,
      hasTeacherScore ? r.teacherEssayScore : 'Chưa chấm',
      totalScore,
      r.essayAnswers.readingQ1,
      r.essayAnswers.readingQ2,
      r.essayAnswers.essayText,
      r.essayWordCount,
      r.teacherComment ?? '',
      r.submittedAtText,
    ];
    lines.push(cells.map((c) => escapeCsvCell(c)).join(','));
  });

  // Prepend UTF-8 BOM so Microsoft Excel opens Vietnamese diacritics cleanly without garbled fonts
  return `\uFEFF${lines.join('\r\n')}`;
}

export function computeSubmissionStats(rows: StudentSubmissionRecord[]): {
  totalSubmissions: number;
  uniqueStudents: number;
  avgQuizScore: number;
  gradedCount: number;
} {
  if (rows.length === 0) {
    return {
      totalSubmissions: 0,
      uniqueStudents: 0,
      avgQuizScore: 0,
      gradedCount: 0,
    };
  }
  const uniqueStudents = new Set(rows.map((r) => r.studentKey)).size;
  const avgQuizScore =
    Math.round(
      (rows.reduce((sum, r) => sum + r.quizScore, 0) / rows.length) * 100,
    ) / 100;
  const gradedCount = rows.filter(
    (r) =>
      typeof r.teacherEssayScore === 'number' &&
      Number.isFinite(r.teacherEssayScore),
  ).length;

  return {
    totalSubmissions: rows.length,
    uniqueStudents,
    avgQuizScore,
    gradedCount,
  };
}
