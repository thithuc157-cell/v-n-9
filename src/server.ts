import {
  AngularNodeAppEngine,
  createNodeRequestHandler,
  isMainModule,
  writeResponseToNodeResponse,
} from '@angular/ssr/node';
import { GoogleGenAI } from '@google/genai';
import express from 'express';
import {
  randomBytes,
  scryptSync,
  timingSafeEqual,
} from 'node:crypto';
import { join } from 'node:path';
import {
  buildGenreExamPrompt,
  buildWritingPairPrompt,
  getGenrePromptTemplate,
  type GenrePromptTemplateId,
} from './app/core/genre-prompts';
import {
  PASSAGE_ALLOWED_MEDIA_MIME_TYPES,
  PASSAGE_MAX_MEDIA_BYTES,
  PODCAST_ALLOWED_MIME_TYPES,
  estimateBase64Bytes,
  sanitizeDisplayFileName,
} from './app/core/upload-validation';

const browserDistFolder = join(import.meta.dirname, '../browser');

const app = express();
const defaultJsonParser = express.json({ limit: '256kb' });
const uploadJsonParser = express.json({ limit: '8mb' });
app.use((req, res, next) => {
  if (
    req.path === '/api/extract-passage' ||
    req.path === '/api/transcribe-answer'
  ) {
    uploadJsonParser(req, res, next);
    return;
  }
  defaultJsonParser(req, res, next);
});

const angularApp = new AngularNodeAppEngine();

const apiKey = process.env['GEMINI_API_KEY'];

const ai = new GoogleGenAI({
  apiKey,
  httpOptions: {
    headers: { 'User-Agent': 'aistudio-build' },
  },
});

// Dedicated v1beta client for multi-speaker TTS podcast generation
const audioAi = new GoogleGenAI({
  apiKey,
  apiVersion: 'v1beta',
  httpOptions: {
    headers: { 'User-Agent': 'aistudio-build' },
  },
});

const podcastAudioCache = new Map<string, string>();

// Server-side teacher passcode management (reads TEACHER_PASSCODE env var; supports one-time hashed claim in preview)
let claimedTeacherPasscodeHash: { salt: string; hash: string } | null = null;
const teacherSessions = new Map<string, number>();
const TEACHER_SESSION_TTL_MS = 1000 * 60 * 60 * 4;

function hashPasscode(passcode: string, salt?: string): { salt: string; hash: string } {
  const actualSalt = salt ?? randomBytes(16).toString('hex');
  const derived = scryptSync(passcode, actualSalt, 32).toString('hex');
  return { salt: actualSalt, hash: derived };
}

function safeStringEqual(a: string, b: string): boolean {
  const bufA = Buffer.from(a, 'utf8');
  const bufB = Buffer.from(b, 'utf8');
  if (bufA.length !== bufB.length) return false;
  return timingSafeEqual(bufA, bufB);
}

function verifyTeacherPasscode(input: string): boolean {
  const trimmed = input.trim();
  if (!trimmed) return false;

  const envPasscode = (process.env['TEACHER_PASSCODE'] ?? '').trim();
  if (envPasscode) {
    return safeStringEqual(trimmed, envPasscode);
  }
  if (!claimedTeacherPasscodeHash) return false;
  const candidate = hashPasscode(trimmed, claimedTeacherPasscodeHash.salt);
  return safeStringEqual(candidate.hash, claimedTeacherPasscodeHash.hash);
}

function createTeacherToken(): string {
  const token = randomBytes(32).toString('hex');
  teacherSessions.set(token, Date.now() + TEACHER_SESSION_TTL_MS);
  return token;
}

function isValidTeacherToken(authHeader: string | undefined): boolean {
  if (!authHeader || !authHeader.startsWith('Bearer ')) return false;
  const token = authHeader.slice(7).trim();
  const expiresAt = teacherSessions.get(token);
  if (!expiresAt) return false;
  if (Date.now() > expiresAt) {
    teacherSessions.delete(token);
    return false;
  }
  return true;
}

app.get('/api/teacher/auth-status', (_req, res) => {
  const hasEnv = Boolean((process.env['TEACHER_PASSCODE'] ?? '').trim());
  res.json({
    configured: hasEnv || claimedTeacherPasscodeHash !== null,
    source: hasEnv ? 'env' : claimedTeacherPasscodeHash ? 'claimed' : 'none',
  });
});

app.post('/api/teacher/claim', (req, res) => {
  const hasEnv = Boolean((process.env['TEACHER_PASSCODE'] ?? '').trim());
  if (hasEnv || claimedTeacherPasscodeHash !== null) {
    res.status(409).json({
      error: 'Mật khẩu giáo viên đã được thiết lập rồi. Vui lòng đăng nhập bằng mật khẩu hiện tại.',
    });
    return;
  }
  const body = req.body as { passcode?: string };
  const passcode = String(body.passcode ?? '').trim();
  if (passcode.length < 4 || passcode.length > 64) {
    res.status(400).json({
      error: 'Mật khẩu giáo viên cần có từ 4 đến 64 kí tự.',
    });
    return;
  }
  claimedTeacherPasscodeHash = hashPasscode(passcode);
  const token = createTeacherToken();
  res.json({ token, claimed: true });
});

