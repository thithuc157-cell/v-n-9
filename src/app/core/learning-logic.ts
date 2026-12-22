import type {
  BadgeDefinition,
  StudentProgressState,
  StudyRecommendation,
} from './models';

export interface LevelInfo {
  level: number;
  title: string;
  currentXp: number;
  minXp: number;
  nextXp: number;
  percentToNext: number;
}

export interface SkillMasterySummary {
  nhanBietPct: number;
  hieuPct: number;
  vanDungPct: number;
  vietPct: number;
  readingOutOf6: number;
  writingOutOf4: number;
  overallOutOf10: number;
  hasReadingData: boolean;
  hasWritingData: boolean;
}

export interface EncouragementMessage {
  tierLabel: 'Xuất sắc' | 'Tốt' | 'Khá' | 'Đạt' | 'Cần cố gắng';
  message: string;
}

export function clampScore(value: number, max: number): number {
  if (!Number.isFinite(value) || max <= 0) return 0;
  const rounded = Math.round(value * 4) / 4;
  return Math.max(0, Math.min(max, rounded));
}

export function calculateReadingScore(
  nhanBiet: number,
  hieu: number,
  vanDung: number,
): {
  nhanBiet: number;
  hieu: number;
  vanDung: number;
  total: number;
  percent: number;
} {
  const nb = clampScore(nhanBiet, 2.0);
  const h = clampScore(hieu, 3.0);
  const vd = clampScore(vanDung, 1.0);
  const total = Math.round((nb + h + vd) * 100) / 100;
  const percent = Math.round((total / 6.0) * 100);
  return { nhanBiet: nb, hieu: h, vanDung: vd, total, percent };
}

export function calculateOverallMastery(
  state: StudentProgressState,
): SkillMasterySummary {
  const readingSubs = state.submissions.filter((s) => s.mode === 'reading');
  const writingSubs = state.submissions.filter((s) => s.mode === 'writing');

  const avg = (items: number[]): number =>
    items.length === 0
      ? 0
      : items.reduce((sum, v) => sum + v, 0) / items.length;

  const hasReadingData = readingSubs.length > 0;
  const hasWritingData = writingSubs.length > 0;

  const avgNb = avg(readingSubs.map((s) => s.nhanBietScore ?? 0));
  const avgH = avg(readingSubs.map((s) => s.hieuScore ?? 0));
  const avgVd = avg(readingSubs.map((s) => s.vanDungScore ?? 0));
  const avgW = avg(writingSubs.map((s) => s.writingScore ?? s.totalScore));

  const readingOutOf6 = hasReadingData
    ? Math.round((avgNb + avgH + avgVd) * 100) / 100
    : 0;
  const writingOutOf4 = hasWritingData ? Math.round(avgW * 100) / 100 : 0;
  const overallOutOf10 =
    Math.round((readingOutOf6 + writingOutOf4) * 100) / 100;

  return {
    nhanBietPct: hasReadingData ? Math.round((avgNb / 2.0) * 100) : 0,
    hieuPct: hasReadingData ? Math.round((avgH / 3.0) * 100) : 0,
    vanDungPct: hasReadingData ? Math.round((avgVd / 1.0) * 100) : 0,
    vietPct: hasWritingData ? Math.round((avgW / 4.0) * 100) : 0,
    readingOutOf6,
    writingOutOf4,
    overallOutOf10,
    hasReadingData,
    hasWritingData,
  };
}

export function getEncouragementByScore(
  score: number,
  maxScore: number,
): EncouragementMessage {
  const ratio = maxScore > 0 ? score / maxScore : 0;

  if (ratio >= 0.9) {
    return {
      tierLabel: 'Xuất sắc',
      message:
        'Bài làm rất tinh tế và giàu cảm xúc văn chương! Em nắm chắc đặc trưng thể loại, lập luận mạch lạc và có dấu ấn riêng.',
    };
  }
  if (ratio >= 0.78) {
    return {
      tierLabel: 'Tốt',
      message:
        'Phong độ rất đáng khen! Em đã hiểu sâu ngữ liệu và diễn đạt trôi chảy. Chỉnh thêm vài chi tiết gợi ý là sẽ chạm mức điểm tối đa.',
    };
  }
  if (ratio >= 0.62) {
    return {
      tierLabel: 'Khá',
      message:
        'Em đang đi rất đúng hướng! Nền tảng ý chính đã có, hãy trau chuốt thêm dẫn chứng và cách liên kết câu để bài thuyết phục hơn nữa nhé.',
    };
  }
  if (ratio >= 0.45) {
    return {
      tierLabel: 'Đạt',
      message:
        'Khởi đầu tích cực! Em đã bám được câu hỏi cơ bản. Đọc kĩ lại gợi ý lỗi sai bên dưới rồi thử chỉnh sửa và gửi lại để nâng điểm nhé.',
    };
  }
  return {
    tierLabel: 'Cần cố gắng',
    message:
      'Đừng nản nhé, mỗi lần sửa bài là một bước tiến lớn! Hãy đọc lại ngữ liệu từng câu, gạch chân từ khóa chính rồi viết lại thật rõ ý.',
  };
}

