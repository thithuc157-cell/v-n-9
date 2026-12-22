import assert from 'node:assert/strict';
import test from 'node:test';
import {
  PASSAGE_MAX_MEDIA_BYTES,
  PODCAST_MAX_AUDIO_BYTES,
  estimateBase64Bytes,
  formatAudioDurationVi,
  formatFileSizeVi,
  sanitizeDisplayFileName,
  validatePassageFile,
  validatePodcastAudioFile,
} from './upload-validation.ts';

test('validatePassageFile accepts text, pdf, and image formats within size limits', () => {
  const txt = validatePassageFile('anh-trang.txt', 'text/plain', 2048);
  assert.equal(txt.ok, true);
  assert.equal(txt.kind, 'text');

  const pdf = validatePassageFile('ngu-lieu.PDF', 'application/pdf', 1024 * 1024);
  assert.equal(pdf.ok, true);
  assert.equal(pdf.kind, 'media');
  assert.equal(pdf.normalizedMime, 'application/pdf');

  const jpgByExt = validatePassageFile('trang-sach.jpg', '', 512 * 1024);
  assert.equal(jpgByExt.ok, true);
  assert.equal(jpgByExt.normalizedMime, 'image/jpeg');
});

test('validatePassageFile rejects unsupported types, empty files, and oversized files', () => {
  assert.equal(validatePassageFile('script.exe', 'application/octet-stream', 100).ok, false);
  assert.equal(validatePassageFile('empty.txt', 'text/plain', 0).ok, false);
  assert.equal(
    validatePassageFile('big.pdf', 'application/pdf', PASSAGE_MAX_MEDIA_BYTES + 1).ok,
    false,
  );
});

test('validatePodcastAudioFile accepts standard student audio files and rejects invalid ones', () => {
  const mp3 = validatePodcastAudioFile('minh-anh-9a1.mp3', 'audio/mpeg', 2 * 1024 * 1024);
  assert.equal(mp3.ok, true);
  assert.equal(mp3.normalizedMime, 'audio/mpeg');

  const webmWithCodec = validatePodcastAudioFile(
    'ghi-am.webm',
    'audio/webm;codecs=opus',
    300_000,
  );
  assert.equal(webmWithCodec.ok, true);
  assert.equal(webmWithCodec.normalizedMime, 'audio/webm');

  assert.equal(validatePodcastAudioFile('virus.html', 'text/html', 1200).ok, false);
  assert.equal(
    validatePodcastAudioFile('huge.wav', 'audio/wav', PODCAST_MAX_AUDIO_BYTES + 1).ok,
    false,
  );
});

test('formatFileSizeVi, formatAudioDurationVi, estimateBase64Bytes, and sanitizeDisplayFileName work cleanly', () => {
  assert.equal(formatFileSizeVi(512), '512 B');
  assert.equal(formatFileSizeVi(1536), '1.5 KB');
  assert.equal(formatFileSizeVi(2 * 1024 * 1024), '2.00 MB');

  assert.equal(formatAudioDurationVi(125.9), '02:05');
  assert.equal(formatAudioDurationVi(-3), '00:00');

  assert.equal(estimateBase64Bytes(Buffer.from('Xin chao').toString('base64')), 8);
  assert.equal(sanitizeDisplayFileName('C:\\fakepath\\bai-doc.mp3'), 'bai-doc.mp3');
});