app.post('/api/teacher/unlock', (req, res) => {
  const hasEnv = Boolean((process.env['TEACHER_PASSCODE'] ?? '').trim());
  if (!hasEnv && claimedTeacherPasscodeHash === null) {
    res.status(400).json({
      error: 'Chưa thiết lập mật khẩu giáo viên. Vui lòng thiết lập lần đầu trước khi mở khóa.',
    });
    return;
  }
  const body = req.body as { passcode?: string };
  const passcode = String(body.passcode ?? '');
  if (!verifyTeacherPasscode(passcode)) {
    res.status(401).json({
      error: 'Mật khẩu giáo viên chưa chính xác. Vui lòng kiểm tra và thử lại.',
    });
    return;
  }
  const token = createTeacherToken();
  res.json({ token });
});

app.get('/api/teacher/session', (req, res) => {
  res.json({ valid: isValidTeacherToken(req.headers.authorization) });
});

app.post('/api/teacher/logout', (req, res) => {
  const authHeader = req.headers.authorization;
  if (authHeader && authHeader.startsWith('Bearer ')) {
    teacherSessions.delete(authHeader.slice(7).trim());
  }
  res.json({ ok: true });
});

const EVAL_SCHEMA = {
  type: 'object',
  properties: {
    totalScore: { type: 'number', description: 'Tổng điểm (trên 6.0 cho Đọc hiểu hoặc 4.0 cho Viết).' },
    maxScore: { type: 'number', description: 'Điểm tối đa (6 hoặc 4).' },
    scoreBreakdown: {
      type: 'array',
      items: {
        type: 'object',
        properties: {
          label: { type: 'string' },
          score: { type: 'number' },
          maxScore: { type: 'number' },
          comment: { type: 'string' },
        },
        required: ['label', 'score', 'maxScore', 'comment'],
      },
    },
    tierLabel: {
      type: 'string',
      description: 'Một trong các mức: Xuất sắc, Tốt, Khá, Đạt, Cần cố gắng.',
    },
    encouragement: {
      type: 'string',
      description: 'Lời khen và động viên ấm áp phù hợp học sinh lớp 9 (14-15 tuổi).',
    },
    strengths: {
      type: 'array',
      items: { type: 'string' },
      description: 'Các điểm làm tốt của bài làm.',
    },
    errors: {
      type: 'array',
      items: { type: 'string' },
      description: 'Các lỗi sai cụ thể (thiếu ý, sai thuật ngữ, chính tả, ngữ pháp).',
    },
    expressionFixes: {
      type: 'array',
      items: {
        type: 'object',
        properties: {
          original: { type: 'string' },
          suggestion: { type: 'string' },
          reason: { type: 'string' },
        },
        required: ['original', 'suggestion', 'reason'],
      },
      description: 'Các câu hoặc cụm diễn đạt chưa hay kèm gợi ý viết lại hay hơn.',
    },
    revisionRequirements: {
      type: 'array',
      items: { type: 'string' },
      description: 'Các yêu cầu điều chỉnh cụ thể để học sinh sửa và gửi lại.',
    },
  },
  required: [
    'totalScore',
    'maxScore',
    'scoreBreakdown',
    'tierLabel',
    'encouragement',
    'strengths',
    'errors',
    'expressionFixes',
    'revisionRequirements',
  ],
};

function handleGeminiError(err: unknown, res: express.Response, fallbackMsg: string): void {
  const message = err instanceof Error ? err.message : String(err);
  if (/PERMISSION_DENIED|API_KEY_INVALID|401|403/i.test(message)) {
    res.status(401).json({
      error:
        'Chưa thể kết nối dịch vụ chấm chữa do khóa API không hợp lệ hoặc chưa được cấu hình trong Settings > Secrets.',
    });
    return;
  }
  if (/RESOURCE_EXHAUSTED|429/i.test(message)) {
    res.status(429).json({
      error:
        'Dịch vụ chấm chữa đang đạt giới hạn lượt gọi tạm thời. Em vui lòng chờ ít phút rồi thử gửi lại nhé.',
    });
    return;
  }
  res.status(502).json({ error: fallbackMsg });
}