const LEVEL_THRESHOLDS: { level: number; minXp: number; title: string }[] = [
  { level: 1, minXp: 0, title: 'Mầm Văn' },
  { level: 2, minXp: 120, title: 'Người Đọc Tinh Ý' },
  { level: 3, minXp: 280, title: 'Bạn Của Ngữ Liệu' },
  { level: 4, minXp: 500, title: 'Cây Bút Vững Vàng' },
  { level: 5, minXp: 800, title: 'Người Giữ Hồn Thơ' },
  { level: 6, minXp: 1200, title: 'Thủ Lĩnh Văn 9' },
];

export function computeLevelFromXp(xp: number): LevelInfo {
  const safeXp = Math.max(0, Math.floor(xp));
  let current = LEVEL_THRESHOLDS[0];
  let next = LEVEL_THRESHOLDS[1];

  for (let i = 0; i < LEVEL_THRESHOLDS.length; i++) {
    if (safeXp >= LEVEL_THRESHOLDS[i].minXp) {
      current = LEVEL_THRESHOLDS[i];
      next = LEVEL_THRESHOLDS[i + 1] ?? {
        level: current.level + 1,
        minXp: current.minXp + 500,
        title: current.title,
      };
    }
  }

  const span = Math.max(1, next.minXp - current.minXp);
  const pct = Math.min(100, Math.round(((safeXp - current.minXp) / span) * 100));

  return {
    level: current.level,
    title: current.title,
    currentXp: safeXp,
    minXp: current.minXp,
    nextXp: next.minXp,
    percentToNext: pct,
  };
}

export function calculateQuizScore(
  correctCount: number,
  totalQuestions: number,
  maxStreak: number,
): { accuracy: number; xpEarned: number; encouragement: EncouragementMessage } {
  const safeTotal = Math.max(1, totalQuestions);
  const safeCorrect = Math.max(0, Math.min(safeTotal, correctCount));
  const accuracy = Math.round((safeCorrect / safeTotal) * 100);
  const streakBonus = Math.min(40, Math.max(0, maxStreak - 1) * 8);
  const xpEarned = safeCorrect * 15 + streakBonus;
  const encouragement = getEncouragementByScore(safeCorrect, safeTotal);
  return { accuracy, xpEarned, encouragement };
}

