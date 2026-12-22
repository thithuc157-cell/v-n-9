import { Injectable } from '@angular/core';
import type {
  EvaluationFeedback,
  GeneratedExamSet,
  GeneratedWritingPair,
} from './models';

export interface ReadingEvalRequest {
  mode: 'reading';
  title: string;
  passageText: string;
  questions: {
    label: string;
    points: number;
    prompt: string;
    answer: string;
  }[];
  attempt: number;
}

export interface WritingEvalRequest {
  mode: 'writing';
  essayType: string;
  essayPrompt: string;
  essayText: string;
  attempt: number;
}

export interface AiOutlineResponse {
  moBai: string;
  thanBai: string[];
  ketBai: string;
  tip: string;
}

export interface GenerateExamRequest {
  templateId: string;
  title: string;
  source: string;
  genreHint: string;
  writingPreference: string;
  passageText: string;
}

export interface GenerateWritingPairRequest {
  title: string;
  source: string;
  passageText: string;
}

@Injectable({ providedIn: 'root' })
export class AiTutor {
  async evaluate(
    payload: ReadingEvalRequest | WritingEvalRequest,
  ): Promise<EvaluationFeedback> {
    const res = await fetch('/api/evaluate', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    });
    const data = (await res.json()) as EvaluationFeedback & { error?: string };
    if (!res.ok) {
      throw new Error(data.error || 'Chưa thể chấm bài lúc này. Em vui lòng thử lại.');
    }
    return data;
  }

  async suggestOutline(genre: string, topic: string): Promise<AiOutlineResponse> {
    const res = await fetch('/api/outline', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ genre, topic }),
    });
    const data = (await res.json()) as AiOutlineResponse & { error?: string };
    if (!res.ok) {
      throw new Error(data.error || 'Chưa thể gợi ý dàn ý lúc này.');
    }
    return data;
  }

  async generateExam(payload: GenerateExamRequest): Promise<GeneratedExamSet> {
    const res = await fetch('/api/generate-exam', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    });
    const data = (await res.json()) as GeneratedExamSet & { error?: string };
    if (!res.ok) {
      throw new Error(
        data.error || 'Chưa thể tạo bộ câu hỏi và Rubric lúc này. Vui lòng thử lại.',
      );
    }
    return data;
  }

  async generateWritingPair(
    payload: GenerateWritingPairRequest,
  ): Promise<GeneratedWritingPair> {
    const res = await fetch('/api/generate-writing-pair', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    });
    const data = (await res.json()) as GeneratedWritingPair & { error?: string };
    if (!res.ok) {
      throw new Error(
        data.error ||
          'Chưa thể tạo 02 đề viết văn và bảng kiểm lúc này. Vui lòng thử lại.',
      );
    }
    return data;
  }

  async extractPassage(payload: {
    fileName: string;
    mimeType: string;
    base64Data: string;
  }): Promise<{
    fileName: string;
    title: string;
    source: string;
    passageText: string;
    note: string;
  }> {
    const res = await fetch('/api/extract-passage', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    });
    const data = (await res.json()) as {
      fileName?: string;
      title?: string;
      source?: string;
      passageText?: string;
      note?: string;
      error?: string;
    };
    if (!res.ok || !data.passageText) {
      throw new Error(
        data.error || 'Chưa thể trích xuất nội dung từ tệp tải lên.',
      );
    }
    return {
      fileName: data.fileName || payload.fileName,
      title: data.title || '',
      source: data.source || '',
      passageText: data.passageText,
      note: data.note || '',
    };
  }

  async transcribeAnswer(payload: {
    mimeType: string;
    base64Data: string;
  }): Promise<string> {
    const res = await fetch('/api/transcribe-answer', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    });
    const data = (await res.json()) as { text?: string; error?: string };
    if (!res.ok || !data.text) {
      throw new Error(
        data.error || 'Chưa thể chuyển giọng nói thành văn bản lúc này.',
      );
    }
    return data.text;
  }

  async synthesizePodcastAudio(
    episodeId: string,
    turns: { speaker: string; text: string }[],
  ): Promise<{ audioBase64: string; mimeType: string }> {
    const res = await fetch('/api/podcast-audio', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ episodeId, turns }),
    });
    const data = (await res.json()) as {
      audioBase64?: string;
      mimeType?: string;
      error?: string;
    };
    if (!res.ok || !data.audioBase64) {
      throw new Error(data.error || 'Chưa thể tạo âm thanh Podcast.');
    }
    return { audioBase64: data.audioBase64, mimeType: data.mimeType || 'audio/wav' };
  }
}