app.post('/api/evaluate', async (req, res) => {
  try {
    const body = req.body as {
      mode?: string;
      title?: string;
      passageText?: string;
      questions?: { label: string; points: number; prompt: string; answer: string }[];
      essayPrompt?: string;
      essayType?: string;
      essayText?: string;
      attempt?: number;
    };

    if (!process.env['GEMINI_API_KEY']) {
      res.status(503).json({
        error:
          'Dịch vụ chấm chữa tự động chưa được gắn khóa GEMINI_API_KEY trong Settings > Secrets. Em vẫn có thể đối chiếu với đáp án gợi ý bên cạnh.',
      });
      return;
    }

    const mode = body.mode === 'writing' ? 'writing' : 'reading';
    const attempt = typeof body.attempt === 'number' && body.attempt >= 1 ? body.attempt : 1;

    let prompt = '';
    if (mode === 'reading') {
      const qs = Array.isArray(body.questions) ? body.questions : [];
      if (qs.length === 0 || qs.every((q) => !String(q.answer ?? '').trim())) {
        res.status(400).json({ error: 'Em hãy viết ít nhất một câu trả lời trước khi gửi chấm nhé.' });
        return;
      }
      const formattedQs = qs
        .slice(0, 8)
        .map(
          (q, idx) =>
            `Câu ${idx + 1} [${q.label} - tối đa ${q.points}đ]: ${q.prompt}\nBài làm HS: ${String(q.answer ?? '').trim() || '(Chưa trả lời)'}`,
        )
        .join('\n\n');

      prompt = [
        `Tác phẩm ngữ liệu: ${String(body.title ?? '').slice(0, 160)}`,
        `Nội dung ngữ liệu:\n${String(body.passageText ?? '').slice(0, 2600)}`,
        `Lần nộp bài: ${attempt}`,
        `Đánh giá bài Đọc hiểu (thang 6.0đ: Nhận biết 2.0đ, Hiểu 3.0đ, Vận dụng 1.0đ):`,
        formattedQs,
      ].join('\n\n');
    } else {
      const essayText = String(body.essayText ?? '').trim();
      if (essayText.length < 30) {
        res.status(400).json({
          error: 'Đoạn/bài viết còn quá ngắn. Em hãy viết ít nhất khoảng 30 kí tự trước khi gửi chấm nhé.',
        });
        return;
      }
      prompt = [
        `Kiểu bài: ${String(body.essayType ?? 'Nghị luận').slice(0, 120)}`,
        `Đề bài: ${String(body.essayPrompt ?? '').slice(0, 500)}`,
        `Lần nộp bài: ${attempt}`,
        `Bài viết của học sinh lớp 9 (chấm thang 4.0đ: Mở bài 0.5đ, Thân bài - ý & lập luận 2.0đ, Nghệ thuật/Dẫn chứng & Kết bài 1.0đ, Diễn đạt & Chính tả 0.5đ):\n${essayText.slice(0, 6000)}`,
      ].join('\n\n');
    }

    const systemInstruction =
      'Bạn là giáo viên Ngữ văn lớp 9 tâm huyết, dạy theo bộ sách Kết nối tri thức với cuộc sống (BGD&ĐT Việt Nam). ' +
      'Hãy chấm bài công tâm, ấm áp, khích lệ đúng mức độ học sinh 14-15 tuổi. ' +
      'Luôn chỉ ra cụ thể: (1) lỗi sai (chính tả, thiếu ý, sai đặc trưng thể loại, nhầm biện pháp tu từ), ' +
      '(2) những chỗ diễn đạt chưa hay trích từ bài của học sinh và gợi ý cách viết mượt mà hơn, ' +
      '(3) yêu cầu điều chỉnh rõ ràng để học sinh sửa rồi gửi lại. ' +
      'Nếu lần nộp >= 2, hãy khen tinh thần kiên trì sửa bài. Trả về đúng định dạng JSON theo schema.';

    const interaction = await ai.interactions.create({
      model: 'gemini-helium',
      input: prompt,
      system_instruction: systemInstruction,
      generation_config: {
        thinking_level: 'low',
      },
      response_format: {
        type: 'text',
        mime_type: 'application/json',
        schema: EVAL_SCHEMA,
      },
      store: false,
    });

    const raw = interaction.output_text?.trim();
    if (!raw) {
      res.status(502).json({ error: 'Chưa nhận được nhận xét từ máy chấm. Em thử gửi lại nhé.' });
      return;
    }

    const parsed = JSON.parse(raw) as Record<string, unknown>;
    res.json({ mode, ...parsed });
  } catch (err) {
    handleGeminiError(
      err,
      res,
      'Không thể chấm bài lúc này. Em hãy kiểm tra kết nối và thử gửi lại sau ít giây nhé.',
    );
  }
});

app.post('/api/outline', async (req, res) => {
  try {
    const body = req.body as { genre?: string; topic?: string };
    const topic = String(body.topic ?? '').trim().slice(0, 300);
    const genre = String(body.genre ?? 'Nghị luận').trim().slice(0, 120);

    if (!topic) {
      res.status(400).json({ error: 'Em hãy nhập đề bài hoặc ý tưởng cần lập dàn ý.' });
      return;
    }

    if (!process.env['GEMINI_API_KEY']) {
      res.status(503).json({
        error: 'Tính năng gợi ý dàn ý tự động chưa được cấu hình GEMINI_API_KEY trong Settings > Secrets.',
      });
      return;
    }

    const interaction = await ai.interactions.create({
      model: 'gemini-helium',
      input: `Thể loại: ${genre}\nĐề bài: ${topic}\nHãy lập dàn ý sơ đồ tư duy ngắn gọn cho học sinh lớp 9 (gồm Mở bài, Thân bài 3 ý chính, Kết bài) bằng tiếng Việt rõ ràng, dễ hiểu.`,
      system_instruction:
        'Bạn là giáo viên Ngữ văn lớp 9 (Kết nối tri thức với cuộc sống). Trả lời JSON ngắn gọn, thực tế, không sáo rỗng.',
      generation_config: { thinking_level: 'low' },
      response_format: {
        type: 'text',
        mime_type: 'application/json',
        schema: {
          type: 'object',
          properties: {
            moBai: { type: 'string' },
            thanBai: { type: 'array', items: { type: 'string' } },
            ketBai: { type: 'string' },
            tip: { type: 'string' },
          },
          required: ['moBai', 'thanBai', 'ketBai', 'tip'],
        },
      },
      store: false,
    });

    const raw = interaction.output_text?.trim();
    if (!raw) {
      res.status(502).json({ error: 'Chưa tạo được dàn ý. Em thử lại nhé.' });
      return;
    }
    res.json(JSON.parse(raw));
  } catch (err) {
    handleGeminiError(err, res, 'Không thể gợi ý dàn ý lúc này. Em vui lòng thử lại.');
  }
});

