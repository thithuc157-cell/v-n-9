export const PASSAGE_MAX_TEXT_BYTES = 2 * 1024 * 1024; // 2 MB
export const PASSAGE_MAX_MEDIA_BYTES = 5 * 1024 * 1024; // 5 MB
export const PODCAST_MAX_AUDIO_BYTES = 15 * 1024 * 1024; // 15 MB

export const PASSAGE_ALLOWED_EXTENSIONS = [
  '.txt',
  '.md',
  '.pdf',
  '.png',
  '.jpg',
  '.jpeg',
  '.webp',
] as const;

export const PASSAGE_ALLOWED_MEDIA_MIME_TYPES = [
  'application/pdf',
  'image/png',
  'image/jpeg',
  'image/webp',
] as const;

export const PODCAST_ALLOWED_EXTENSIONS = [
  '.mp3',
  '.wav',
  '.m4a',
  '.ogg',
  '.webm',
] as const;

export const PODCAST_ALLOWED_MIME_TYPES = [
  'audio/mpeg',
  'audio/mp3',
  'audio/wav',
  'audio/x-wav',
  'audio/mp4',
  'audio/m4a',
  'audio/x-m4a',
  'audio/ogg',
  'audio/webm',
] as const;

export function getLowerExtension(fileName: string): string {
  const clean = fileName.trim().toLowerCase();
  const lastDot = clean.lastIndexOf('.');
  if (lastDot < 0) return '';
  return clean.slice(lastDot);
}

export function formatFileSizeVi(bytes: number): string {
  if (!Number.isFinite(bytes) || bytes <= 0) return '0 B';
  if (bytes < 1024) return `${Math.round(bytes)} B`;
  const kb = bytes / 1024;
  if (kb < 1024) return `${kb.toFixed(kb >= 100 ? 0 : 1)} KB`;
  const mb = kb / 1024;
  return `${mb.toFixed(2)} MB`;
}

export function estimateBase64Bytes(base64: string): number {
  const clean = base64.replace(/\s+/g, '');
  if (!clean) return 0;
  let padding = 0;
  if (clean.endsWith('==')) padding = 2;
  else if (clean.endsWith('=')) padding = 1;
  return Math.max(0, Math.floor((clean.length * 3) / 4) - padding);
}

export interface PassageFileValidation {
  ok: boolean;
  kind?: 'text' | 'media';
  normalizedMime?: string;
  error?: string;
}

export function validatePassageFile(
  fileName: string,
  mimeType: string,
  sizeBytes: number,
): PassageFileValidation {
  const ext = getLowerExtension(fileName);
  const mime = mimeType.trim().toLowerCase();

  if (!Number.isFinite(sizeBytes) || sizeBytes <= 0) {
    return { ok: false, error: 'Tệp trống hoặc không đọc được dung lượng.' };
  }

  const isTextExt = ext === '.txt' || ext === '.md';
  const isTextMime = mime === 'text/plain' || mime === 'text/markdown';
  if (isTextExt || (isTextMime && ext === '')) {
    if (sizeBytes > PASSAGE_MAX_TEXT_BYTES) {
      return {
        ok: false,
        error: `Tệp văn bản vượt quá giới hạn ${formatFileSizeVi(PASSAGE_MAX_TEXT_BYTES)}.`,
      };
    }
    return { ok: true, kind: 'text', normalizedMime: mime || 'text/plain' };
  }

  const extToMime: Record<string, string> = {
    '.pdf': 'application/pdf',
    '.png': 'image/png',
    '.jpg': 'image/jpeg',
    '.jpeg': 'image/jpeg',
    '.webp': 'image/webp',
  };

  const allowedMime = (PASSAGE_ALLOWED_MEDIA_MIME_TYPES as readonly string[]).includes(mime)
    ? mime
    : extToMime[ext];

  if (!allowedMime) {
    return {
      ok: false,
      error:
        'Định dạng tệp chưa hỗ trợ. Vui lòng chọn tệp .txt, .md, .pdf hoặc ảnh chụp .jpg, .png, .webp.',
    };
  }

  if (sizeBytes > PASSAGE_MAX_MEDIA_BYTES) {
    return {
      ok: false,
      error: `Tệp PDF/ảnh vượt quá giới hạn ${formatFileSizeVi(PASSAGE_MAX_MEDIA_BYTES)}. Vui lòng chọn tệp nhỏ hơn hoặc cắt riêng trang ngữ liệu.`,
    };
  }

  return { ok: true, kind: 'media', normalizedMime: allowedMime };
}

export interface AudioFileValidation {
  ok: boolean;
  normalizedMime?: string;
  error?: string;
}

export function validatePodcastAudioFile(
  fileName: string,
  mimeType: string,
  sizeBytes: number,
): AudioFileValidation {
  const ext = getLowerExtension(fileName);
  const rawMime = mimeType.split(';')[0].trim().toLowerCase();

  if (!Number.isFinite(sizeBytes) || sizeBytes <= 0) {
    return { ok: false, error: 'Tệp âm thanh trống hoặc bị lỗi.' };
  }

  const extToMime: Record<string, string> = {
    '.mp3': 'audio/mpeg',
    '.wav': 'audio/wav',
    '.m4a': 'audio/mp4',
    '.ogg': 'audio/ogg',
    '.webm': 'audio/webm',
  };

  const isAllowedMime = (PODCAST_ALLOWED_MIME_TYPES as readonly string[]).includes(rawMime);
  const normalizedMime = isAllowedMime ? rawMime : extToMime[ext];

  if (!normalizedMime) {
    return {
      ok: false,
      error:
        'Định dạng âm thanh chưa hỗ trợ. Vui lòng chọn tệp .mp3, .wav, .m4a, .ogg hoặc .webm.',
    };
  }

  if (sizeBytes > PODCAST_MAX_AUDIO_BYTES) {
    return {
      ok: false,
      error: `Tệp bài thu vượt quá giới hạn ${formatFileSizeVi(PODCAST_MAX_AUDIO_BYTES)}. Vui lòng nén nhẹ hoặc cắt ngắn bài thu.`,
    };
  }

  return { ok: true, normalizedMime };
}

export function sanitizeDisplayFileName(fileName: string): string {
  const trimmed = fileName.trim();
  const base = trimmed.split(/[/\\]/).pop() ?? 'tep-tai-len';
  return base.slice(0, 120) || 'tep-tai-len';
}

export function formatAudioDurationVi(seconds: number): string {
  if (!Number.isFinite(seconds) || seconds < 0) return '00:00';
  const total = Math.floor(seconds);
  const mins = Math.floor(total / 60);
  const secs = total % 60;
  return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
}
