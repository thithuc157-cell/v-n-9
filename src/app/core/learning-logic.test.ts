import test from 'node:test';
import assert from 'node:assert/strict';
import {
  buildStudyRecommendations,
  calculateOverallMastery,
  calculateQuizScore,
  calculateReadingScore,
  computeLevelFromXp,
  evaluateBadges,
  getEncouragementByScore,
} from './learning-logic';
import type { StudentProgressState } from './models';

const baseState: StudentProgressState = {
  studentName: 'Minh Khôi',
  xp: 0,
  streakDays: 1,
  lastActiveDate: '2026-12-22',
  masteredFlashcardIds: [],
  reviewFlashcardIds: [],
  quizBestAccuracy: 0,
  quizAttempts: 0,
  listenedPodcastIds: [],
  completedRevisionCount: 0,
  submissions: [],
};

test('calculateReadingScore clamps and sums to 6.0 max accurately', () => {
  const res = calculateReadingScore(1.5, 2.25, 0.75);
  assert.equal(res.total, 4.5);
  assert.equal(res.percent, 75);

  const clamped = calculateReadingScore(5, 4, -1);
  assert.equal(clamped.nhanBiet, 2.0);
  assert.equal(clamped.hieu, 3.0);
  assert.equal(clamped.vanDung, 0);
  assert.equal(clamped.total, 5.0);
});

test('calculateOverallMastery combines 6.0 reading + 4.0 writing cleanly', () => {
  const state: StudentProgressState = {
    ...baseState,
    submissions: [
      {
        id: 's1',
        mode: 'reading',
        targetId: 'p1',
        targetTitle: 'Ánh trăng',
        attempt: 1,
        timestamp: '2026-12-22',
        totalScore: 4.5,
        maxScore: 6,
        nhanBietScore: 1.5,
        hieuScore: 2.25,
        vanDungScore: 0.75,
        summaryNote: 'Tốt',
      },
      {
        id: 's2',
        mode: 'writing',
        targetId: 'nlvh_tho',
        targetTitle: 'NLVH Thơ',
        attempt: 1,
        timestamp: '2026-12-22',
        totalScore: 3.0,
        maxScore: 4,
        writingScore: 3.0,
        summaryNote: 'Khá',
      },
    ],
  };

  const m = calculateOverallMastery(state);
  assert.equal(m.readingOutOf6, 4.5);
  assert.equal(m.writingOutOf4, 3.0);
  assert.equal(m.overallOutOf10, 7.5);
  assert.equal(m.nhanBietPct, 75);
  assert.equal(m.hieuPct, 75);
  assert.equal(m.vanDungPct, 75);
  assert.equal(m.vietPct, 75);
});

test('getEncouragementByScore returns accurate tier labels for all ranges', () => {
  assert.equal(getEncouragementByScore(5.75, 6).tierLabel, 'Xuất sắc');
  assert.equal(getEncouragementByScore(4.75, 6).tierLabel, 'Tốt');
  assert.equal(getEncouragementByScore(4.0, 6).tierLabel, 'Khá');
  assert.equal(getEncouragementByScore(3.0, 6).tierLabel, 'Đạt');
  assert.equal(getEncouragementByScore(1.5, 6).tierLabel, 'Cần cố gắng');
});

test('computeLevelFromXp progresses levels and computes percentage correctly', () => {
  const lv1 = computeLevelFromXp(60);
  assert.equal(lv1.level, 1);
  assert.equal(lv1.title, 'Mầm Văn');
  assert.equal(lv1.percentToNext, 50);

  const lv3 = computeLevelFromXp(300);
  assert.equal(lv3.level, 3);
  assert.equal(lv3.title, 'Bạn Của Ngữ Liệu');
});

test('calculateQuizScore awards streak bonus accurately', () => {
  const q = calculateQuizScore(4, 5, 4);
  assert.equal(q.accuracy, 80);
  assert.equal(q.xpEarned, 60 + 24);
  assert.equal(q.encouragement.tierLabel, 'Tốt');
});