const EXAM_SCHEMA = {
  type: 'object',
  properties: {
    title: { type: 'string', description: 'Tên ngắn gọn của đề / ngữ liệu.' },
    genreDetected: { type: 'string', description: 'Thể loại xác định chính xác.' },
    mainTheme: { type: 'string', description: 'Chủ đề/tư tưởng nổi bật của ngữ liệu.' },
    readingTotalPoints: { type: 'number', description: 'Tổng điểm phần Đọc hiểu (chuẩn 6).' },
    writingTotalPoints: { type: 'number', description: 'Tổng điểm phần Viết (chuẩn 4).' },
    readingQuestions: {
      type: 'array',
      description:
        'Đúng 4 đến 5 câu hỏi Đọc hiểu bao phủ đủ 4 cấp độ GDPT 2018: nhan_biet, thong_hieu, van_dung, van_dung_cao.',
      items: {
        type: 'object',
        properties: {
          id: { type: 'string' },
          level: {
            type: 'string',
            description: 'Một trong: nhan_biet, thong_hieu, van_dung, van_dung_cao.',
          },
          levelLabel: {
            type: 'string',
            description: 'Nhận biết, Thông hiểu, Vận dụng, hoặc Vận dụng cao.',
          },
          points: { type: 'number' },
          question: { type: 'string' },
          rubricPoints: {
            type: 'array',
            items: { type: 'string' },
            description: 'Các ý đáp án chuẩn xác, ngắn gọn, dễ chấm điểm.',
          },
          commonMistake: {
            type: 'string',
            description: 'Lỗi sai điển hình học sinh lớp 9 hay mắc phải ở câu này.',
          },
          fixTip: {
            type: 'string',
            description: 'Hướng dẫn ngắn gọn giúp học sinh khắc phục lỗi sai.',
          },
        },
        required: [
          'id',
          'level',
          'levelLabel',
          'points',
          'question',
          'rubricPoints',
          'commonMistake',
          'fixTip',
        ],
      },
    },
    writingPrompt: { type: 'string', description: 'Đề bài Viết văn (4.0đ) bám sát ngữ liệu.' },
    writingType: {
      type: 'string',
      description: 'Ví dụ: Nghị luận văn học (phân tích thơ/truyện) hoặc Nghị luận xã hội về một vấn đề cần giải quyết.',
    },
    writingTargetWords: { type: 'string', description: 'Ví dụ: khoảng 450–600 chữ.' },
    writingRubric: {
      type: 'array',
      items: {
        type: 'object',
        properties: {
          criterion: { type: 'string' },
          maxPoints: { type: 'number' },
          requirement: { type: 'string' },
        },
        required: ['criterion', 'maxPoints', 'requirement'],
      },
    },
    writingCommonMistakes: {
      type: 'array',
      items: {
        type: 'object',
        properties: {
          mistake: { type: 'string' },
          fix: { type: 'string' },
        },
        required: ['mistake', 'fix'],
      },
    },
    teacherSummaryNote: {
      type: 'string',
      description: 'Lưu ý chuyên môn ngắn gọn cho giáo viên/học sinh khi sử dụng đề này.',
    },
  },
  required: [
    'title',
    'genreDetected',
    'mainTheme',
    'readingTotalPoints',
    'writingTotalPoints',
    'readingQuestions',
    'writingPrompt',
    'writingType',
    'writingTargetWords',
    'writingRubric',
    'writingCommonMistakes',
    'teacherSummaryNote',
  ],
};