export function evaluateBadges(
  state: StudentProgressState,
): BadgeDefinition[] {
  const readingCount = state.submissions.filter(
    (s) => s.mode === 'reading',
  ).length;
  const writingCount = state.submissions.filter(
    (s) => s.mode === 'writing',
  ).length;
  const masteredCards = state.masteredFlashcardIds.length;
  const listenedCount = state.listenedPodcastIds.length;

  return [
    {
      id: 'first_step',
      title: 'Khởi đầu thuận lợi',
      description: 'Hoàn thành bài tập Đọc hiểu hoặc Luyện viết đầu tiên.',
      icon: 'flag',
      unlocked: state.submissions.length >= 1,
      progressLabel: `${Math.min(1, state.submissions.length)}/1 bài`,
    },
    {
      id: 'flashcard_keeper',
      title: 'Trí nhớ Văn chương',
      description: 'Ghi nhớ từ 5 thẻ Flashcard đặc trưng thể loại trở lên.',
      icon: 'style',
      unlocked: masteredCards >= 5,
      progressLabel: `${Math.min(5, masteredCards)}/5 thẻ`,
    },
    {
      id: 'quiz_ace',
      title: 'Chiến binh Quiz',
      description: 'Đạt từ 80% câu đúng trở lên trong trò chơi trắc nghiệm.',
      icon: 'quiz',
      unlocked: state.quizAttempts >= 1 && state.quizBestAccuracy >= 80,
      progressLabel:
        state.quizAttempts > 0 ? `Cao nhất ${state.quizBestAccuracy}%` : 'Chưa thi',
    },
    {
      id: 'reading_sharp',
      title: 'Mắt xanh Đọc hiểu',
      description: 'Luyện tập ít nhất 2 bài Đọc hiểu ngữ liệu ngoài SGK.',
      icon: 'menu_book',
      unlocked: readingCount >= 2,
      progressLabel: `${Math.min(2, readingCount)}/2 bài`,
    },
    {
      id: 'writing_pen',
      title: 'Cây bút Vững vàng',
      description: 'Gửi ít nhất 1 bài viết NLVH hoặc NLXH để chấm chữa.',
      icon: 'edit_note',
      unlocked: writingCount >= 1,
      progressLabel: `${Math.min(1, writingCount)}/1 bài`,
    },
    {
      id: 'persistent_reviser',
      title: 'Kiên trì sửa lỗi',
      description: 'Chỉnh sửa diễn đạt và gửi lại bài theo góp ý ít nhất 1 lần.',
      icon: 'auto_fix_high',
      unlocked: state.completedRevisionCount >= 1,
      progressLabel: `${Math.min(1, state.completedRevisionCount)}/1 lần`,
    },
    {
      id: 'podcast_listener',
      title: 'Thính giả Chăm chỉ',
      description: 'Lắng nghe ít nhất 2 tập Podcast Văn học 9.',
      icon: 'podcasts',
      unlocked: listenedCount >= 2,
      progressLabel: `${Math.min(2, listenedCount)}/2 tập`,
    },
    {
      id: 'streak_3',
      title: 'Chuỗi học bền bỉ',
      description: 'Duy trì thói quen ôn luyện ít nhất 3 ngày liên tiếp.',
      icon: 'local_fire_department',
      unlocked: state.streakDays >= 3,
      progressLabel: `${Math.min(3, state.streakDays)}/3 ngày`,
    },
  ];
}

export function buildStudyRecommendations(
  state: StudentProgressState,
): StudyRecommendation[] {
  const mastery = calculateOverallMastery(state);
  const recs: StudyRecommendation[] = [];

  if (!mastery.hasReadingData) {
    recs.push({
      id: 'start_reading',
      skillLabel: 'Đọc hiểu (6.0đ)',
      reason:
        'Em chưa làm bài Đọc hiểu nào. Hãy bắt đầu với ngữ liệu ngoài SGK để làm quen cấu trúc 20% Nhận biết · 30% Hiểu · 10% Vận dụng.',
      actionLabel: 'Làm bài Đọc hiểu ngay',
      route: '/doc-hieu',
      priority: 'cao',
    });
  } else {
    const readingSkills: {
      id: string;
      label: string;
      pct: number;
      tip: string;
    }[] = [
      {
        id: 'weak_nb',
        label: 'Nhận biết (20%)',
        pct: mastery.nhanBietPct,
        tip: 'Ôn lại Flashcard về thể thơ, ngôi kể, phương thức biểu đạt và biện pháp tu từ để giữ chắc 2.0đ.',
      },
      {
        id: 'weak_hieu',
        label: 'Hiểu văn bản (30%)',
        pct: mastery.hieuPct,
        tip: 'Luyện phân tích tác dụng biện pháp tu từ theo 2 ý: hình thức nghệ thuật và ý nghĩa nội dung/cảm xúc.',
      },
      {
        id: 'weak_vd',
        label: 'Vận dụng (10%)',
        pct: mastery.vanDungPct,
        tip: 'Trả lời câu vận dụng nên nêu rõ thông điệp và 1 hành động cụ thể của bản thân gắn với đời sống.',
      },
    ];
    readingSkills.sort((a, b) => a.pct - b.pct);
    const lowest = readingSkills[0];
    if (lowest.pct < 80) {
      recs.push({
        id: lowest.id,
        skillLabel: lowest.label,
        reason: `Mức độ ${lowest.label} hiện đạt ${lowest.pct}%. ${lowest.tip}`,
        actionLabel: 'Luyện lại Đọc hiểu',
        route: '/doc-hieu',
        priority: 'cao',
      });
    }
  }

  if (!mastery.hasWritingData || mastery.vietPct < 75) {
    recs.push({
      id: 'boost_writing',
      skillLabel: 'Kĩ năng Viết (40%)',
      reason: mastery.hasWritingData
        ? `Điểm Viết trung bình đạt ${mastery.vietPct}%. Hãy dùng sơ đồ tư duy Mở bài · Thân bài · Kết bài để kiểm tra đủ luận điểm trước khi viết.`
        : 'Phần Viết chiếm tới 4.0đ/10đ. Mở Sơ đồ tư duy để xem ví dụ mẫu và thực hành viết đoạn/bài ngay.',
      actionLabel: 'Mở Sơ đồ tư duy Viết',
      route: '/luyen-viet',
      priority: 'cao',
    });
  }

  if (state.masteredFlashcardIds.length < 5) {
    recs.push({
      id: 'review_flashcards',
      skillLabel: 'Flashcard đặc trưng thể loại',
      reason: `Em đã thuộc ${state.masteredFlashcardIds.length} thẻ. Ôn nhanh 5 phút mỗi ngày giúp nhận diện đề cực nhanh.`,
      actionLabel: 'Lật thẻ ôn tập',
      route: '/on-tap',
      priority: 'trung_binh',
    });
  }

  if (state.listenedPodcastIds.length < 1) {
    recs.push({
      id: 'listen_podcast',
      skillLabel: 'Podcast Văn học 9',
      reason:
        'Nghe đối thoại ngắn giữa cô Minh Anh và Gia Huy giúp em nhớ dẫn chứng và cách diễn đạt tự nhiên hơn.',
      actionLabel: 'Nghe Podcast ngay',
      route: '/on-tap',
      priority: 'duy_tri',
    });
  }

  if (recs.length === 0) {
    recs.push({
      id: 'keep_going',
      skillLabel: 'Duy trì phong độ',
      reason:
        'Em đang giữ phong độ rất đều ở cả Đọc hiểu và Viết! Hãy thử sức với một đề NLXH về con người với thiên nhiên để mở rộng vốn dẫn chứng.',
      actionLabel: 'Thử đề viết mới',
      route: '/luyen-viet',
      priority: 'duy_tri',
    });
  }

  return recs.slice(0, 4);
}