test('evaluateBadges unlocks badges when thresholds are reached', () => {
  const state: StudentProgressState = {
    ...baseState,
    streakDays: 3,
    quizAttempts: 1,
    quizBestAccuracy: 90,
    masteredFlashcardIds: ['1', '2', '3', '4', '5'],
    completedRevisionCount: 1,
    listenedPodcastIds: ['ep1', 'ep2'],
    submissions: [
      {
        id: '1',
        mode: 'reading',
        targetId: 'r1',
        targetTitle: 'Bài 1',
        attempt: 1,
        timestamp: '2026-12-22',
        totalScore: 5,
        maxScore: 6,
        summaryNote: '',
      },
      {
        id: '2',
        mode: 'reading',
        targetId: 'r2',
        targetTitle: 'Bài 2',
        attempt: 1,
        timestamp: '2026-12-22',
        totalScore: 5.5,
        maxScore: 6,
        summaryNote: '',
      },
      {
        id: '3',
        mode: 'writing',
        targetId: 'w1',
        targetTitle: 'Bài viết 1',
        attempt: 1,
        timestamp: '2026-12-22',
        totalScore: 3.5,
        maxScore: 4,
        summaryNote: '',
      },
    ],
  };

  const badges = evaluateBadges(state);
  assert.equal(
    badges.every((b) => b.unlocked),
    true,
  );
});

test('buildStudyRecommendations prioritizes weakest reading skill', () => {
  const state: StudentProgressState = {
    ...baseState,
    submissions: [
      {
        id: 's1',
        mode: 'reading',
        targetId: 'p1',
        targetTitle: 'Ánh trăng',
        attempt: 1,
        timestamp: '2026-12-22',
        totalScore: 4.0,
        maxScore: 6,
        nhanBietScore: 2.0,
        hieuScore: 1.5,
        vanDungScore: 0.5,
        summaryNote: '',
      },
    ],
  };

  const recs = buildStudyRecommendations(state);
  assert.ok(recs.length >= 2);
  assert.equal(recs[0].skillLabel, 'Hiểu văn bản (30%)');
});

test('calculateExamTotals sums reading and writing points cleanly', async () => {
  const { calculateExamTotals } = await import('./learning-logic');
  const totals = calculateExamTotals([1, 1, 2, 1, 1], [0.5, 2, 1, 0.5]);
  assert.equal(totals.readingTotal, 6);
  assert.equal(totals.writingTotal, 4);
  assert.equal(totals.grandTotal, 10);
});

test('formatExamForCopy outputs structured GDPT 2018 exam and rubric text', async () => {
  const { formatExamForCopy } = await import('./learning-logic');
  const text = formatExamForCopy({
    title: 'Đoạn thơ thử nghiệm',
    sourceLabel: 'Nguồn minh họa',
    genreDetected: 'Thơ tự do',
    passageText: 'Dòng thơ mẫu một\nDòng thơ mẫu hai',
    readingTotalPoints: 6,
    writingTotalPoints: 4,
    readingQuestions: [
      {
        levelLabel: 'Nhận biết',
        points: 1,
        question: 'Xác định thể thơ.',
        rubricPoints: ['Thể thơ tự do.'],
        commonMistake: 'Đếm sai số tiếng.',
        fixTip: 'Đếm lại toàn bộ các dòng thơ.',
      },
    ],
    writingPrompt: 'Phân tích đoạn thơ trên.',
    writingType: 'Nghị luận văn học',
    writingTargetWords: '450–600 chữ',
    writingRubric: [
      { criterion: 'Mở bài', maxPoints: 0.5, requirement: 'Nêu đúng tác giả, tác phẩm.' },
    ],
    writingCommonMistakes: [{ mistake: 'Diễn xuôi thơ', fix: 'Bám sát từ ngữ nghệ thuật.' }],
  });
  assert.match(text, /I\. ĐỌC HIỂU \(6 điểm\)/);
  assert.match(text, /II\. VIẾT \(4 điểm\)/);
  assert.match(text, /Lỗi HS hay mắc:/);
});