app.post('/api/generate-exam', async (req, res) => {
  try {
    const body = req.body as {
      templateId?: string;
      title?: string;
      source?: string;
      genreHint?: string;
      passageText?: string;
      writingPreference?: string;
    };

    const passageText = String(body.passageText ?? '').trim();
    if (passageText.length < 40) {
      res.status(400).json({
        error: 'Ngữ liệu quá ngắn. Vui lòng dán ít nhất 2–3 câu văn hoặc 1 khổ thơ (tối thiểu 40 kí tự).',
      });
      return;
    }

    if (!process.env['GEMINI_API_KEY']) {
      res.status(503).json({
        error:
          'Dịch vụ tạo bộ câu hỏi tự động chưa được gắn khóa GEMINI_API_KEY trong Settings > Secrets.',
      });
      return;
    }

    const template = getGenrePromptTemplate(body.templateId);
    const title = String(body.title ?? '').trim().slice(0, 180);
    const source = String(body.source ?? '').trim().slice(0, 240);
    const writingPref = String(
      body.writingPreference ?? template.defaultWritingPreference,
    )
      .trim()
      .slice(0, 120);

    const prompt = buildGenreExamPrompt({
      templateId: template.id as GenrePromptTemplateId,
      title,
      source,
      passageText: passageText.slice(0, 4500),
      writingPreference: writingPref,
    });

    const systemInstruction =
      'Bạn là giáo viên Ngữ văn THCS giàu kinh nghiệm, am hiểu sâu sắc Chương trình GDPT 2018 môn Ngữ văn 9 (bộ sách Kết nối tri thức với cuộc sống). ' +
      `Thực hiện đúng yêu cầu chuyên biệt của chuyên đề "${template.fullTitle}". ` +
      'Đọc kĩ ngữ liệu được cung cấp, bám sát đặc trưng thể loại, tạo 4 câu (hoặc 5 câu) phân hóa rõ 4 cấp độ: Nhận biết, Thông hiểu, Vận dụng, Vận dụng cao. ' +
      'Đáp án gợi ý (Rubric) phải chuẩn xác, ngắn gọn, gạch đầu dòng rõ ý dễ chấm, tổng điểm Đọc hiểu = 6.0đ và tổng điểm các tiêu chí Viết = 4.0đ. ' +
      'Với MỖI câu hỏi và phần Viết, chỉ rõ lỗi sai điển hình học sinh lớp 9 thường mắc và cách khắc phục cụ thể. Trả về đúng định dạng JSON theo schema.';

    const interaction = await ai.interactions.create({
      model: 'gemini-helium',
      input: prompt,
      system_instruction: systemInstruction,
      generation_config: {
        thinking_level: 'low',
      },
      response_format: {
        type: 'text',
        mime_type: 'application/json',
        schema: EXAM_SCHEMA,
      },
      store: false,
    });

    const raw = interaction.output_text?.trim();
    if (!raw) {
      res.status(502).json({ error: 'Chưa nhận được bộ câu hỏi từ hệ thống. Vui lòng thử lại.' });
      return;
    }

    const parsed = JSON.parse(raw) as Record<string, unknown>;
    res.json({
      id: `exam-${Date.now()}`,
      createdAt: new Date().toISOString().slice(0, 10),
      sourceLabel: source || 'Ngữ liệu người dùng cung cấp',
      passageText,
      ...parsed,
    });
  } catch (err) {
    handleGeminiError(
      err,
      res,
      'Không thể tạo bộ câu hỏi và Rubric lúc này. Vui lòng kiểm tra kết nối và thử lại.',
    );
  }
});

const WRITING_CARD_SCHEMA = {
  type: 'object',
  properties: {
    prompt: { type: 'string', description: 'Đề bài rõ ràng, chuẩn mực cho học sinh lớp 9.' },
    focusLabel: { type: 'string', description: 'Vấn đề xã hội hoặc trọng tâm nghệ thuật/nhân vật.' },
    targetWords: { type: 'string', description: 'Dung lượng gợi ý ngắn gọn (ví dụ: 450–600 chữ hoặc 150–200 chữ).' },
    keyRequirement: { type: 'string', description: 'Yêu cầu bắt buộc nổi bật của đề.' },
    outlinePoints: {
      type: 'array',
      items: { type: 'string' },
      description: '3 gạch đầu dòng dàn ý/cấu trúc (Mở – Thân – Kết).',
    },
    evidenceOrArtTips: {
      type: 'array',
      items: { type: 'string' },
      description: 'Gợi ý dẫn chứng thực tế (NLXH) hoặc chi tiết nghệ thuật & mẹo tránh diễn xuôi (NLVH).',
    },
  },
  required: [
    'prompt',
    'focusLabel',
    'targetWords',
    'keyRequirement',
    'outlinePoints',
    'evidenceOrArtTips',
  ],
};

const WRITING_PAIR_SCHEMA = {
  type: 'object',
  properties: {
    title: { type: 'string', description: 'Tiêu đề ngắn gọn cho bộ 2 đề viết.' },
    nlxh: WRITING_CARD_SCHEMA,
    nlvh: WRITING_CARD_SCHEMA,
    checklist5Steps: {
      type: 'array',
      description: 'Đúng 5 bước Bảng kiểm (Rubric Checklist 5 bước) giúp học sinh tự soi lỗi bài viết trước khi nộp.',
      items: {
        type: 'object',
        properties: {
          stepNumber: { type: 'number' },
          title: { type: 'string' },
          checkQuestion: { type: 'string' },
          targetScope: {
            type: 'string',
            description: 'Một trong: Cả 2 đề, Đề NLXH, Đề NLVH.',
          },
          howToFix: { type: 'string' },
        },
        required: ['stepNumber', 'title', 'checkQuestion', 'targetScope', 'howToFix'],
      },
    },
    teacherNote: {
      type: 'string',
      description: 'Lời nhắc ngắn gọn giúp học sinh rà soát bài trước khi nộp.',
    },
  },
  required: ['title', 'nlxh', 'nlvh', 'checklist5Steps', 'teacherNote'],
};

