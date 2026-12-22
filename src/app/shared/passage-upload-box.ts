import {
  ChangeDetectionStrategy,
  Component,
  ElementRef,
  inject,
  input,
  output,
  signal,
  viewChild,
} from '@angular/core';
import { MatIconModule } from '@angular/material/icon';
import { AiTutor } from '../core/ai-tutor';
import {
  formatFileSizeVi,
  sanitizeDisplayFileName,
  validatePassageFile,
} from '../core/upload-validation';

export interface UploadedPassageResult {
  fileName: string;
  sizeLabel: string;
  title: string;
  source: string;
  passageText: string;
  note: string;
  autoGenerate: boolean;
}

@Component({
  selector: 'app-passage-upload-box',
  imports: [MatIconModule],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div
      (dragover)="onDragOver($event)"
      (dragleave)="onDragLeave($event)"
      (drop)="onDrop($event)"
      [class]="isDragging() ? 'border-[#0b2e5e] bg-[#e5f0fc]' : 'border-[#0f3d7a]/35 bg-[#f4f8fe]'"
      class="min-w-0 rounded-xl border-2 border-dashed p-4 transition-colors sm:p-5"
    >
      <div class="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div class="flex min-w-0 items-start gap-3">
          <div class="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-[#0b2e5e] text-white">
            <mat-icon
              class="!h-5 !w-5 !text-[20px]"
              [class.animate-spin]="isExtracting()"
              aria-hidden="true"
            >
              {{ isExtracting() ? 'progress_activity' : 'upload_file' }}
            </mat-icon>
          </div>
          <div class="min-w-0">
            <h3 class="text-sm font-bold text-[#0b2e5e]">
              Tải ngữ liệu riêng của thầy/cô lên
            </h3>
            <p class="mt-0.5 text-xs leading-relaxed text-slate-600">
              Kéo thả hoặc chọn tệp <strong>.txt, .md</strong> (tối đa 2 MB), <strong>.pdf</strong> hoặc ảnh chụp trang sách <strong>.jpg, .png, .webp</strong> (tối đa 5 MB). Ứng dụng tự trích xuất văn bản để tạo câu hỏi ngay.
            </p>
          </div>
        </div>

        <div class="flex shrink-0 flex-wrap items-center gap-2">
          <input
            #fileInput
            type="file"
            accept=".txt,.md,.pdf,.jpg,.jpeg,.png,.webp,text/plain,text/markdown,application/pdf,image/jpeg,image/png,image/webp"
            (change)="onFileSelected($event)"
            class="sr-only"
            [attr.aria-label]="inputLabel()"
          />
          <button
            type="button"
            [disabled]="isExtracting()"
            (click)="openPicker()"
            class="inline-flex shrink-0 items-center gap-1.5 whitespace-nowrap rounded-lg bg-[#0b2e5e] px-3.5 py-2 text-xs font-semibold text-white transition-colors hover:bg-[#164f98] disabled:cursor-not-allowed disabled:opacity-60"
          >
            <mat-icon class="!h-4 !w-4 !text-[16px]" aria-hidden="true">folder_open</mat-icon>
            <span>{{ isExtracting() ? 'Đang đọc tệp...' : 'Chọn tệp ngữ liệu' }}</span>
          </button>
        </div>
      </div>

      <div class="mt-3 flex flex-wrap items-center justify-between gap-2 border-t border-[#0f3d7a]/12 pt-3">
        <label class="inline-flex cursor-pointer items-center gap-2 text-xs font-medium text-[#0b2e5e]">
          <input
            type="checkbox"
            [checked]="autoGenerate()"
            (change)="toggleAutoGenerate($event)"
            class="h-4 w-4 cursor-pointer accent-[#0b2e5e]"
          />
          <span>{{ autoGenerateLabel() }}</span>
        </label>

        @if (lastFileName()) {
          <div class="flex items-center gap-2 text-xs text-emerald-800">
            <mat-icon class="!h-4 !w-4 shrink-0 !text-[16px] text-emerald-700" aria-hidden="true">check_circle</mat-icon>
            <span class="max-w-[200px] truncate font-semibold sm:max-w-[260px]">
              {{ lastFileName() }}
            </span>
            <span class="font-tabular text-slate-500">({{ lastFileSize() }})</span>
            <button
              type="button"
              (click)="clearStatus()"
              aria-label="Xóa thông báo tệp đã tải"
              class="rounded p-0.5 text-slate-400 hover:bg-white hover:text-rose-700"
            >
              <mat-icon class="!h-4 !w-4 !text-[15px]" aria-hidden="true">close</mat-icon>
            </button>
          </div>
        }
      </div>

      @if (statusMessage()) {
        <p
          [class]="statusError() ? 'border-rose-200 bg-rose-50 text-rose-800' : 'border-emerald-200 bg-emerald-50 text-emerald-900'"
          role="status"
          class="mt-3 rounded-lg border px-3 py-2 text-xs leading-relaxed"
        >
          {{ statusMessage() }}
        </p>
      }
    </div>
  `,
})
export class PassageUploadBox {
  private readonly aiTutor = inject(AiTutor);
  private readonly fileInputRef = viewChild<ElementRef<HTMLInputElement>>('fileInput');

  readonly inputLabel = input('Chọn tệp ngữ liệu văn học');
  readonly autoGenerateLabel = input('Tự động tạo câu hỏi ngay sau khi đọc tệp');
  readonly passageLoaded = output<UploadedPassageResult>();

  protected readonly isDragging = signal(false);
  protected readonly isExtracting = signal(false);
  protected readonly autoGenerate = signal(true);
  protected readonly lastFileName = signal('');
  protected readonly lastFileSize = signal('');
  protected readonly statusMessage = signal('');
  protected readonly statusError = signal(false);

  protected openPicker(): void {
    this.fileInputRef()?.nativeElement.click();
  }

  protected toggleAutoGenerate(event: Event): void {
    const target = event.target as HTMLInputElement;
    this.autoGenerate.set(target.checked);
  }

  protected clearStatus(): void {
    this.lastFileName.set('');
    this.lastFileSize.set('');
    this.statusMessage.set('');
    this.statusError.set(false);
    const input = this.fileInputRef()?.nativeElement;
    if (input) input.value = '';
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
      void this.processFile(file);
    }
  }

  protected onFileSelected(event: Event): void {
    const input = event.target as HTMLInputElement;
    const file = input.files?.[0];
    if (file) {
      void this.processFile(file);
    }
    input.value = '';
  }

  private async processFile(file: File): Promise<void> {
    this.statusMessage.set('');
    this.statusError.set(false);

    const safeName = sanitizeDisplayFileName(file.name);
    const check = validatePassageFile(safeName, file.type, file.size);
    if (!check.ok || !check.kind || !check.normalizedMime) {
      this.statusError.set(true);
      this.statusMessage.set(check.error || 'Tệp không hợp lệ.');
      return;
    }

    const sizeLabel = formatFileSizeVi(file.size);
    this.isExtracting.set(true);

    try {
      if (check.kind === 'text') {
        const text = (await file.text()).trim();
        if (text.length < 40) {
          throw new Error(
            'Tệp văn bản quá ngắn (cần tối thiểu 40 kí tự / 2–3 câu văn hoặc 1 khổ thơ).',
          );
        }
        const guessedTitle = safeName.replace(/\.(txt|md)$/i, '').replace(/[_-]+/g, ' ').trim();
        this.lastFileName.set(safeName);
        this.lastFileSize.set(sizeLabel);
        this.statusMessage.set(
          this.autoGenerate()
            ? `Đã nạp xong "${safeName}" (${text.length} kí tự). Đang tự động tạo câu hỏi...`
            : `Đã nạp xong "${safeName}" (${text.length} kí tự) vào khung ngữ liệu bên dưới.`,
        );
        this.passageLoaded.emit({
          fileName: safeName,
          sizeLabel,
          title: guessedTitle,
          source: `Tệp tải lên: ${safeName}`,
          passageText: text.slice(0, 8000),
          note: '',
          autoGenerate: this.autoGenerate(),
        });
        return;
      }

      // PDF or Image -> read base64 & call server multimodal extraction
      const base64Data = await this.readFileAsBase64(file);
      const extracted = await this.aiTutor.extractPassage({
        fileName: safeName,
        mimeType: check.normalizedMime,
        base64Data,
      });

      this.lastFileName.set(safeName);
      this.lastFileSize.set(sizeLabel);
      const extraNote = extracted.note ? ` Lưu ý: ${extracted.note}` : '';
      this.statusMessage.set(
        this.autoGenerate()
          ? `Đã trích xuất văn bản từ "${safeName}". Đang tự động tạo câu hỏi...${extraNote}`
          : `Đã trích xuất văn bản từ "${safeName}" vào khung ngữ liệu bên dưới để thầy/cô kiểm tra.${extraNote}`,
      );

      this.passageLoaded.emit({
        fileName: safeName,
        sizeLabel,
        title: extracted.title,
        source: extracted.source || `Tệp tải lên: ${safeName}`,
        passageText: extracted.passageText,
        note: extracted.note,
        autoGenerate: this.autoGenerate(),
      });
    } catch (err) {
      this.statusError.set(true);
      this.statusMessage.set(
        err instanceof Error
          ? err.message
          : 'Chưa đọc được nội dung từ tệp này. Vui lòng thử lại.',
      );
    } finally {
      this.isExtracting.set(false);
    }
  }

  private readFileAsBase64(file: File): Promise<string> {
    return new Promise<string>((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => {
        const result = String(reader.result ?? '');
        const commaIdx = result.indexOf(',');
        resolve(commaIdx >= 0 ? result.slice(commaIdx + 1) : result);
      };
      reader.onerror = () => reject(new Error('Không thể đọc dữ liệu tệp trên trình duyệt.'));
      reader.readAsDataURL(file);
    });
  }
}