test('GENRE_PROMPT_TEMPLATES includes all 5 specialized Grade 9 templates and builds accurate prompts', async () => {
  const { GENRE_PROMPT_TEMPLATES, buildGenreExamPrompt } = await import(
    './genre-prompts'
  );
  assert.equal(GENRE_PROMPT_TEMPLATES.length, 5);
  assert.deepEqual(
    GENRE_PROMPT_TEMPLATES.map((t) => t.id),
    ['tho', 'truyen', 'nghi_luan', 'thong_tin', 'nlvh'],
  );

  const infoPrompt = buildGenreExamPrompt({
    templateId: 'thong_tin',
    title: 'Rác thải nhựa',
    passageText: 'Mỗi năm thế giới sản xuất hơn 400 triệu tấn nhựa.',
  });
  assert.match(infoPrompt, /VĂN BẢN THÔNG TIN/);
  assert.match(infoPrompt, /phi ngôn ngữ/);

  const nlvhPrompt = buildGenreExamPrompt({
    templateId: 'nlvh',
    title: 'Chi tiết nghệ thuật',
    passageText: 'Sức nặng của truyện ngắn nằm ở chi tiết nhỏ.',
  });
  assert.match(nlvhPrompt, /NGHỊ LUẬN VĂN HỌC/);
  assert.match(nlvhPrompt, /luận đề, luận điểm, lí lẽ và bằng chứng/);
});

test('buildWritingPairPrompt includes NLXH essay, NLVH paragraph, and 5-step checklist requirements', async () => {
  const { buildWritingPairPrompt } = await import('./genre-prompts');
  const prompt = buildWritingPairPrompt({
    title: 'Ánh trăng (Trích)',
    passageText: 'Trăng cứ tròn vành vạnh / kể chi người vô tình.',
  });
  assert.match(prompt, /Đề NLXH \(Viết bài văn\)/);
  assert.match(prompt, /ít nhất 01 dẫn chứng thực tế/);
  assert.match(prompt, /Đề NLVH \(Viết đoạn văn\)/);
  assert.match(prompt, /Rubric Checklist 5 bước/);
  assert.match(prompt, /diễn xuôi/);
});

test('calculateChecklistProgress tracks unique valid steps and readiness cleanly', async () => {
  const { calculateChecklistProgress } = await import('./learning-logic');
  const p0 = calculateChecklistProgress([], 5);
  assert.equal(p0.completed, 0);
  assert.equal(p0.readyToSubmit, false);

  const p3 = calculateChecklistProgress([1, 2, 2, 3, 9], 5);
  assert.equal(p3.completed, 3);
  assert.equal(p3.percent, 60);
  assert.equal(p3.readyToSubmit, false);

  const p5 = calculateChecklistProgress([1, 2, 3, 4, 5], 5);
  assert.equal(p5.completed, 5);
  assert.equal(p5.percent, 100);
  assert.equal(p5.readyToSubmit, true);
});

test('formatWritingPairForCopy formats both prompts and 5-step checklist clearly', async () => {
  const { formatWritingPairForCopy } = await import('./learning-logic');
  const text = formatWritingPairForCopy({
    title: 'Ánh trăng',
    sourceLabel: 'Nguyễn Duy',
    passageText: 'Ánh trăng im phăng phắc / đủ cho ta giật mình.',
    nlxh: {
      prompt: 'Viết bài văn về lòng biết ơn.',
      focusLabel: 'Lòng biết ơn',
      targetWords: '450–600 chữ',
      keyRequirement: 'Ít nhất 01 dẫn chứng thực tế.',
      outlinePoints: ['Mở bài', 'Thân bài', 'Kết bài'],
      evidenceOrArtTips: ['Dẫn chứng phong trào đền ơn đáp nghĩa.'],
    },
    nlvh: {
      prompt: 'Viết đoạn văn phân tích hình ảnh vầng trăng.',
      focusLabel: 'Nhân hóa và ẩn dụ',
      targetWords: '150–200 chữ',
      keyRequirement: 'Không diễn xuôi thơ.',
      outlinePoints: ['Mở đoạn', 'Thân đoạn', 'Kết đoạn'],
      evidenceOrArtTips: ['Phân tích từ "im phăng phắc".'],
    },
    checklist5Steps: [
      {
        stepNumber: 1,
        title: 'Từ nối liên kết',
        checkQuestion: 'Đã có từ nối chưa?',
        targetScope: 'Cả 2 đề',
        howToFix: 'Bổ sung từ nối chuyển ý.',
      },
    ],
  });
  assert.match(text, /ĐỀ 1 — NLXH/);
  assert.match(text, /ĐỀ 2 — NLVH/);
  assert.match(text, /RUBRIC CHECKLIST 5 BƯỚC/);
  assert.match(text, /Bước 1/);
});