app.post('/api/generate-writing-pair', async (req, res) => {
  try {
    const body = req.body as {
      title?: string;
      source?: string;
      passageText?: string;
    };

    const passageText = String(body.passageText ?? '').trim();
    if (passageText.length < 40) {
      res.status(400).json({
        error:
          'Ngữ liệu quá ngắn. Vui lòng dán ít nhất 2–3 câu văn hoặc 1 khổ thơ (tối thiểu 40 kí tự).',
      });
      return;
    }

    if (!process.env['GEMINI_API_KEY']) {
      res.status(503).json({
        error:
          'Dịch vụ tạo 02 đề viết văn tự động chưa được gắn khóa GEMINI_API_KEY trong Settings > Secrets.',
      });
      return;
    }

    const title = String(body.title ?? '').trim().slice(0, 180);
    const source = String(body.source ?? '').trim().slice(0, 240);

    const prompt = buildWritingPairPrompt({
      title,
      source,
      passageText: passageText.slice(0, 4500),
    });

    const systemInstruction =
      'Bạn là giáo viên Ngữ văn THCS giàu kinh nghiệm, dạy theo Chương trình GDPT 2018 (bộ sách Kết nối tri thức với cuộc sống). ' +
      'Từ ngữ liệu được cung cấp, hãy tạo ĐÚNG 02 đề viết ngắn chuẩn lớp 9: ' +
      '(1) Đề NLXH (Viết bài văn, 450–600 chữ) bàn về vấn đề xã hội gợi ra từ ngữ liệu, BẮT BUỘC yêu cầu ít nhất 01 dẫn chứng thực tế cụ thể; ' +
      '(2) Đề NLVH (Viết đoạn văn, 150–200 chữ) phân tích đặc sắc nghệ thuật hoặc vẻ đẹp tâm hồn nhân vật/tác giả qua ngữ liệu. ' +
      'Đồng thời xây dựng ĐÚNG 5 bước Bảng kiểm (Rubric Checklist 5 bước) dễ hiểu để học sinh tự soi lỗi trước khi nộp (phải có kiểm tra từ nối liên kết, dẫn chứng thực tế, lỗi diễn xuôi, bố cục/dung lượng, và chính tả/diễn đạt). ' +
      'Dùng đúng thuật ngữ "diễn xuôi" (không viết sai thành "diễn xôi"). Trả về đúng định dạng JSON theo schema.';

    const interaction = await ai.interactions.create({
      model: 'gemini-helium',
      input: prompt,
      system_instruction: systemInstruction,
      generation_config: {
        thinking_level: 'low',
      },
      response_format: {
        type: 'text',
        mime_type: 'application/json',
        schema: WRITING_PAIR_SCHEMA,
      },
      store: false,
    });

    const raw = interaction.output_text?.trim();
    if (!raw) {
      res.status(502).json({
        error: 'Chưa nhận được bộ 02 đề viết văn từ hệ thống. Vui lòng thử lại.',
      });
      return;
    }

    const parsed = JSON.parse(raw) as Record<string, unknown>;
    res.json({
      id: `wpair-${Date.now()}`,
      createdAt: new Date().toISOString().slice(0, 10),
      sourceLabel: source || 'Ngữ liệu người dùng cung cấp',
      passageText,
      ...parsed,
    });
  } catch (err) {
    handleGeminiError(
      err,
      res,
      'Không thể tạo 02 đề viết văn và bảng kiểm lúc này. Vui lòng kiểm tra kết nối và thử lại.',
    );
  }
});

const EXTRACT_PASSAGE_SCHEMA = {
  type: 'object',
  properties: {
    title: {
      type: 'string',
      description: 'Tên tác phẩm hoặc đoạn trích nhận diện được (rỗng nếu không rõ).',
    },
    source: {
      type: 'string',
      description: 'Tác giả / nguồn trích dẫn nhận diện được (rỗng nếu không rõ).',
    },
    passageText: {
      type: 'string',
      description: 'Toàn bộ nội dung ngữ liệu tiếng Việt giữ đúng xuống dòng thơ/đoạn văn.',
    },
    note: {
      type: 'string',
      description: 'Ghi chú ngắn nếu có dòng mờ hoặc phần cần giáo viên kiểm tra lại.',
    },
  },
  required: ['title', 'source', 'passageText', 'note'],
};