export function calculateExamTotals(
  readingPoints: number[],
  writingPoints: number[],
): {
  readingTotal: number;
  writingTotal: number;
  grandTotal: number;
} {
  const sum = (arr: number[]): number =>
    Math.round(
      arr.reduce((acc, v) => acc + (Number.isFinite(v) && v > 0 ? v : 0), 0) *
        100,
    ) / 100;
  const readingTotal = sum(readingPoints);
  const writingTotal = sum(writingPoints);
  const grandTotal = Math.round((readingTotal + writingTotal) * 100) / 100;
  return { readingTotal, writingTotal, grandTotal };
}

export function formatExamForCopy(exam: {
  title: string;
  sourceLabel: string;
  genreDetected: string;
  passageText: string;
  readingTotalPoints: number;
  writingTotalPoints: number;
  readingQuestions: {
    levelLabel: string;
    points: number;
    question: string;
    rubricPoints: string[];
    commonMistake: string;
    fixTip: string;
  }[];
  writingPrompt: string;
  writingType: string;
  writingTargetWords: string;
  writingRubric: {
    criterion: string;
    maxPoints: number;
    requirement: string;
  }[];
  writingCommonMistakes: { mistake: string; fix: string }[];
}): string {
  const lines: string[] = [];
  lines.push(`ĐỀ LUYỆN TẬP NGỮ VĂN 9 (GDPT 2018) — ${exam.title}`);
  if (exam.sourceLabel) lines.push(`Nguồn: ${exam.sourceLabel}`);
  lines.push(`Thể loại: ${exam.genreDetected}`);
  lines.push('');
  lines.push('NGỮ LIỆU:');
  lines.push(exam.passageText);
  lines.push('');
  lines.push(`I. ĐỌC HIỂU (${exam.readingTotalPoints} điểm)`);
  exam.readingQuestions.forEach((q, idx) => {
    lines.push(
      `Câu ${idx + 1} (${q.levelLabel} - ${q.points}đ): ${q.question}`,
    );
    lines.push('  Đáp án gợi ý (Rubric):');
    q.rubricPoints.forEach((p) => lines.push(`   - ${p}`));
    lines.push(`  Lỗi HS hay mắc: ${q.commonMistake}`);
    lines.push(`  Cách khắc phục: ${q.fixTip}`);
  });
  lines.push('');
  lines.push(`II. VIẾT (${exam.writingTotalPoints} điểm) — ${exam.writingType} (${exam.writingTargetWords})`);
  lines.push(exam.writingPrompt);
  lines.push('  Rubric chấm điểm:');
  exam.writingRubric.forEach((r) =>
    lines.push(`   - ${r.criterion} (${r.maxPoints}đ): ${r.requirement}`),
  );
  lines.push('  Lỗi hay mắc & cách khắc phục:');
  exam.writingCommonMistakes.forEach((m) =>
    lines.push(`   - Lỗi: ${m.mistake} -> Khắc phục: ${m.fix}`),
  );
  return lines.join('\n');
}

