export type CognitiveLevel = 'nhan_biet' | 'hieu' | 'van_dung';

export type EssayGenreId =
  | 'nlvh_truyen'
  | 'nlvh_tho'
  | 'nlxh_con_nguoi'
  | 'nlxh_thien_nhien';

export type LessonGenre =
  | 'Truyện truyền kì'
  | 'Thơ song thất lục bát'
  | 'Truyện thơ Nôm'
  | 'Văn bản nghị luận'
  | 'Bi kịch'
  | 'Truyện trinh thám'
  | 'Thơ tám chữ & tự do'
  | 'Văn bản thông tin';

export interface CurriculumUnit {
  id: string;
  order: number;
  semester: 1 | 2;
  title: string;
  genre: LessonGenre;
  coreTexts: string[];
  readingFocus: string[];
  writingFocus: string;
  speakingFocus: string;
  externalPairTitle: string;
  externalPairAuthor: string;
  practiceReadingId?: string;
  practiceWritingId?: EssayGenreId;
}

export interface ReadingQuestion {
  id: string;
  level: CognitiveLevel;
  label: string;
  points: number;
  prompt: string;
  hint: string;
  sampleAnswer: string;
  rubricKeywords: string[];
}

export interface ReadingPassage {
  id: string;
  title: string;
  author: string;
  genreLabel: string;
  textType: 'tho' | 'truyen' | 'nghi_luan';
  themeTitle: string;
  sourceCitation: string;
  noteOutsideBook: string;
  coverImage?: string;
  excerptLines: string[];
  genreTraits: string[];
  questions: ReadingQuestion[];
}

export interface MindMapBranch {
  id: 'mo_bai' | 'than_bai' | 'ket_bai';
  title: string;
  subtitle: string;
  guideQuestions: string[];
  subNodes: {
    id: string;
    label: string;
    tip: string;
    exampleLine: string;
  }[];
}

export interface EssayTemplate {
  id: EssayGenreId;
  shortTitle: string;
  title: string;
  category: 'Nghị luận văn học' | 'Nghị luận xã hội';
  weightNote: string;
  targetWords: string;
  coverImage?: string;
  genreCharacteristics: string[];
  samplePrompt: string;
  sampleSource: string;
  branches: MindMapBranch[];
  modelParagraphs: {
    moBai: string;
    thanBai: string;
    ketBai: string;
  };
  commonMistakes: string[];
}

export interface FlashcardItem {
  id: string;
  category:
    | 'Đặc trưng truyện'
    | 'Đặc trưng thơ'
    | 'Biện pháp tu từ'
    | 'Nghị luận văn học'
    | 'Nghị luận xã hội';
  front: string;
  back: string;
  example: string;
  tip: string;
}

export interface QuizQuestion {
  id: string;
  level: CognitiveLevel;
  topic: string;
  prompt: string;
  options: string[];
  correctIndex: number;
  explanation: string;
}

export interface PodcastTurn {
  speaker: 'Minh Anh' | 'Gia Huy';
  role: string;
  text: string;
}

export interface PodcastEpisode {
  id: string;
  episodeNumber: string;
  title: string;
  durationLabel: string;
  topic: string;
  summary: string;
  keyTakeaways: string[];
  turns: PodcastTurn[];
}

export interface ExpressionFix {
  original: string;
  suggestion: string;
  reason: string;
}

export interface EvaluationFeedback {
  mode: 'reading' | 'writing';
  totalScore: number;
  maxScore: number;
  scoreBreakdown: {
    label: string;
    score: number;
    maxScore: number;
    comment: string;
  }[];
  tierLabel: string;
  encouragement: string;
  strengths: string[];
  errors: string[];
  expressionFixes: ExpressionFix[];
  revisionRequirements: string[];
}

export interface SubmissionRecord {
  id: string;
  mode: 'reading' | 'writing';
  targetId: string;
  targetTitle: string;
  attempt: number;
  timestamp: string;
  totalScore: number;
  maxScore: number;
  nhanBietScore?: number;
  hieuScore?: number;
  vanDungScore?: number;
  writingScore?: number;
  improvedBy?: number;
  summaryNote: string;
}

export interface StudentProgressState {
  studentName: string;
  xp: number;
  streakDays: number;
  lastActiveDate: string;
  masteredFlashcardIds: string[];
  reviewFlashcardIds: string[];
  quizBestAccuracy: number;
  quizAttempts: number;
  listenedPodcastIds: string[];
  completedRevisionCount: number;
  submissions: SubmissionRecord[];
}

export interface BadgeDefinition {
  id: string;
  title: string;
  description: string;
  icon: string;
  unlocked: boolean;
  progressLabel: string;
}

export interface StudyRecommendation {
  id: string;
  skillLabel: string;
  reason: string;
  actionLabel: string;
  route: string;
  priority: 'cao' | 'trung_binh' | 'duy_tri';
}

export type FourLevelCognitive =
  | 'nhan_biet'
  | 'thong_hieu'
  | 'van_dung'
  | 'van_dung_cao';

export interface GeneratedReadingItem {
  id: string;
  level: FourLevelCognitive;
  levelLabel: string;
  points: number;
  question: string;
  rubricPoints: string[];
  commonMistake: string;
  fixTip: string;
}

export interface GeneratedWritingRubricRow {
  criterion: string;
  maxPoints: number;
  requirement: string;
}

export interface GeneratedExamSet {
  id: string;
  createdAt: string;
  title: string;
  sourceLabel: string;
  genreDetected: string;
  mainTheme: string;
  passageText: string;
  readingTotalPoints: number;
  writingTotalPoints: number;
  readingQuestions: GeneratedReadingItem[];
  writingPrompt: string;
  writingType: string;
  writingTargetWords: string;
  writingRubric: GeneratedWritingRubricRow[];
  writingCommonMistakes: {
    mistake: string;
    fix: string;
  }[];
  teacherSummaryNote: string;
}

export interface RubricChecklistStep {
  stepNumber: number;
  title: string;
  checkQuestion: string;
  targetScope: 'Cả 2 đề' | 'Đề NLXH' | 'Đề NLVH';
  howToFix: string;
}

export interface WritingPromptCard {
  prompt: string;
  focusLabel: string;
  targetWords: string;
  keyRequirement: string;
  outlinePoints: string[];
  evidenceOrArtTips: string[];
}

export interface GeneratedWritingPair {
  id: string;
  createdAt: string;
  title: string;
  sourceLabel: string;
  passageText: string;
  nlxh: WritingPromptCard;
  nlvh: WritingPromptCard;
  checklist5Steps: RubricChecklistStep[];
  teacherNote: string;
}