app.post('/api/extract-passage', async (req, res) => {
  try {
    const body = req.body as {
      fileName?: string;
      mimeType?: string;
      base64Data?: string;
    };

    const fileName = sanitizeDisplayFileName(String(body.fileName ?? 'ngu-lieu'));
    const mimeType = String(body.mimeType ?? '').trim().toLowerCase();
    const rawBase64 = String(body.base64Data ?? '').replace(/\s+/g, '');

    if (!(PASSAGE_ALLOWED_MEDIA_MIME_TYPES as readonly string[]).includes(mimeType)) {
      res.status(400).json({
        error: 'Định dạng tệp chưa hỗ trợ. Chỉ chấp nhận PDF hoặc ảnh JPG, PNG, WebP.',
      });
      return;
    }

    if (!rawBase64 || !/^[A-Za-z0-9+/=]+$/.test(rawBase64)) {
      res.status(400).json({
        error: 'Dữ liệu tệp không hợp lệ hoặc bị hỏng. Vui lòng chọn lại tệp.',
      });
      return;
    }

    const decodedBytes = estimateBase64Bytes(rawBase64);
    if (decodedBytes <= 0 || decodedBytes > PASSAGE_MAX_MEDIA_BYTES) {
      res.status(400).json({
        error: 'Kích thước tệp PDF/ảnh phải nhỏ hơn hoặc bằng 5 MB.',
      });
      return;
    }

    if (!process.env['GEMINI_API_KEY']) {
      res.status(503).json({
        error:
          'Chưa gắn khóa GEMINI_API_KEY trong Settings > Secrets để đọc nội dung từ PDF/ảnh. Thầy/cô vẫn có thể tải tệp .txt/.md hoặc dán văn bản trực tiếp.',
      });
      return;
    }

    const isPdf = mimeType === 'application/pdf';
    const contentBlock = isPdf
      ? {
          type: 'document' as const,
          mime_type: 'application/pdf',
          data: rawBase64,
        }
      : {
          type: 'image' as const,
          mime_type: mimeType,
          data: rawBase64,
        };

    const interaction = await ai.interactions.create({
      model: 'gemini-helium',
      input: [
        contentBlock,
        {
          type: 'text' as const,
          text:
            `Hãy trích xuất nguyên văn toàn bộ ngữ liệu văn học tiếng Việt từ tệp "${fileName}". ` +
            'Giữ chính xác dấu tiếng Việt, dấu câu và cách xuống dòng (đặc biệt với thơ). ' +
            'Loại bỏ số trang thừa, tiêu đề đầu trang hoặc chữ rác nếu có. ' +
            'Nếu nhận diện được tên tác phẩm và tác giả/nguồn trích dẫn, điền vào các trường title và source tương ứng. ' +
            'Không tự ý bịa thêm nội dung không có trong tệp. Trả về đúng JSON theo schema.',
        },
      ],
      system_instruction:
        'Bạn là trợ lí số hóa tài liệu Ngữ văn THCS chính xác tuyệt đối. Luôn giữ nguyên văn bản gốc tiếng Việt và trả về đúng định dạng JSON.',
      generation_config: {
        thinking_level: 'low',
      },
      response_format: {
        type: 'text',
        mime_type: 'application/json',
        schema: EXTRACT_PASSAGE_SCHEMA,
      },
      store: false,
    });

    const raw = interaction.output_text?.trim();
    if (!raw) {
      res.status(502).json({
        error: 'Chưa đọc được chữ từ tệp này. Vui lòng thử ảnh rõ nét hơn hoặc tệp .txt.',
      });
      return;
    }

    const parsed = JSON.parse(raw) as {
      title?: string;
      source?: string;
      passageText?: string;
      note?: string;
    };
    const passageText = String(parsed.passageText ?? '').trim();
    if (passageText.length < 10) {
      res.status(422).json({
        error: 'Không tìm thấy đủ văn bản tiếng Việt trong tệp. Vui lòng kiểm tra lại ảnh/PDF.',
      });
      return;
    }

    res.json({
      fileName,
      title: String(parsed.title ?? '').trim().slice(0, 180),
      source: String(parsed.source ?? '').trim().slice(0, 240),
      passageText: passageText.slice(0, 8000),
      note: String(parsed.note ?? '').trim().slice(0, 300),
    });
  } catch (err) {
    handleGeminiError(
      err,
      res,
      'Không thể trích xuất ngữ liệu từ tệp lúc này. Vui lòng thử lại hoặc dán trực tiếp văn bản.',
    );
  }
});

