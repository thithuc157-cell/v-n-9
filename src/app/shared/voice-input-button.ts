import { isPlatformBrowser } from '@angular/common';
import {
  ChangeDetectionStrategy,
  Component,
  OnDestroy,
  PLATFORM_ID,
  computed,
  inject,
  input,
  output,
  signal,
} from '@angular/core';
import { MatIconModule } from '@angular/material/icon';
import { AiTutor } from '../core/ai-tutor';
import { formatAudioDurationVi } from '../core/upload-validation';

interface SpeechRecognitionAlternativeLike {
  transcript: string;
}

interface SpeechRecognitionResultLike {
  isFinal: boolean;
  length: number;
  [index: number]: SpeechRecognitionAlternativeLike;
}

interface SpeechRecognitionEventLike {
  resultIndex: number;
  results: {
    length: number;
    [index: number]: SpeechRecognitionResultLike;
  };
}

interface SpeechRecognitionErrorEventLike {
  error: string;
}

interface SpeechRecognitionLike {
  lang: string;
  continuous: boolean;
  interimResults: boolean;
  onresult: ((event: SpeechRecognitionEventLike) => void) | null;
  onerror: ((event: SpeechRecognitionErrorEventLike) => void) | null;
  onend: (() => void) | null;
  start(): void;
  stop(): void;
  abort(): void;
}

type SpeechRecognitionCtor = new () => SpeechRecognitionLike;

export function joinSpokenText(existing: string, spoken: string): string {
  const cleanSpoken = spoken.trim();
  if (!cleanSpoken) return existing;
  if (!existing.trim()) return cleanSpoken;
  const endsWithSpace = /\s$/.test(existing);
  return `${existing}${endsWithSpace ? '' : ' '}${cleanSpoken}`;
}

