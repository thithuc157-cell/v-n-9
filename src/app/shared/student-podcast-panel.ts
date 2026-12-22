import { isPlatformBrowser } from '@angular/common';
import {
  ChangeDetectionStrategy,
  Component,
  ElementRef,
  OnDestroy,
  PLATFORM_ID,
  computed,
  inject,
  signal,
  viewChild,
} from '@angular/core';
import { FormControl, FormGroup, ReactiveFormsModule } from '@angular/forms';
import { MatIconModule } from '@angular/material/icon';
import {
  StudentPodcastStore,
  type StudentPodcastRecording,
} from '../core/student-podcast-store';
import {
  formatAudioDurationVi,
  formatFileSizeVi,
  sanitizeDisplayFileName,
  validatePodcastAudioFile,
} from '../core/upload-validation';

interface PodcastViewItem extends StudentPodcastRecording {
  objectUrl: string;
}

@Component({
  selector: 'app-student-podcast-panel',
  imports: [ReactiveFormsModule, MatIconModule],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <section
      id="student-podcast-upload-section"
      class="frame-panel min-w-0 rounded-xl p-5 sm:p-6"
    >
      <div class="flex flex-col gap-2 border-b border-[#0f3d7a]/15 pb-4 sm:flex-row sm:items-end sm:justify-between">
        <div class="min-w-0">
          <p class="text-xs font-medium text-[#1f64ba]">
            Không gian thực hành nói và nghe · Lớp 9
          </p>
          <h2 class="mt-0.5 text-xl font-bold text-[#0b2e5e]">
            Podcast bài thu của học sinh ({{ recordings().length }})
          </h2>
          <p class="mt-1 text-xs leading-relaxed text-slate-600">
            Học sinh hoặc thầy/cô tải lên tệp thu âm bài cảm thụ văn học / giới thiệu sách (<strong>.mp3, .wav, .m4a, .ogg, .webm</strong> — tối đa 15 MB) hoặc <strong>ghi âm trực tiếp</strong> để nghe lại ngay tại lớp.
          </p>
        </div>
        <span class="shrink-0 text-[11px] font-medium text-slate-500">
          Lưu cục bộ trên trình duyệt này
        </span>
      </div>

      <div class="mt-5 grid items-start gap-6 lg:grid-cols-12">
        <!-- Upload & Record Form -->
        <form
          [formGroup]="uploadForm"
          (ngSubmit)="saveRecording()"
          class="frame-panel-strong min-w-0 space-y-4 rounded-xl p-4 sm:p-5 lg:col-span-5"
        >
          <h3 class="flex items-center gap-2 text-sm font-bold text-[#0b2e5e]">
            <mat-icon class="!h-5 !w-5 !text-[20px] text-[#1f64ba]" aria-hidden="true">mic</mat-icon>
            <span>Tải lên hoặc ghi âm bài thu mới</span>
          </h3>

          <div class="grid gap-3 sm:grid-cols-2">
            <div>
              <label for="pod-student-name" class="block text-xs font-semibold text-[#0b2e5e]">
                Họ tên học sinh *
              </label>
              <input
                id="pod-student-name"
                type="text"
                formControlName="studentName"
                placeholder="VD: Trần Gia Huy"
                class="mt-1 w-full rounded-lg border border-[#0f3d7a]/25 bg-white px-3 py-2 text-sm text-slate-800 placeholder:text-slate-400 focus:border-[#0b2e5e] focus:outline-none focus:ring-2 focus:ring-[#1f64ba]/20"
              />
            </div>

            <div>
              <label for="pod-class-name" class="block text-xs font-semibold text-[#0b2e5e]">
                Lớp *
              </label>
              <input
                id="pod-class-name"
                type="text"
                formControlName="className"
                placeholder="VD: 9A2"
                class="mt-1 w-full rounded-lg border border-[#0f3d7a]/25 bg-white px-3 py-2 text-sm text-slate-800 placeholder:text-slate-400 focus:border-[#0b2e5e] focus:outline-none focus:ring-2 focus:ring-[#1f64ba]/20"
              />
            </div>
          </div>

          <div>
            <label for="pod-title" class="block text-xs font-semibold text-[#0b2e5e]">
              Tên bài thu / chủ đề Podcast *
            </label>
            <input
              id="pod-title"
              type="text"
              formControlName="title"
              placeholder="VD: Cảm nhận khổ cuối bài thơ Ánh trăng"
              class="mt-1 w-full rounded-lg border border-[#0f3d7a]/25 bg-white px-3 py-2 text-sm text-slate-800 placeholder:text-slate-400 focus:border-[#0b2e5e] focus:outline-none focus:ring-2 focus:ring-[#1f64ba]/20"
            />
          </div>

          <div>
            <label for="pod-note" class="block text-xs font-semibold text-[#0b2e5e]">
              Ghi chú / tác phẩm liên hệ (tùy chọn)
            </label>
            <textarea
              id="pod-note"
              rows="2"
              formControlName="note"
              placeholder="Tóm tắt ngắn gọn nội dung hoặc nhận xét ban đầu..."
              class="mt-1 w-full rounded-lg border border-[#0f3d7a]/25 bg-white px-3 py-2 text-xs leading-relaxed text-slate-800 placeholder:text-slate-400 focus:border-[#0b2e5e] focus:outline-none focus:ring-2 focus:ring-[#1f64ba]/20"
            ></textarea>
          </div>

          <!-- Dropzone + Live Record Controls -->
          <div
            (dragover)="onDragOver($event)"
            (dragleave)="onDragLeave($event)"
            (drop)="onDrop($event)"
            [class]="isDragging() ? 'border-[#0b2e5e] bg-[#e5f0fc]' : 'border-[#0f3d7a]/30 bg-[#f7fbff]'"
            class="rounded-xl border-2 border-dashed p-3.5 text-center transition-colors"
          >
            <input
              #audioFileInput
              type="file"
              accept=".mp3,.wav,.m4a,.ogg,.webm,audio/mpeg,audio/wav,audio/mp4,audio/ogg,audio/webm"
              (change)="onFileSelected($event)"
              class="sr-only"
              aria-label="Chọn tệp âm thanh bài thu học sinh"
            />
            <p class="text-xs text-slate-600">
              Kéo thả tệp âm thanh vào đây hoặc chọn một cách bên dưới:
            </p>
            <div class="mt-3 flex flex-wrap items-center justify-center gap-2">
              <button
                type="button"
                [disabled]="isRecording()"
                (click)="openAudioPicker()"
                class="inline-flex shrink-0 items-center gap-1.5 whitespace-nowrap rounded-lg border border-[#0b2e5e] bg-white px-3 py-2 text-xs font-semibold text-[#0b2e5e] transition-colors hover:bg-[#eef5fd] disabled:opacity-50"
              >
                <mat-icon class="!h-4 !w-4 !text-[16px]" aria-hidden="true">audio_file</mat-icon>
                <span>Chọn tệp audio</span>
              </button>

              <button
                type="button"
                (click)="toggleRecording()"
                [class]="isRecording() ? 'bg-rose-700 text-white hover:bg-rose-800' : 'bg-[#123f7d] text-white hover:bg-[#0b2e5e]'"
                class="inline-flex shrink-0 items-center gap-1.5 whitespace-nowrap rounded-lg px-3 py-2 text-xs font-semibold transition-colors"
              >
                <mat-icon class="!h-4 !w-4 !text-[16px]" aria-hidden="true">
                  {{ isRecording() ? 'stop' : 'mic' }}
                </mat-icon>
                <span>
                  {{ isRecording() ? 'Dừng ghi (' + formattedRecordTime() + ')' : 'Ghi âm trực tiếp' }}
                </span>
              </button>
            </div>

            @if (pendingFileName()) {
              <div class="mt-3 rounded-lg border border-emerald-200 bg-emerald-50 p-2.5 text-left">
                <div class="flex items-center justify-between gap-2 text-xs">
                  <span class="min-w-0 truncate font-semibold text-emerald-950">
                    {{ pendingFileName() }}
                  </span>
                  <button
                    type="button"
                    (click)="clearPendingAudio()"
                    aria-label="Bỏ chọn tệp âm thanh"
                    class="shrink-0 rounded p-0.5 text-slate-500 hover:bg-white hover:text-rose-700"
                  >
                    <mat-icon class="!h-4 !w-4 !text-[15px]" aria-hidden="true">close</mat-icon>
                  </button>
                </div>
                <p class="font-tabular mt-0.5 text-[11px] text-emerald-800">
                  {{ formatBytes(pendingSizeBytes()) }}
                  @if (pendingDurationSec() > 0) {
                    <span> · {{ formatDuration(pendingDurationSec()) }}</span>
                  }
                </p>
                @if (pendingPreviewUrl()) {
                  <audio
                    controls
                    [src]="pendingPreviewUrl()"
                    class="mt-2 h-9 w-full"
                    aria-label="Nghe thử bài thu trước khi lưu"
                  ></audio>
                }
              </div>
            }
          </div>

          @if (formMessage()) {
            <p
              [class]="formError() ? 'border-rose-200 bg-rose-50 text-rose-800' : 'border-emerald-200 bg-emerald-50 text-emerald-900'"
              role="status"
              class="rounded-lg border px-3 py-2 text-xs leading-relaxed"
            >
              {{ formMessage() }}
            </p>
          }

          <button
            type="submit"
            [disabled]="isSaving() || isRecording()"
            class="inline-flex w-full items-center justify-center gap-2 rounded-lg bg-[#0b2e5e] px-4 py-2.5 text-xs font-semibold text-white transition-colors hover:bg-[#164f98] disabled:cursor-not-allowed disabled:opacity-60"
          >
            <mat-icon class="!h-4 !w-4 !text-[18px]" aria-hidden="true">cloud_upload</mat-icon>
            <span>{{ isSaving() ? 'Đang lưu bài thu...' : 'Lưu bài thu lên danh sách Podcast' }}</span>
          </button>
        </form>

        <!-- Saved Student Recordings Playlist -->
        <div class="min-w-0 space-y-3 lg:col-span-7">
          <div class="flex flex-wrap items-center justify-between gap-2">
            <h3 class="text-sm font-bold text-[#0b2e5e]">
              Danh sách bài thu đã lưu
            </h3>
            @if (recordings().length > 1) {
              <input
                type="search"
                [value]="searchQuery()"
                (input)="onSearchInput($event)"
                placeholder="Tìm tên học sinh, lớp..."
                aria-label="Tìm bài thu theo tên học sinh hoặc lớp"
                class="w-full rounded-lg border border-[#0f3d7a]/25 bg-white px-3 py-1.5 text-xs text-slate-800 placeholder:text-slate-400 focus:border-[#0b2e5e] focus:outline-none sm:w-56"
              />
            }
          </div>

          @if (loadError()) {
            <p role="alert" class="rounded-lg border border-amber-200 bg-amber-50 px-3.5 py-2.5 text-xs text-amber-900">
              {{ loadError() }}
            </p>
          }

          @if (filteredRecordings().length === 0) {
            <div class="flex flex-col items-center justify-center rounded-xl border border-dashed border-[#0f3d7a]/25 bg-white px-5 py-10 text-center">
              <mat-icon class="!h-8 !w-8 !text-[32px] text-[#1f64ba]/65" aria-hidden="true">podcasts</mat-icon>
              <p class="mt-2 text-sm font-semibold text-[#0b2e5e]">
                {{ recordings().length === 0 ? 'Chưa có bài thu Podcast nào' : 'Không tìm thấy bài thu phù hợp' }}
              </p>
              <p class="mt-1 max-w-sm text-xs leading-relaxed text-slate-500">
                Hãy tải lên tệp thu âm từ máy tính/điện thoại hoặc bấm "Ghi âm trực tiếp" ở khung bên cạnh để bắt đầu thư viện bài thu lớp 9.
              </p>
            </div>
          } @else {
            <div class="space-y-3">
              @for (rec of filteredRecordings(); track rec.id) {
                <article class="rounded-xl border border-[#0f3d7a]/18 bg-white p-4">
                  <div class="flex flex-wrap items-start justify-between gap-2">
                    <div class="min-w-0 flex-1">
                      <p class="text-xs font-medium text-[#1f64ba]">
                        {{ rec.studentName }} · Lớp {{ rec.className }}
                        <span class="text-slate-400"> · {{ rec.sourceType === 'recorded' ? 'Ghi âm trực tiếp' : 'Tệp tải lên' }}</span>
                      </p>
                      <h4 class="mt-0.5 text-sm font-bold leading-snug text-[#0b2e5e]">
                        {{ rec.title }}
                      </h4>
                    </div>
                    <div class="flex shrink-0 items-center gap-1.5">
                      <a
                        [href]="rec.objectUrl"
                        [attr.download]="rec.fileName"
                        class="inline-flex items-center gap-1 rounded-lg border border-[#0f3d7a]/25 bg-[#f4f8fe] px-2.5 py-1 text-[11px] font-semibold text-[#0b2e5e] hover:bg-[#e5f0fc]"
                      >
                        <mat-icon class="!h-3.5 !w-3.5 !text-[14px]" aria-hidden="true">download</mat-icon>
                        <span>Tải về</span>
                      </a>
                      <button
                        type="button"
                        (click)="deleteRecording(rec.id)"
                        [attr.aria-label]="'Xóa bài thu ' + rec.title"
                        class="inline-flex items-center gap-1 rounded-lg border border-rose-200 bg-rose-50 px-2.5 py-1 text-[11px] font-semibold text-rose-800 hover:bg-rose-100"
                      >
                        <mat-icon class="!h-3.5 !w-3.5 !text-[14px]" aria-hidden="true">delete_outline</mat-icon>
                        <span>Xóa</span>
                      </button>
                    </div>
                  </div>

                  @if (rec.note) {
                    <p class="mt-1.5 text-xs leading-relaxed text-slate-600">{{ rec.note }}</p>
                  }

                  <audio
                    controls
                    [src]="rec.objectUrl"
                    class="mt-3 h-10 w-full"
                    [attr.aria-label]="'Nghe bài thu ' + rec.title"
                  ></audio>

                  <p class="font-tabular mt-1.5 text-[11px] text-slate-500">
                    Tệp: {{ rec.fileName }} · {{ formatBytes(rec.sizeBytes) }}
                    @if (rec.durationSec > 0) {
                      <span> · {{ formatDuration(rec.durationSec) }}</span>
                    }
                    <span> · {{ rec.createdAt }}</span>
                  </p>
                </article>
              }
            </div>
          }
        </div>
      </div>
    </section>
  `,
})
export class StudentPodcastPanel implements OnDestroy {
  private readonly platformId = inject(PLATFORM_ID);
  private readonly isBrowser = isPlatformBrowser(this.platformId);
  private readonly podcastStore = inject(StudentPodcastStore);
  private readonly audioInputRef = viewChild<ElementRef<HTMLInputElement>>('audioFileInput');

  protected readonly uploadForm = new FormGroup({
    studentName: new FormControl('', { nonNullable: true }),
    className: new FormControl('', { nonNullable: true }),
    title: new FormControl('', { nonNullable: true }),
    note: new FormControl('', { nonNullable: true }),
  });

  protected readonly recordings = signal<PodcastViewItem[]>([]);
  protected readonly searchQuery = signal('');
  protected readonly loadError = signal('');
  protected readonly formMessage = signal('');
  protected readonly formError = signal(false);
  protected readonly isSaving = signal(false);
  protected readonly isDragging = signal(false);

  // Pending file / recorded blob
  private pendingBlob: Blob | null = null;
  private pendingMimeType = 'audio/mpeg';
  private pendingSourceType: 'upload' | 'recorded' = 'upload';
  protected readonly pendingFileName = signal('');
  protected readonly pendingSizeBytes = signal(0);
  protected readonly pendingDurationSec = signal(0);
  protected readonly pendingPreviewUrl = signal('');

  // Live microphone recording state
  protected readonly isRecording = signal(false);
  protected readonly recordSeconds = signal(0);
  protected readonly formattedRecordTime = computed(() =>
    formatAudioDurationVi(this.recordSeconds()),
  );
  private mediaRecorder: MediaRecorder | null = null;
  private mediaStream: MediaStream | null = null;
  private recordChunks: Blob[] = [];
  private recordTimer: ReturnType<typeof setInterval> | null = null;

  protected readonly filteredRecordings = computed(() => {
    const q = this.searchQuery().trim().toLowerCase();
    const list = this.recordings();
    if (!q) return list;
    return list.filter(
      (item) =>
        item.studentName.toLowerCase().includes(q) ||
        item.className.toLowerCase().includes(q) ||
        item.title.toLowerCase().includes(q),
    );
  });

  constructor() {
    if (this.isBrowser) {
      void this.refreshList();
    }
  }

  protected formatBytes(bytes: number): string {
    return formatFileSizeVi(bytes);
  }

  protected formatDuration(sec: number): string {
    return formatAudioDurationVi(sec);
  }

  protected onSearchInput(event: Event): void {
    this.searchQuery.set((event.target as HTMLInputElement).value);
  }

  protected openAudioPicker(): void {
    this.audioInputRef()?.nativeElement.click();
  }

  protected onDragOver(event: DragEvent): void {
    event.preventDefault();
    this.isDragging.set(true);
  }

  protected onDragLeave(event: DragEvent): void {
    event.preventDefault();
    this.isDragging.set(false);
  }

  protected onDrop(event: DragEvent): void {
    event.preventDefault();
    this.isDragging.set(false);
    const file = event.dataTransfer?.files?.[0];
    if (file) {
      this.stageUploadedFile(file);
    }
  }

  protected onFileSelected(event: Event): void {
    const input = event.target as HTMLInputElement;
    const file = input.files?.[0];
    if (file) {
      this.stageUploadedFile(file);
    }
    input.value = '';
  }

  private stageUploadedFile(file: File): void {
    this.formMessage.set('');
    this.formError.set(false);

    const safeName = sanitizeDisplayFileName(file.name);
    const check = validatePodcastAudioFile(safeName, file.type, file.size);
    if (!check.ok || !check.normalizedMime) {
      this.formError.set(true);
      this.formMessage.set(check.error || 'Tệp âm thanh chưa hợp lệ.');
      return;
    }

    this.revokePendingPreview();
    this.pendingBlob = file;
    this.pendingMimeType = check.normalizedMime;
    this.pendingSourceType = 'upload';
    this.pendingFileName.set(safeName);
    this.pendingSizeBytes.set(file.size);
    this.pendingDurationSec.set(0);

    if (this.isBrowser) {
      const url = URL.createObjectURL(file);
      this.pendingPreviewUrl.set(url);
      this.probeAudioDuration(url);
    }
  }

  private probeAudioDuration(url: string): void {
    if (!this.isBrowser) return;
    const temp = new Audio();
    temp.preload = 'metadata';
    temp.onloadedmetadata = () => {
      if (Number.isFinite(temp.duration) && temp.duration > 0) {
        this.pendingDurationSec.set(Math.round(temp.duration));
      }
    };
    temp.src = url;
  }

  protected async toggleRecording(): Promise<void> {
    if (this.isRecording()) {
      this.stopRecording();
      return;
    }
    await this.startRecording();
  }

  private async startRecording(): Promise<void> {
    this.formMessage.set('');
    this.formError.set(false);

    if (!this.isBrowser || !navigator.mediaDevices?.getUserMedia || typeof MediaRecorder === 'undefined') {
      this.formError.set(true);
      this.formMessage.set(
        'Trình duyệt hiện tại chưa hỗ trợ ghi âm trực tiếp. Thầy/cô vui lòng chọn tệp âm thanh từ máy.',
      );
      return;
    }

    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      this.mediaStream = stream;
      this.recordChunks = [];
      this.recordSeconds.set(0);

      const recorder = new MediaRecorder(stream);
      this.mediaRecorder = recorder;

      recorder.ondataavailable = (ev) => {
        if (ev.data.size > 0) this.recordChunks.push(ev.data);
      };

      recorder.onstop = () => {
        const elapsed = this.recordSeconds();
        const mime = recorder.mimeType || 'audio/webm';
        const cleanMime = mime.split(';')[0].trim().toLowerCase() || 'audio/webm';
        const blob = new Blob(this.recordChunks, { type: cleanMime });
        const ext = cleanMime.includes('mp4') ? 'm4a' : cleanMime.includes('ogg') ? 'ogg' : 'webm';
        const fileName = `ghi-am-podcast-${Date.now()}.${ext}`;

        const check = validatePodcastAudioFile(fileName, cleanMime, blob.size);
        if (!check.ok) {
          this.formError.set(true);
          this.formMessage.set(check.error || 'Bản ghi âm không hợp lệ.');
        } else {
          this.revokePendingPreview();
          this.pendingBlob = blob;
          this.pendingMimeType = check.normalizedMime || cleanMime;
          this.pendingSourceType = 'recorded';
          this.pendingFileName.set(fileName);
          this.pendingSizeBytes.set(blob.size);
          this.pendingDurationSec.set(elapsed);
          this.pendingPreviewUrl.set(URL.createObjectURL(blob));
          this.formMessage.set('Đã ghi âm xong! Em có thể nghe thử rồi bấm "Lưu bài thu".');
        }

        this.cleanupStream();
      };

      recorder.start();
      this.isRecording.set(true);
      this.recordTimer = setInterval(() => {
        this.recordSeconds.update((s) => s + 1);
      }, 1000);
    } catch {
      this.formError.set(true);
      this.formMessage.set(
        'Chưa được cấp quyền micro. Vui lòng bật quyền ghi âm trên trình duyệt hoặc chọn tệp audio từ máy.',
      );
      this.cleanupStream();
    }
  }

  private stopRecording(): void {
    if (this.recordTimer) {
      clearInterval(this.recordTimer);
      this.recordTimer = null;
    }
    this.isRecording.set(false);
    if (this.mediaRecorder && this.mediaRecorder.state !== 'inactive') {
      this.mediaRecorder.stop();
    } else {
      this.cleanupStream();
    }
  }

  private cleanupStream(): void {
    if (this.recordTimer) {
      clearInterval(this.recordTimer);
      this.recordTimer = null;
    }
    this.mediaStream?.getTracks().forEach((t) => t.stop());
    this.mediaStream = null;
    this.mediaRecorder = null;
    this.isRecording.set(false);
  }

  protected clearPendingAudio(): void {
    this.revokePendingPreview();
    this.pendingBlob = null;
    this.pendingFileName.set('');
    this.pendingSizeBytes.set(0);
    this.pendingDurationSec.set(0);
    const input = this.audioInputRef()?.nativeElement;
    if (input) input.value = '';
  }

  protected async saveRecording(): Promise<void> {
    this.formMessage.set('');
    this.formError.set(false);

    const val = this.uploadForm.getRawValue();
    const studentName = val.studentName.trim();
    const className = val.className.trim();
    const title = val.title.trim();

    if (studentName.length < 2) {
      this.formError.set(true);
      this.formMessage.set('Vui lòng nhập họ tên học sinh.');
      return;
    }
    if (!className) {
      this.formError.set(true);
      this.formMessage.set('Vui lòng nhập lớp (ví dụ: 9A1).');
      return;
    }
    if (title.length < 3) {
      this.formError.set(true);
      this.formMessage.set('Vui lòng nhập tên bài thu hoặc chủ đề Podcast.');
      return;
    }
    if (!this.pendingBlob) {
      this.formError.set(true);
      this.formMessage.set('Vui lòng chọn tệp âm thanh bài thu hoặc bấm "Ghi âm trực tiếp".');
      return;
    }

    this.isSaving.set(true);
    try {
      const now = new Date();
      const dateStr = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')} ${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`;

      const record: StudentPodcastRecording = {
        id: `spod-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        studentName: studentName.slice(0, 100),
        className: className.slice(0, 30),
        title: title.slice(0, 160),
        note: val.note.trim().slice(0, 400),
        fileName: this.pendingFileName() || 'bai-thu-hoc-sinh.mp3',
        mimeType: this.pendingMimeType,
        sizeBytes: this.pendingSizeBytes(),
        durationSec: this.pendingDurationSec(),
        createdAt: dateStr,
        sourceType: this.pendingSourceType,
        blob: this.pendingBlob,
      };

      await this.podcastStore.save(record);
      await this.refreshList();

      this.uploadForm.reset({ studentName: '', className: '', title: '', note: '' });
      this.clearPendingAudio();
      this.formMessage.set(`Đã lưu bài thu "${record.title}" của ${record.studentName} vào danh sách Podcast.`);
    } catch (err) {
      this.formError.set(true);
      this.formMessage.set(
        err instanceof Error
          ? err.message
          : 'Không thể lưu bài thu lên trình duyệt lúc này.',
      );
    } finally {
      this.isSaving.set(false);
    }
  }

  protected async deleteRecording(id: string): Promise<void> {
    try {
      await this.podcastStore.remove(id);
      await this.refreshList();
    } catch (err) {
      this.loadError.set(
        err instanceof Error ? err.message : 'Chưa thể xóa bài thu lúc này.',
      );
    }
  }

  private async refreshList(): Promise<void> {
    try {
      const items = await this.podcastStore.listAll();
      this.revokeAllListUrls();
      this.recordings.set(
        items.map((item) => ({
          ...item,
          objectUrl: URL.createObjectURL(item.blob),
        })),
      );
      this.loadError.set('');
    } catch (err) {
      this.loadError.set(
        err instanceof Error ? err.message : 'Chưa tải được danh sách bài thu đã lưu.',
      );
    }
  }

  private revokePendingPreview(): void {
    const prev = this.pendingPreviewUrl();
    if (prev && this.isBrowser) {
      URL.revokeObjectURL(prev);
      this.pendingPreviewUrl.set('');
    }
  }

  private revokeAllListUrls(): void {
    if (!this.isBrowser) return;
    for (const item of this.recordings()) {
      URL.revokeObjectURL(item.objectUrl);
    }
  }

  ngOnDestroy(): void {
    this.cleanupStream();
    this.revokePendingPreview();
    this.revokeAllListUrls();
  }
}