app.post('/api/transcribe-answer', async (req, res) => {
  try {
    const body = req.body as {
      mimeType?: string;
      base64Data?: string;
    };

    const rawMime = String(body.mimeType ?? '').split(';')[0].trim().toLowerCase();
    const rawBase64 = String(body.base64Data ?? '').replace(/\s+/g, '');

    if (!(PODCAST_ALLOWED_MIME_TYPES as readonly string[]).includes(rawMime)) {
      res.status(400).json({
        error: 'Định dạng ghi âm chưa được hỗ trợ để chuyển thành văn bản.',
      });
      return;
    }

    if (!rawBase64 || !/^[A-Za-z0-9+/=]+$/.test(rawBase64)) {
      res.status(400).json({
        error: 'Dữ liệu ghi âm không hợp lệ. Em vui lòng ghi âm lại nhé.',
      });
      return;
    }

    const decodedBytes = estimateBase64Bytes(rawBase64);
    if (decodedBytes <= 0 || decodedBytes > PASSAGE_MAX_MEDIA_BYTES) {
      res.status(400).json({
        error: 'Bản ghi âm vượt quá giới hạn 5 MB. Em hãy ghi âm ngắn gọn hơn nhé.',
      });
      return;
    }

    if (!process.env['GEMINI_API_KEY']) {
      res.status(503).json({
        error:
          'Chưa gắn khóa GEMINI_API_KEY trong Settings > Secrets để chuyển giọng nói thành văn bản.',
      });
      return;
    }

    const normalizedMime = rawMime === 'audio/m4a' || rawMime === 'audio/x-m4a'
      ? 'audio/mp4'
      : rawMime === 'audio/x-wav'
        ? 'audio/wav'
        : rawMime;

    const interaction = await audioAi.interactions.create({
      model: 'gemini-3.5-transcribe',
      input: [
        {
          type: 'audio' as const,
          data: rawBase64,
          mime_type: normalizedMime,
        },
        {
          type: 'text' as const,
          text: 'Hãy chép lại chính xác nguyên văn câu trả lời bằng tiếng Việt trong đoạn ghi âm này. Giữ đúng dấu tiếng Việt và dấu câu. Chỉ trả về đúng văn bản đã nói, không thêm bình luận.',
        },
      ],
      store: false,
    });

    const text = interaction.output_text?.trim() ?? '';
    if (!text) {
      res.status(422).json({
        error: 'Chưa nghe rõ nội dung em đọc. Em vui lòng nói gần micro và thử lại nhé.',
      });
      return;
    }

    res.json({ text });
  } catch (err) {
    handleGeminiError(
      err,
      res,
      'Không thể chuyển giọng nói thành văn bản lúc này. Em vui lòng thử lại hoặc gõ trực tiếp.',
    );
  }
});

app.post('/api/podcast-audio', async (req, res) => {
  try {
    const body = req.body as {
      episodeId?: string;
      turns?: { speaker: string; text: string }[];
    };

    const episodeId = String(body.episodeId ?? '').trim().slice(0, 64);
    const turns = Array.isArray(body.turns) ? body.turns.slice(0, 8) : [];

    if (!episodeId || turns.length === 0) {
      res.status(400).json({ error: 'Thiếu dữ liệu kịch bản tập podcast.' });
      return;
    }

    const cached = podcastAudioCache.get(episodeId);
    if (cached) {
      res.json({ audioBase64: cached, mimeType: 'audio/wav', cached: true });
      return;
    }

    if (!process.env['GEMINI_API_KEY']) {
      res.status(503).json({
        error:
          'Chưa cấu hình GEMINI_API_KEY để tổng hợp giọng đọc Podcast. Em vẫn có thể đọc kịch bản hoặc chọn Đọc bằng trình duyệt.',
      });
      return;
    }

    const interaction = await audioAi.interactions.create({
      model: 'gemini-3.8-flash-tts',
      input: turns.map((turn) => ({
        type: 'text' as const,
        text: `${turn.speaker}: ${String(turn.text ?? '').slice(0, 500)}`,
        annotations: [
          {
            type: 'speech_metadata' as const,
            speaker: turn.speaker === 'Gia Huy' ? 'Gia Huy' : 'Minh Anh',
            style:
              turn.speaker === 'Gia Huy'
                ? 'Curious, polite Vietnamese 9th grade student voice'
                : 'Warm, clear, encouraging Vietnamese literature teacher voice',
          },
        ],
      })),
      response_format: { type: 'audio' },
      generation_config: {
        speech_config: {
          speakers: [
            { speaker: 'Minh Anh', voice: 'Kore' },
            { speaker: 'Gia Huy', voice: 'Puck' },
          ],
        },
      },
      store: false,
    });

    const audio = interaction.output_audio;
    if (!audio?.data) {
      res.status(502).json({
        error: 'Chưa tạo được âm thanh Podcast. Em có thể thử lại hoặc đọc bằng trình duyệt.',
      });
      return;
    }

    podcastAudioCache.set(episodeId, audio.data);
    res.json({ audioBase64: audio.data, mimeType: 'audio/wav', cached: false });
  } catch (err) {
    handleGeminiError(
      err,
      res,
      'Không thể tạo âm thanh Podcast lúc này. Em có thể dùng nút Đọc bằng trình duyệt để nghe ngay.',
    );
  }
});

/**
 * Serve static files from /browser
 */
app.use(
  express.static(browserDistFolder, {
    maxAge: '1y',
    index: false,
    redirect: false,
  }),
);

/**
 * Handle all other requests by rendering the Angular application.
 */
app.use((req, res, next) => {
  angularApp
    .handle(req)
    .then((response) =>
      response ? writeResponseToNodeResponse(response, res) : next(),
    )
    .catch(next);
});

if (isMainModule(import.meta.url) || process.env['pm_id']) {
  const port = process.env['PORT'] || 4000;
  app.listen(port, (error) => {
    if (error) {
      throw error;
    }
    console.log(`Node Express server listening on http://localhost:${port}`);
  });
}

export const reqHandler = createNodeRequestHandler(app);