@Component({
  selector: 'app-voice-input-button',
  imports: [MatIconModule],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="inline-flex flex-wrap items-center gap-2">
      <button
        type="button"
        [disabled]="disabled() || isTranscribing()"
        (click)="toggleVoice()"
        [attr.aria-label]="isListening() ? 'Dừng ghi âm câu trả lời' : ariaLabel()"
        [attr.aria-pressed]="isListening()"
        [class]="isListening() ? 'border-rose-600 bg-rose-600 text-white hover:bg-rose-700' : 'border-[#0f3d7a]/30 bg-white text-[#0b2e5e] hover:bg-[#e8f1fc]'"
        class="inline-flex shrink-0 items-center gap-1.5 whitespace-nowrap rounded-lg border px-2.5 py-1.5 text-xs font-semibold transition-colors disabled:cursor-not-allowed disabled:opacity-50"
      >
        <mat-icon
          class="!h-4 !w-4 !text-[16px]"
          [class.animate-spin]="isTranscribing()"
          [class.animate-pulse]="isListening()"
          aria-hidden="true"
        >
          {{ isTranscribing() ? 'progress_activity' : isListening() ? 'stop_circle' : 'mic' }}
        </mat-icon>
        <span>
          @if (isTranscribing()) {
            Đang chuyển giọng nói...
          } @else if (isListening()) {
            Dừng ({{ formattedTime() }})
          } @else {
            {{ label() }}
          }
        </span>
      </button>

      @if (statusText()) {
        <span
          [class]="statusError() ? 'text-rose-700' : 'text-[#1f64ba]'"
          role="status"
          class="text-[11px] font-medium leading-snug"
        >
          {{ statusText() }}
        </span>
      }
    </div>
  `,
})
export class VoiceInputButton implements OnDestroy {
  private readonly platformId = inject(PLATFORM_ID);
  private readonly isBrowser = isPlatformBrowser(this.platformId);
  private readonly aiTutor = inject(AiTutor);

  readonly label = input('Đọc trả lời');
  readonly ariaLabel = input('Ghi âm để đọc câu trả lời bằng giọng nói');
  readonly disabled = input(false);
  readonly transcriptReady = output<string>();

  protected readonly isListening = signal(false);
  protected readonly isTranscribing = signal(false);
  protected readonly elapsedSec = signal(0);
  protected readonly statusText = signal('');
  protected readonly statusError = signal(false);

  protected readonly formattedTime = computed(() =>
    formatAudioDurationVi(this.elapsedSec()),
  );

  private activeMode: 'speech' | 'recorder' | null = null;
  private recognition: SpeechRecognitionLike | null = null;
  private mediaRecorder: MediaRecorder | null = null;
  private mediaStream: MediaStream | null = null;
  private audioChunks: Blob[] = [];
  private timer: ReturnType<typeof setInterval> | null = null;
  private latestSpeechBuffer = '';

  protected toggleVoice(): void {
    if (this.isListening()) {
      this.stopActive();
      return;
    }
    this.startListening();
  }

  private getSpeechRecognitionCtor(): SpeechRecognitionCtor | null {
    if (!this.isBrowser) return null;
    const win = window as unknown as {
      SpeechRecognition?: SpeechRecognitionCtor;
      webkitSpeechRecognition?: SpeechRecognitionCtor;
    };
    return win.SpeechRecognition ?? win.webkitSpeechRecognition ?? null;
  }

  private startListening(): void {
    this.statusText.set('');
    this.statusError.set(false);
    this.elapsedSec.set(0);

    const SpeechCtor = this.getSpeechRecognitionCtor();
    if (SpeechCtor) {
      this.startBrowserSpeech(SpeechCtor);
      return;
    }
    void this.startMediaRecorderFallback();
  }

  private startBrowserSpeech(SpeechCtor: SpeechRecognitionCtor): void {
    try {
      const rec = new SpeechCtor();
      rec.lang = 'vi-VN';
      rec.continuous = true;
      rec.interimResults = true;
      this.latestSpeechBuffer = '';

      rec.onresult = (event) => {
        let finalChunk = '';
        for (let i = event.resultIndex; i < event.results.length; i += 1) {
          const result = event.results[i];
          const text = result[0]?.transcript ?? '';
          if (result.isFinal && text.trim()) {
            finalChunk += `${text.trim()} `;
          }
        }
        if (finalChunk.trim()) {
          this.latestSpeechBuffer += finalChunk;
          this.transcriptReady.emit(finalChunk.trim());
          this.statusText.set('Đã chép lời vừa đọc');
          this.statusError.set(false);
        } else {
          this.statusText.set('Đang nghe tiếng Việt...');
        }
      };

      rec.onerror = (event) => {
        if (event.error === 'not-allowed' || event.error === 'service-not-allowed') {
          this.stopTimer();
          this.isListening.set(false);
          this.activeMode = null;
          this.statusError.set(true);
          this.statusText.set('Chưa được cấp quyền micro.');
          return;
        }
        if (event.error === 'no-speech') {
          this.statusText.set('Chưa nghe thấy giọng nói...');
          return;
        }
        // Fallback seamlessly to server transcription if browser speech engine fails
        this.recognition = null;
        this.stopTimer();
        this.isListening.set(false);
        this.activeMode = null;
        void this.startMediaRecorderFallback();
      };

      rec.onend = () => {
        this.stopTimer();
        this.isListening.set(false);
        this.activeMode = null;
        this.recognition = null;
      };

      this.recognition = rec;
      this.activeMode = 'speech';
      this.isListening.set(true);
      this.statusText.set('Đang nghe tiếng Việt...');
      this.startTimer();
      rec.start();
    } catch {
      void this.startMediaRecorderFallback();
    }
  }

  private async startMediaRecorderFallback(): Promise<void> {
    if (
      !this.isBrowser ||
      !navigator.mediaDevices?.getUserMedia ||
      typeof MediaRecorder === 'undefined'
    ) {
      this.statusError.set(true);
      this.statusText.set('Trình duyệt chưa hỗ trợ ghi âm.');
      return;
    }

    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      this.mediaStream = stream;
      this.audioChunks = [];

      const recorder = new MediaRecorder(stream);
      this.mediaRecorder = recorder;

      recorder.ondataavailable = (ev) => {
        if (ev.data.size > 0) this.audioChunks.push(ev.data);
      };

      recorder.onstop = () => {
        const mime = recorder.mimeType || 'audio/webm';
        const cleanMime = mime.split(';')[0].trim().toLowerCase() || 'audio/webm';
        const blob = new Blob(this.audioChunks, { type: cleanMime });
        this.cleanupMediaStream();

        if (blob.size < 200) {
          this.statusError.set(true);
          this.statusText.set('Đoạn ghi âm quá ngắn.');
          return;
        }
        void this.transcribeRecordedBlob(blob, cleanMime);
      };

      this.activeMode = 'recorder';
      this.isListening.set(true);
      this.statusText.set('Đang ghi âm, bấm Dừng để chép chữ...');
      this.statusError.set(false);
      this.startTimer();
      recorder.start();
    } catch {
      this.statusError.set(true);
      this.statusText.set('Chưa được cấp quyền micro.');
      this.cleanupMediaStream();
    }
  }

  private async transcribeRecordedBlob(blob: Blob, mimeType: string): Promise<void> {
    this.isTranscribing.set(true);
    this.statusError.set(false);
    this.statusText.set('Đang chuyển giọng nói thành chữ...');
    try {
      const base64Data = await this.blobToBase64(blob);
      const text = await this.aiTutor.transcribeAnswer({ mimeType, base64Data });
      this.transcriptReady.emit(text);
      this.statusText.set('Đã điền nội dung em vừa đọc!');
    } catch (err) {
      this.statusError.set(true);
      this.statusText.set(
        err instanceof Error ? err.message : 'Chưa chép được giọng nói.',
      );
    } finally {
      this.isTranscribing.set(false);
    }
  }

  private blobToBase64(blob: Blob): Promise<string> {
    return new Promise<string>((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => {
        const result = String(reader.result ?? '');
        const idx = result.indexOf(',');
        resolve(idx >= 0 ? result.slice(idx + 1) : result);
      };
      reader.onerror = () => reject(new Error('Không đọc được bản ghi âm.'));
      reader.readAsDataURL(blob);
    });
  }

  private startTimer(): void {
    this.stopTimer();
    this.timer = setInterval(() => {
      this.elapsedSec.update((s) => s + 1);
    }, 1000);
  }

  private stopTimer(): void {
    if (this.timer) {
      clearInterval(this.timer);
      this.timer = null;
    }
  }

  private stopActive(): void {
    this.stopTimer();
    this.isListening.set(false);

    if (this.activeMode === 'speech' && this.recognition) {
      try {
        this.recognition.stop();
      } catch {
        // Ignore stop error if already stopped
      }
      this.recognition = null;
      this.activeMode = null;
      return;
    }

    if (this.activeMode === 'recorder' && this.mediaRecorder) {
      if (this.mediaRecorder.state !== 'inactive') {
        this.mediaRecorder.stop();
      } else {
        this.cleanupMediaStream();
      }
      this.activeMode = null;
    }
  }

  private cleanupMediaStream(): void {
    this.stopTimer();
    this.mediaStream?.getTracks().forEach((t) => t.stop());
    this.mediaStream = null;
    this.mediaRecorder = null;
    this.isListening.set(false);
    this.activeMode = null;
  }

  ngOnDestroy(): void {
    this.stopTimer();
    if (this.recognition) {
      try {
        this.recognition.abort();
      } catch {
        // Ignore abort errors
      }
      this.recognition = null;
    }
    this.cleanupMediaStream();
  }
}