export function calculateChecklistProgress(
  checkedSteps: number[],
  totalSteps = 5,
): {
  completed: number;
  total: number;
  percent: number;
  readyToSubmit: boolean;
  message: string;
} {
  const safeTotal = Math.max(1, totalSteps);
  const uniqueValid = new Set(
    checkedSteps.filter(
      (n) => Number.isInteger(n) && n >= 1 && n <= safeTotal,
    ),
  );
  const completed = uniqueValid.size;
  const percent = Math.round((completed / safeTotal) * 100);
  const readyToSubmit = completed === safeTotal;

  let message = 'Hãy đọc lại bài và tích từng bước để phát hiện lỗi sớm nhé.';
  if (readyToSubmit) {
    message = 'Hoàn tất 5/5 bước tự soi lỗi! Bài viết đã sẵn sàng để nộp chấm.';
  } else if (completed >= 3) {
    message = `Khá tốt rồi! Em chỉ còn ${safeTotal - completed} bước cuối nữa trước khi nộp.`;
  } else if (completed >= 1) {
    message = 'Khởi đầu tốt! Tiếp tục rà soát các bước còn lại nhé.';
  }

  return { completed, total: safeTotal, percent, readyToSubmit, message };
}

export function formatWritingPairForCopy(pair: {
  title: string;
  sourceLabel: string;
  passageText: string;
  nlxh: {
    prompt: string;
    focusLabel: string;
    targetWords: string;
    keyRequirement: string;
    outlinePoints: string[];
    evidenceOrArtTips: string[];
  };
  nlvh: {
    prompt: string;
    focusLabel: string;
    targetWords: string;
    keyRequirement: string;
    outlinePoints: string[];
    evidenceOrArtTips: string[];
  };
  checklist5Steps: {
    stepNumber: number;
    title: string;
    checkQuestion: string;
    targetScope: string;
    howToFix: string;
  }[];
}): string {
  const lines: string[] = [];
  lines.push(`02 ĐỀ VIẾT NGỮ VĂN 9 & BẢNG KIỂM 5 BƯỚC — ${pair.title}`);
  if (pair.sourceLabel) lines.push(`Nguồn: ${pair.sourceLabel}`);
  lines.push('');
  lines.push('NGỮ LIỆU:');
  lines.push(pair.passageText);
  lines.push('');
  lines.push(`ĐỀ 1 — NLXH (Viết bài văn · ${pair.nlxh.targetWords})`);
  lines.push(`Vấn đề xã hội: ${pair.nlxh.focusLabel}`);
  lines.push(`Đề bài: ${pair.nlxh.prompt}`);
  lines.push(`Yêu cầu bắt buộc: ${pair.nlxh.keyRequirement}`);
  lines.push('Gợi ý dàn ý:');
  pair.nlxh.outlinePoints.forEach((p) => lines.push(` - ${p}`));
  lines.push('Gợi ý dẫn chứng thực tế:');
  pair.nlxh.evidenceOrArtTips.forEach((t) => lines.push(` - ${t}`));
  lines.push('');
  lines.push(`ĐỀ 2 — NLVH (Viết đoạn văn · ${pair.nlvh.targetWords})`);
  lines.push(`Trọng tâm phân tích: ${pair.nlvh.focusLabel}`);
  lines.push(`Đề bài: ${pair.nlvh.prompt}`);
  lines.push(`Yêu cầu bắt buộc: ${pair.nlvh.keyRequirement}`);
  lines.push('Cấu trúc đoạn văn:');
  pair.nlvh.outlinePoints.forEach((p) => lines.push(` - ${p}`));
  lines.push('Lưu ý nghệ thuật & tránh diễn xuôi:');
  pair.nlvh.evidenceOrArtTips.forEach((t) => lines.push(` - ${t}`));
  lines.push('');
  lines.push('BẢNG KIỂM (RUBRIC CHECKLIST 5 BƯỚC TỰ SOI LỖI TRƯỚC KHI NỘP):');
  pair.checklist5Steps.forEach((s) => {
    lines.push(
      `[ ] Bước ${s.stepNumber} (${s.targetScope}) — ${s.title}: ${s.checkQuestion}`,
    );
    lines.push(`    Cách sửa nếu chưa đạt: ${s.howToFix}`);
  });
  return lines.join('\n');
}
