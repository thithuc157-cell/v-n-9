import {
  ChangeDetectionStrategy,
  Component,
  OnInit,
  computed,
  inject,
  signal,
} from '@angular/core';
import {
  FormControl,
  FormGroup,
  ReactiveFormsModule,
} from '@angular/forms';
import { MatIconModule } from '@angular/material/icon';
import { ActivatedRoute } from '@angular/router';
import { AiTutor, type AiOutlineResponse } from '../core/ai-tutor';
import { ESSAY_TEMPLATES } from '../core/curriculum-data';
import type { EssayTemplate, EvaluationFeedback } from '../core/models';
import { ProgressStore } from '../core/progress-store';
import { FeedbackPanel } from '../shared/feedback-panel';
import {
  VoiceInputButton,
  joinSpokenText,
} from '../shared/voice-input-button';

@Component({
  selector: 'app-writing',
  imports: [ReactiveFormsModule, MatIconModule, FeedbackPanel, VoiceInputButton],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="space-y-6">
      <!-- Header & Essay Type Selector -->
      <section class="frame-panel rounded-xl p-5 sm:p-6">
        <div class="flex flex-col gap-2 sm:flex-row sm:items-baseline sm:justify-between">
          <div>
            <p class="text-xs font-medium text-[#1f64ba]">
              Luyện viết · 40% tổng điểm (4.0đ) · Sơ đồ tư duy Mở bài · Thân bài · Kết bài
            </p>
            <h1 class="mt-1 text-2xl font-bold text-[#0b2e5e] sm:text-3xl">
              Sơ đồ tư duy &amp; thực hành viết bài
            </h1>
          </div>
          <span class="text-xs font-medium text-slate-600">
            Dung lượng gợi ý: <strong class="text-[#0b2e5e]">{{ selectedTemplate().targetWords }}</strong>
          </span>
        </div>

        <div class="mt-4 flex flex-wrap gap-2" role="tablist" aria-label="Chọn kiểu bài viết">
          @for (tpl of templates; track tpl.id) {
            <button
              type="button"
              role="tab"
              [attr.aria-selected]="selectedTemplate().id === tpl.id"
              (click)="selectTemplate(tpl)"
              [class]="selectedTemplate().id === tpl.id ? 'bg-[#0b2e5e] text-white border-[#0b2e5e]' : 'bg-white text-[#0b2e5e] border-[#0f3d7a]/25 hover:bg-[#eef5fd]'"
              class="shrink-0 whitespace-nowrap rounded-lg border px-4 py-2 text-xs font-semibold transition-colors"
            >
              {{ tpl.shortTitle }}
            </button>
          }
        </div>
      </section>

      <!-- Prompt, Genre Traits & Custom AI Outline -->
      <section class="grid items-stretch gap-5 lg:grid-cols-12">
        <div class="frame-panel-strong flex flex-col justify-between rounded-xl p-5 sm:p-6 lg:col-span-7">
          <div>
            <p class="text-xs font-medium text-[#1f64ba]">
              {{ selectedTemplate().category }} · {{ selectedTemplate().sampleSource }}
            </p>
            <h2 class="mt-1 text-xl font-bold text-[#0b2e5e]">
              {{ selectedTemplate().title }}
            </h2>
            <div class="mt-3 rounded-lg border border-[#0f3d7a]/15 bg-[#f4f8fe] p-4">
              <p class="text-xs font-semibold text-[#0b2e5e]">Đề bài minh họa</p>
              <p class="mt-1 text-sm leading-relaxed text-slate-800">
                {{ activePrompt() }}
              </p>
            </div>
          </div>

          <!-- Optional Custom Topic Input -->
          <div class="mt-4">
            <form [formGroup]="topicForm" (ngSubmit)="generateCustomOutline()" class="flex flex-col gap-2 sm:flex-row">
              <label for="custom-topic" class="sr-only">Nhập đề bài riêng để gợi ý dàn ý</label>
              <input
                id="custom-topic"
                type="text"
                formControlName="customTopic"
                placeholder="Hoặc nhập đề bài riêng của em để gợi ý dàn ý nhanh..."
                class="flex-1 rounded-lg border border-[#0f3d7a]/25 bg-white px-3.5 py-2.5 text-sm text-slate-800 placeholder:text-slate-400 focus:border-[#0b2e5e] focus:outline-none focus:ring-2 focus:ring-[#1f64ba]/20"
              />
              <button
                type="submit"
                [disabled]="isGeneratingOutline()"
                class="inline-flex shrink-0 items-center justify-center gap-1.5 whitespace-nowrap rounded-lg border border-[#0b2e5e] bg-[#eef5fd] px-4 py-2.5 text-xs font-semibold text-[#0b2e5e] transition-colors hover:bg-[#dbeafe] disabled:opacity-60"
              >
                <mat-icon
                  class="!h-4 !w-4 !text-[18px]"
                  [class.animate-spin]="isGeneratingOutline()"
                  aria-hidden="true"
                >
                  {{ isGeneratingOutline() ? 'progress_activity' : 'account_tree' }}
                </mat-icon>
                <span>{{ isGeneratingOutline() ? 'Đang gợi ý...' : 'Gợi ý dàn ý mới' }}</span>
              </button>
            </form>
            <p class="mt-2.5 text-xs text-slate-500">
              Quy trình 3 bước: Chọn kiểu bài → Ghi ý vào Sơ đồ tư duy bên dưới → Viết bài và nhận góp ý sửa lỗi.
            </p>
          </div>

          @if (outlineError()) {
            <p role="alert" class="mt-2 text-xs text-rose-700">{{ outlineError() }}</p>
          }

          @if (customOutline(); as outline) {
            <div class="mt-4 rounded-lg border border-sky-200 bg-sky-50 p-4 text-xs leading-relaxed text-slate-800">
              <p class="font-bold text-[#0b2e5e]">Gợi ý dàn ý cho đề bài riêng:</p>
              <p class="mt-1.5"><strong>Mở bài:</strong> {{ outline.moBai }}</p>
              <p class="mt-1.5 font-semibold">Thân bài:</p>
              <ul class="mt-0.5 space-y-1 pl-4">
                @for (point of outline.thanBai; track point) {
                  <li>• {{ point }}</li>
                }
              </ul>
              <p class="mt-1.5"><strong>Kết bài:</strong> {{ outline.ketBai }}</p>
              <p class="mt-1.5 text-[#1f64ba]"><strong>Mẹo viết hay:</strong> {{ outline.tip }}</p>
            </div>
          }
        </div>

        <div class="frame-panel rounded-xl p-5 sm:p-6 lg:col-span-5">
          <h3 class="text-sm font-bold text-[#0b2e5e]">Đặc trưng kiểu bài cần đảm bảo</h3>
          <ul class="mt-3 space-y-2 text-xs leading-relaxed text-slate-700">
            @for (trait of selectedTemplate().genreCharacteristics; track trait) {
              <li>• {{ trait }}</li>
            }
          </ul>

          <div class="mt-4 border-t border-[#0f3d7a]/12 pt-4">
            <h3 class="text-sm font-bold text-amber-800">Lỗi thường gặp cần tránh</h3>
            <ul class="mt-2 space-y-1.5 text-xs leading-relaxed text-slate-700">
              @for (mistake of selectedTemplate().commonMistakes; track mistake) {
                <li>— {{ mistake }}</li>
              }
            </ul>
          </div>
        </div>
      </section>

      <!-- Visual Mind Map Builder (Mở bài · Thân bài · Kết bài) -->
      <section class="frame-panel rounded-xl p-5 sm:p-6" aria-label="Sơ đồ tư duy viết bài">
        <div class="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 class="text-lg font-bold text-[#0b2e5e]">
              Sơ đồ tư duy tương tác (Mở bài · Thân bài · Kết bài)
            </h2>
            <p class="text-xs text-slate-600">
              Ghi nhanh ý tưởng vào từng nhánh bên dưới rồi bấm chuyển sang khung viết bài.
            </p>
          </div>
          <div class="flex flex-wrap items-center gap-2">
            <button
              type="button"
              (click)="toggleModelEssay()"
              class="inline-flex shrink-0 items-center gap-1.5 whitespace-nowrap rounded-lg border border-[#0f3d7a]/25 bg-white px-3.5 py-2 text-xs font-semibold text-[#0b2e5e] hover:bg-[#eef5fd]"
            >
              <mat-icon class="!h-4 !w-4 !text-[16px]" aria-hidden="true">menu_book</mat-icon>
              <span>{{ showModelEssay() ? 'Ẩn bài mẫu đầy đủ' : 'Xem ví dụ minh họa đầy đủ' }}</span>
            </button>
            <button
              type="button"
              (click)="copyOutlineToEditor()"
              class="inline-flex shrink-0 items-center gap-1.5 whitespace-nowrap rounded-lg bg-[#0b2e5e] px-3.5 py-2 text-xs font-semibold text-white hover:bg-[#164f98]"
            >
              <mat-icon class="!h-4 !w-4 !text-[16px]" aria-hidden="true">south</mat-icon>
              <span>Đưa dàn ý xuống khung viết</span>
            </button>
          </div>
        </div>

        <!-- Central Hub Diagram Connector (Clean SVG) -->
        <div class="mt-5 flex flex-col items-center">
          <div class="rounded-xl border-2 border-[#0b2e5e] bg-[#0b2e5e] px-5 py-2.5 text-center text-sm font-bold text-white shadow-sm">
            Trọng tâm bài viết: {{ selectedTemplate().shortTitle }}
          </div>
          <svg
            viewBox="0 0 900 44"
            class="hidden h-10 w-full max-w-4xl lg:block"
            aria-hidden="true"
          >
            <path d="M450 0 L450 18 M150 18 L750 18 M150 18 L150 44 M450 18 L450 44 M750 18 L750 44" stroke="#0f3d7a" stroke-width="2" fill="none" />
          </svg>
        </div>

        <!-- 3 Mind Map Branches -->
        <form [formGroup]="mindMapForm" class="mt-3 grid gap-4 lg:mt-0 lg:grid-cols-3">
          @for (branch of selectedTemplate().branches; track branch.id; let idx = $index) {
            <div class="flex flex-col rounded-xl border-2 border-[#0f3d7a]/25 bg-[#f7fbff] p-4">
              <div class="border-b border-[#0f3d7a]/15 pb-2.5">
                <p class="text-xs font-medium text-[#1f64ba]">Nhánh 0{{ idx + 1 }}</p>
                <h3 class="text-base font-bold text-[#0b2e5e]">{{ branch.title }}</h3>
                <p class="text-xs text-slate-600">{{ branch.subtitle }}</p>
              </div>

              <div class="mt-3 space-y-2.5">
                @for (node of branch.subNodes; track node.id) {
                  <div class="rounded-lg border border-[#0f3d7a]/12 bg-white p-3">
                    <p class="text-xs font-semibold text-[#0b2e5e]">{{ node.label }}</p>
                    <p class="mt-0.5 text-xs text-slate-600">{{ node.tip }}</p>
                    <p class="font-literary mt-1.5 text-xs italic text-[#1f64ba]">
                      "{{ node.exampleLine }}"
                    </p>
                  </div>
                }
              </div>

              <div class="mt-3 flex flex-wrap items-center justify-between gap-2">
                <label [for]="'note-' + branch.id" class="block text-xs font-semibold text-[#0b2e5e]">
                  Ý tưởng của em cho {{ branch.title }}:
                </label>
                <app-voice-input-button
                  label="Đọc ý"
                  [ariaLabel]="'Ghi âm ý tưởng cho ' + branch.title"
                  (transcriptReady)="appendBranchNote(branch.id, $event)"
                />
              </div>
              <textarea
                [id]="'note-' + branch.id"
                [formControlName]="branch.id"
                rows="3"
                placeholder="Ghi ngắn gạch đầu dòng ý chính..."
                class="mt-1.5 w-full rounded-lg border border-[#0f3d7a]/25 bg-white px-3 py-2 text-xs leading-relaxed text-slate-800 placeholder:text-slate-400 focus:border-[#0b2e5e] focus:outline-none focus:ring-2 focus:ring-[#1f64ba]/20"
              ></textarea>
            </div>
          }
        </form>

        <!-- Full Annotated Model Essay -->
        @if (showModelEssay()) {
          <div class="mt-6 rounded-xl border border-emerald-200 bg-emerald-50/70 p-5 sm:p-6">
            <h3 class="text-base font-bold text-emerald-950">
              Ví dụ minh họa đầy đủ (Mở bài · Thân bài · Kết bài)
            </h3>
            <div class="font-literary mt-4 space-y-4 text-[15px] leading-7 text-slate-800">
              <div>
                <p class="font-sans text-xs font-bold text-emerald-800">01. Mở bài</p>
                <p class="mt-1">{{ selectedTemplate().modelParagraphs.moBai }}</p>
              </div>
              <div>
                <p class="font-sans text-xs font-bold text-emerald-800">02. Thân bài</p>
                <p class="mt-1">{{ selectedTemplate().modelParagraphs.thanBai }}</p>
              </div>
              <div>
                <p class="font-sans text-xs font-bold text-emerald-800">03. Kết bài</p>
                <p class="mt-1">{{ selectedTemplate().modelParagraphs.ketBai }}</p>
              </div>
            </div>
          </div>
        }
      </section>

      <!-- Writing Editor -->
      <section class="frame-panel-strong rounded-xl p-5 sm:p-6">
        <div class="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 class="text-lg font-bold text-[#0b2e5e]">Khung viết bài hoàn chỉnh (4.0đ)</h2>
            <p class="text-xs text-slate-600">
              Em có thể viết 1 đoạn (Thân bài/Mở bài) hoặc cả bài văn hoàn chỉnh để nhận nhận xét và gợi ý sửa diễn đạt.
            </p>
          </div>
          <span class="font-tabular text-xs font-semibold text-[#0b2e5e]">
            {{ wordCount() }} chữ · Lần nộp {{ attemptNumber() }}
          </span>
        </div>

        <form [formGroup]="essayForm" (ngSubmit)="submitEssay()" class="mt-4">
          <div class="mb-2.5 flex flex-wrap items-center justify-between gap-2">
            <label for="essay-editor" class="text-xs font-semibold text-[#0b2e5e]">
              Em có thể gõ hoặc bấm nút bên phải để đọc bài viết:
            </label>
            <app-voice-input-button
              label="Ghi âm đọc bài"
              ariaLabel="Ghi âm đọc nội dung bài viết"
              (transcriptReady)="appendEssayText($event)"
            />
          </div>
          <textarea
            id="essay-editor"
            formControlName="content"
            rows="10"
            placeholder="Bắt đầu viết Mở bài, Thân bài, Kết bài của em tại đây..."
            class="font-literary w-full rounded-xl border border-[#0f3d7a]/30 bg-[#fbfdff] px-4 py-3.5 text-[15px] leading-7 text-slate-800 placeholder:font-sans placeholder:text-slate-400 focus:border-[#0b2e5e] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#1f64ba]/20"
          ></textarea>

          @if (draftNotice()) {
            <p class="mt-2 text-xs font-medium text-emerald-700">{{ draftNotice() }}</p>
          }

          @if (errorMessage()) {
            <div
              role="alert"
              class="mt-3 flex items-start gap-2 rounded-lg border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-800"
            >
              <mat-icon class="!h-5 !w-5 !shrink-0 !text-[20px] text-rose-700" aria-hidden="true">error</mat-icon>
              <span>{{ errorMessage() }}</span>
            </div>
          }

          <div class="mt-4 flex flex-wrap items-center justify-between gap-3">
            <button
              type="button"
              (click)="clearEssay()"
              class="inline-flex shrink-0 items-center gap-1.5 whitespace-nowrap rounded-lg border border-[#0f3d7a]/25 bg-white px-4 py-2.5 text-sm font-medium text-slate-700 hover:bg-slate-50"
            >
              <mat-icon class="!h-4 !w-4 !text-[18px]" aria-hidden="true">delete_outline</mat-icon>
              <span>Xóa viết lại</span>
            </button>

            <button
              type="submit"
              [disabled]="isSubmitting()"
              class="inline-flex shrink-0 items-center gap-2 whitespace-nowrap rounded-lg bg-[#0b2e5e] px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#164f98] disabled:cursor-not-allowed disabled:opacity-60"
            >
              <mat-icon
                class="!h-5 !w-5 !text-[20px]"
                [class.animate-spin]="isSubmitting()"
                aria-hidden="true"
              >
                {{ isSubmitting() ? 'progress_activity' : 'fact_check' }}
              </mat-icon>
              <span>
                @if (isSubmitting()) {
                  Đang chấm chữa bài viết...
                } @else if (attemptNumber() > 1) {
                  Điều chỉnh &amp; gửi lại (Lần {{ attemptNumber() }})
                } @else {
                  Chấm chữa bài viết
                }
              </span>
            </button>
          </div>
        </form>
      </section>

      @if (feedback(); as fb) {
        <div id="writing-feedback">
          <app-feedback-panel
            [feedback]="fb"
            [attempt]="lastGradedAttempt()"
            [xpEarned]="lastXpEarned()"
            [improvedBy]="lastImprovedBy()"
            (requestRevision)="prepareRevision()"
          />
        </div>
      }
    </div>
  `,
})
export class Writing implements OnInit {
  private readonly route = inject(ActivatedRoute);
  private readonly aiTutor = inject(AiTutor);
  private readonly progress = inject(ProgressStore);

  protected readonly templates = ESSAY_TEMPLATES;
  protected readonly selectedTemplate = signal<EssayTemplate>(ESSAY_TEMPLATES[0]);
  protected readonly showModelEssay = signal(false);
  protected readonly isSubmitting = signal(false);
  protected readonly isGeneratingOutline = signal(false);
  protected readonly errorMessage = signal('');
  protected readonly outlineError = signal('');
  protected readonly draftNotice = signal('');
  protected readonly customOutline = signal<AiOutlineResponse | null>(null);
  protected readonly activePromptText = signal('');

  protected readonly feedback = signal<EvaluationFeedback | null>(null);
  protected readonly attemptNumber = signal(1);
  protected readonly lastGradedAttempt = signal(1);
  protected readonly lastXpEarned = signal(0);
  protected readonly lastImprovedBy = signal<number | undefined>(undefined);

  protected readonly topicForm = new FormGroup({
    customTopic: new FormControl('', { nonNullable: true }),
  });

  protected readonly mindMapForm = new FormGroup({
    mo_bai: new FormControl('', { nonNullable: true }),
    than_bai: new FormControl('', { nonNullable: true }),
    ket_bai: new FormControl('', { nonNullable: true }),
  });

  protected readonly essayForm = new FormGroup({
    content: new FormControl('', { nonNullable: true }),
  });

  protected readonly essayContentSignal = signal('');

  protected readonly activePrompt = computed(
    () => this.activePromptText() || this.selectedTemplate().samplePrompt,
  );

  protected readonly wordCount = computed(() => {
    const text = this.essayContentSignal().trim();
    if (!text) return 0;
    return text.split(/\s+/).filter(Boolean).length;
  });

  constructor() {
    this.essayForm.controls.content.valueChanges.subscribe((value) => {
      this.essayContentSignal.set(value);
    });
  }

  ngOnInit(): void {
    const queryId = this.route.snapshot.queryParamMap.get('id');
    const found = this.templates.find((t) => t.id === queryId);
    this.selectTemplate(found ?? this.templates[0]);
  }

  protected selectTemplate(tpl: EssayTemplate): void {
    this.selectedTemplate.set(tpl);
    this.showModelEssay.set(false);
    this.mindMapForm.reset();
    this.essayForm.reset();
    this.essayContentSignal.set('');
    this.topicForm.reset();
    this.activePromptText.set('');
    this.customOutline.set(null);
    this.outlineError.set('');
    this.errorMessage.set('');
    this.draftNotice.set('');
    this.feedback.set(null);
    this.attemptNumber.set(1);
    this.lastXpEarned.set(0);
    this.lastImprovedBy.set(undefined);
  }

  protected toggleModelEssay(): void {
    this.showModelEssay.update((v) => !v);
  }

  protected copyOutlineToEditor(): void {
    const notes = this.mindMapForm.getRawValue();
    const parts: string[] = [];
    if (notes.mo_bai.trim()) parts.push(notes.mo_bai.trim());
    if (notes.than_bai.trim()) parts.push(notes.than_bai.trim());
    if (notes.ket_bai.trim()) parts.push(notes.ket_bai.trim());

    if (parts.length === 0) {
      this.draftNotice.set(
        'Em hãy ghi ít nhất vài ý vào nhánh Mở bài, Thân bài hoặc Kết bài trước nhé.',
      );
      return;
    }

    const joined = parts.join('\n\n');
    const existing = this.essayForm.controls.content.value.trim();
    const nextVal = existing ? `${existing}\n\n${joined}` : joined;
    this.essayForm.controls.content.setValue(nextVal);
    this.essayContentSignal.set(nextVal);
    this.draftNotice.set('Đã chuyển ghi chú từ Sơ đồ tư duy xuống khung viết bài!');
    document
      .getElementById('essay-editor')
      ?.scrollIntoView({ behavior: 'smooth', block: 'center' });
  }

  protected async generateCustomOutline(): Promise<void> {
    this.outlineError.set('');
    const custom = this.topicForm.controls.customTopic.value.trim();
    if (!custom) {
      this.outlineError.set('Em hãy nhập đề bài cần lập dàn ý nhé.');
      return;
    }
    this.isGeneratingOutline.set(true);
    try {
      const outline = await this.aiTutor.suggestOutline(
        this.selectedTemplate().title,
        custom,
      );
      this.customOutline.set(outline);
      this.activePromptText.set(custom);
      this.mindMapForm.patchValue({
        mo_bai: outline.moBai,
        than_bai: outline.thanBai.map((p) => `- ${p}`).join('\n'),
        ket_bai: outline.ketBai,
      });
    } catch (err) {
      this.outlineError.set(
        err instanceof Error ? err.message : 'Chưa thể gợi ý dàn ý lúc này.',
      );
    } finally {
      this.isGeneratingOutline.set(false);
    }
  }

  protected clearEssay(): void {
    this.essayForm.reset();
    this.essayContentSignal.set('');
    this.errorMessage.set('');
    this.draftNotice.set('');
  }

  protected appendBranchNote(branchId: string, spoken: string): void {
    const ctrl = this.mindMapForm.get(branchId);
    if (!ctrl) return;
    ctrl.setValue(joinSpokenText(String(ctrl.value ?? ''), spoken));
  }

  protected appendEssayText(spoken: string): void {
    const next = joinSpokenText(this.essayForm.controls.content.value, spoken);
    this.essayForm.controls.content.setValue(next);
    this.essayContentSignal.set(next);
  }

  protected prepareRevision(): void {
    this.attemptNumber.update((n) => n + 1);
    const editor = document.getElementById('essay-editor');
    editor?.focus();
    editor?.scrollIntoView({ behavior: 'smooth', block: 'center' });
  }

  protected async submitEssay(): Promise<void> {
    this.errorMessage.set('');
    const text = this.essayForm.controls.content.value.trim();
    if (text.length < 30) {
      this.errorMessage.set(
        'Bài viết còn quá ngắn. Em hãy viết ít nhất 2–3 câu hoàn chỉnh rồi gửi chấm nhé.',
      );
      return;
    }

    const tpl = this.selectedTemplate();
    const currentAttempt = this.attemptNumber();
    this.isSubmitting.set(true);
    try {
      const result = await this.aiTutor.evaluate({
        mode: 'writing',
        essayType: tpl.title,
        essayPrompt: this.activePrompt(),
        essayText: text,
        attempt: currentAttempt,
      });
      this.feedback.set(result);
      this.lastGradedAttempt.set(currentAttempt);
      const saved = this.progress.recordEvaluationSubmission(
        tpl.id,
        tpl.shortTitle,
        currentAttempt,
        result,
      );
      this.lastXpEarned.set(saved.xpEarned);
      this.lastImprovedBy.set(saved.improvedBy);

      setTimeout(() => {
        document
          .getElementById('writing-feedback')
          ?.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }, 60);
    } catch (err) {
      this.errorMessage.set(
        err instanceof Error
          ? err.message
          : 'Không thể kết nối máy chấm lúc này. Em vui lòng thử lại.',
      );
    } finally {
      this.isSubmitting.set(false);
    }
  }
}
