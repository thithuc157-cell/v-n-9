import test from 'node:test';
import assert from 'node:assert/strict';
import {
  buildSubmissionDocId,
  computeSubmissionStats,
  countVietnameseWords,
  escapeCsvCell,
  generateSubmissionsCsvWithBom,
  normalizeStudentKey,
  scoreAssessmentQuiz,
  type StudentSubmissionRecord,
} from './submission-logic';
import { ASSESSMENT_PACKS } from './assessment-data';

test('normalizeStudentKey strips Vietnamese diacritics safely and handles Đ/đ', () => {
  assert.equal(normalizeStudentKey('9A1', 'Nguyễn Đức Minh Anh'), '9a1_nguyen_duc_minh_anh');
  assert.equal(normalizeStudentKey('9/2', 'Đặng Thị Hoa'), '9_2_dang_thi_hoa');
  assert.match(normalizeStudentKey('Lớp 9B', 'Trần Bảo Trâm'), /^[a-z0-9_]+$/);
});

test('buildSubmissionDocId creates deterministic attempt-locked Firestore IDs', () => {
  const id1 = buildSubmissionDocId('9a1_an', 'de_anh_trang', 1);
  const id2 = buildSubmissionDocId('9a1_an', 'de_anh_trang', 2);
  assert.equal(id1, '9a1_an__de_anh_trang__lan1');
  assert.equal(id2, '9a1_an__de_anh_trang__lan2');
  assert.notEqual(id1, id2);
});

test('countVietnameseWords counts whitespace-delimited words accurately', () => {
  assert.equal(countVietnameseWords(''), 0);
  assert.equal(countVietnameseWords('   Hôm nay trời   nhiều mây.  '), 5);
});

test('scoreAssessmentQuiz scores correct answers and returns hints for missed items', () => {
  const pack = ASSESSMENT_PACKS[0];
  const answers = pack.quizQuestions.map((q, idx) => (idx < 3 ? q.correctIndex : -1));
  const res = scoreAssessmentQuiz(pack.quizQuestions, answers);
  assert.equal(res.correctCount, 3);
  assert.equal(res.totalCount, 5);
  assert.equal(res.score, 3);
  assert.equal(res.maxScore, 5);
  assert.equal(res.missedItems.length, 2);
  assert.ok(res.missedItems[0].hint.length > 10);
});

test('escapeCsvCell neutralizes formula injection and escapes double quotes', () => {
  assert.equal(escapeCsvCell('=SUM(A1:A2)'), `"'=SUM(A1:A2)"`);
  assert.equal(escapeCsvCell('Nói "chào bạn"'), '"Nói ""chào bạn"""');
});

test('generateSubmissionsCsvWithBom prepends UTF-8 BOM and preserves Vietnamese text', () => {
  const rows: StudentSubmissionRecord[] = [
    {
      id: '9a1_minh_anh__de_anh_trang__lan2',
      studentKey: '9a1_minh_anh',
      fullName: 'Nguyễn Minh Anh',
      className: '9A1',
      assessmentId: 'de_anh_trang',
      assessmentTitle: 'Đề 01: Ánh trăng',
      attempt: 2,
      quizScore: 5,
      quizMaxScore: 5,
      quizCorrectCount: 5,
      quizTotalCount: 5,
      quizAnswers: [0, 2, 1, 1, 1],
      essayAnswers: {
        readingQ1: 'Biện pháp nhân hóa.',
        readingQ2: 'Biết ơn quá khứ.',
        essayText: 'Lòng biết ơn là nền tảng của nhân cách.',
      },
      essayWordCount: 9,
      prevAttemptQuizScore: 3,
      submittedAtText: '22/12/2026 09:40',
      teacherEssayScore: 4,
      teacherComment: 'Viết tiến bộ rõ rệt!',
    },
  ];
  const csv = generateSubmissionsCsvWithBom(rows);
  assert.equal(csv.charCodeAt(0), 0xfeff);
  assert.match(csv, /Nguyễn Minh Anh/);
  assert.match(csv, /Lần 2/);
  assert.match(csv, /\+2/);
  assert.match(csv, /Viết tiến bộ rõ rệt!/);
});

test('computeSubmissionStats summarizes unique students, average quiz, and graded count', () => {
  const base = {
    assessmentId: 'de_anh_trang',
    assessmentTitle: 'Đề 01',
    quizMaxScore: 5,
    quizTotalCount: 5,
    quizAnswers: [0, 1, 2, 3, 0],
    essayAnswers: { readingQ1: '', readingQ2: '', essayText: '' },
    essayWordCount: 0,
    submittedAtText: '22/12/2026 09:40',
  };
  const stats = computeSubmissionStats([
    { ...base, id: '1', studentKey: '9a1_an', fullName: 'An', className: '9A1', attempt: 1, quizScore: 3, quizCorrectCount: 3 },
    { ...base, id: '2', studentKey: '9a1_an', fullName: 'An', className: '9A1', attempt: 2, quizScore: 5, quizCorrectCount: 5, teacherEssayScore: 3.5 },
    { ...base, id: '3', studentKey: '9a1_binh', fullName: 'Bình', className: '9A1', attempt: 1, quizScore: 4, quizCorrectCount: 4 },
  ]);
  assert.equal(stats.totalSubmissions, 3);
  assert.equal(stats.uniqueStudents, 2);
  assert.equal(stats.avgQuizScore, 4);
  assert.equal(stats.gradedCount, 1);
});
