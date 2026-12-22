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
import { AiTutor } from '../core/ai-tutor';
import { READING_PASSAGES } from '../core/curriculum-data';
import type { EvaluationFeedback, ReadingPassage } from '../core/models';
import { ProgressStore } from '../core/progress-store';
import { FeedbackPanel } from '../shared/feedback-panel';
import {
  VoiceInputButton,
  joinSpokenText,
} from '../shared/voice-input-button';

@Component({
  selector: 'app-reading',
  imports: [ReactiveFormsModule, MatIconModule, FeedbackPanel, VoiceInputButton],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="space-y-6">
      <!-- Header & Passage Selector -->
      <section class="frame-panel rounded-xl p-5 sm:p-6">
        <div class="flex flex-col gap-2 sm:flex-row sm:items-baseline sm:justify-between">
          <div>
            <p class="text-xs font-medium text-[#1f64ba]">
              Đọc hiểu ngữ liệu ngoài SGK · Nhận biết 20% (2.0đ) · Hiểu 30% (3.0đ) · Vận dụng 10% (1.0đ)
            </p>
            <h1 class="mt-1 text-2xl font-bold text-[#0b2e5e] sm:text-3xl">
              Thực hành Đọc hiểu &amp; sửa lỗi diễn đạt
            </h1>
          </div>
          <span class="text-xs font-medium text-slate-600">
            Tổng điểm: <strong class="font-tabular text-[#0b2e5e]">6.0đ</strong> · Lần nộp hiện tại: <strong class="font-tabular text-[#0b2e5e]">{{ attemptNumber() }}</strong>
          </span>
        </div>

        <div class="mt-4 flex flex-wrap gap-2" role="tablist" aria-label="Chọn ngữ liệu đọc hiểu">
          @for (item of passages; track item.id) {
            <button
              type="button"
              role="tab"
              [attr.aria-selected]="selectedPassage().id === item.id"
              (click)="selectPassage(item)"
              [class]="selectedPassage().id === item.id ? 'bg-[#0b2e5e] text-white border-[#0b2e5e]' : 'bg-white text-[#0b2e5e] border-[#0f3d7a]/25 hover:bg-[#eef5fd]'"
              class="shrink-0 whitespace-nowrap rounded-lg border px-3.5 py-2 text-xs font-semibold transition-colors"
            >
              {{ item.title }}
            </button>
          }
        </div>
      </section>

      <!-- Two-Column Workbench -->
      <div class="grid items-start gap-6 lg:grid-cols-12">
        <!-- Left: Passage & Source Citation -->
        <article class="frame-panel-strong overflow-hidden rounded-xl lg:col-span-5">
          @if (selectedPassage().coverImage) {
            <div class="h-44 w-full overflow-hidden bg-[#0b2e5e]">
              <img
                [src]="selectedPassage().coverImage"
                [alt]="'Minh họa tác phẩm ' + selectedPassage().title"
                referrerpolicy="no-referrer"
                [class.scale-[1.12]]="selectedPassage().id === 'anh-trang'"
                class="h-full w-full object-cover"
              />
            </div>
          }

          <div class="p-5 sm:p-6">
            <p class="text-xs font-medium text-[#1f64ba]">
              {{ selectedPassage().genreLabel }} · {{ selectedPassage().author }}
            </p>
            <h2 class="mt-1 text-xl font-bold text-[#0b2e5e]">
              {{ selectedPassage().title }}
            </h2>
            <p class="mt-1 text-xs text-slate-500">
              {{ selectedPassage().themeTitle }}
            </p>

            <!-- Literary Passage Excerpt -->
            <div class="mt-4 rounded-lg border border-[#0f3d7a]/15 bg-[#f7fbff] p-4 sm:p-5">
              @for (line of selectedPassage().excerptLines; track $index) {
                @if (line === '') {
                  <div class="h-3"></div>
                } @else {
                  <p
                    [class]="selectedPassage().textType === 'tho' ? 'font-literary text-[15px] leading-7 text-slate-800 italic' : 'font-literary text-[15px] leading-7 text-slate-800 mb-3 last:mb-0'"
                  >
                    {{ line }}
                  </p>
                }
              }
            </div>

            <!-- Exact Source Citation -->
            <div class="mt-4 border-t border-[#0f3d7a]/12 pt-3.5 text-xs leading-relaxed text-slate-600">
              <p>
                <strong class="text-[#0b2e5e]">Nguồn trích dẫn:</strong>
                {{ selectedPassage().sourceCitation }}
              </p>
              <p class="mt-1 text-[#1f64ba]">{{ selectedPassage().noteOutsideBook }}</p>
            </div>

            <!-- Genre Characteristics -->
            <div class="mt-4 rounded-lg border border-[#0f3d7a]/15 bg-white p-4">
              <h3 class="text-xs font-bold text-[#0b2e5e]">
                Đặc trưng thể loại cần ghi nhớ
              </h3>
              <ul class="mt-2 space-y-1.5 text-xs leading-relaxed text-slate-700">
                @for (trait of selectedPassage().genreTraits; track trait) {
                  <li>• {{ trait }}</li>
                }
              </ul>
            </div>
          </div>
        </article>

        <!-- Right: Answer Form -->
        <section class="frame-panel rounded-xl p-5 sm:p-6 lg:col-span-7">
          <div class="flex flex-wrap items-center justify-between gap-2 border-b border-[#0f3d7a]/12 pb-3">
            <div>
              <h2 class="text-lg font-bold text-[#0b2e5e]">Câu hỏi Đọc hiểu (6.0đ)</h2>
              <p class="text-xs text-slate-600">
                Viết đầy đủ câu trả lời bằng tiếng Việt mạch lạc, sau đó gửi để nhận góp ý sửa lỗi.
              </p>
            </div>
            <button
              type="button"
              (click)="toggleAllSamples()"
              class="inline-flex shrink-0 items-center gap-1 whitespace-nowrap rounded-lg border border-[#0f3d7a]/25 bg-white px-3 py-1.5 text-xs font-semibold text-[#0b2e5e] hover:bg-[#eef5fd]"
            >
              <mat-icon class="!h-4 !w-4 !text-[16px]" aria-hidden="true">visibility</mat-icon>
              <span>{{ showSamples() ? 'Ẩn đáp án gợi ý' : 'Xem đáp án gợi ý' }}</span>
            </button>
          </div>

          <form [formGroup]="answerForm" (ngSubmit)="submitEvaluation()" class="mt-5 space-y-5">
            @for (q of selectedPassage().questions; track q.id; let i = $index) {
              <div class="rounded-lg border border-[#0f3d7a]/15 bg-[#fbfdff] p-4">
                <div class="flex flex-wrap items-center justify-between gap-2">
                  <label [for]="'ans-' + q.id" class="text-xs font-semibold text-[#1f64ba]">
                    Câu {{ i + 1 }} · {{ q.label }}
                  </label>
                  <span class="font-tabular text-xs font-semibold text-[#0b2e5e]">
                    {{ q.points }} điểm
                  </span>
                </div>

                <p class="mt-1.5 text-sm font-semibold leading-relaxed text-[#0b2e5e]">
                  {{ q.prompt }}
                </p>

                <textarea
                  [id]="'ans-' + q.id"
                  [formControlName]="q.id"
                  rows="3"
                  placeholder="Viết câu trả lời của em tại đây..."
                  class="mt-3 w-full rounded-lg border border-[#0f3d7a]/25 bg-white px-3.5 py-2.5 text-sm leading-relaxed text-slate-800 placeholder:text-slate-400 focus:border-[#0b2e5e] focus:outline-none focus:ring-2 focus:ring-[#1f64ba]/20"
                ></textarea>

                <div class="mt-2.5 flex flex-wrap items-center justify-between gap-2">
                  <app-voice-input-button
                    label="Đọc trả lời"
                    [ariaLabel]="'Ghi âm đọc câu trả lời câu ' + (i + 1)"
                    (transcriptReady)="appendAnswerText(q.id, $event)"
                  />
                  <button
                    type="button"
                    (click)="toggleHint(q.id)"
                    class="inline-flex items-center gap-1 text-xs font-medium text-[#1f64ba] hover:underline"
                  >
                    <mat-icon class="!h-4 !w-4 !text-[15px]" aria-hidden="true">lightbulb</mat-icon>
                    <span>{{ expandedHints().has(q.id) ? 'Ẩn gợi ý' : 'Gợi ý làm bài' }}</span>
                  </button>
                </div>

                @if (expandedHints().has(q.id)) {
                  <p class="mt-2 rounded-md border border-sky-200 bg-sky-50 px-3 py-2 text-xs leading-relaxed text-[#0b2e5e]">
                    Gợi ý: {{ q.hint }}
                  </p>
                }

                @if (showSamples()) {
                  <p class="mt-2 rounded-md border border-emerald-200 bg-emerald-50 px-3 py-2 text-xs leading-relaxed text-emerald-950">
                    <strong>Đáp án tham khảo:</strong> {{ q.sampleAnswer }}
                  </p>
                }
              </div>
            }

            @if (errorMessage()) {
              <div
                role="alert"
                class="flex items-start gap-2 rounded-lg border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-800"
              >
                <mat-icon class="!h-5 !w-5 !shrink-0 !text-[20px] text-rose-700" aria-hidden="true">error</mat-icon>
                <span>{{ errorMessage() }}</span>
              </div>
            }

            <div class="flex flex-wrap items-center justify-between gap-3 pt-1">
              <button
                type="button"
                (click)="clearAnswers()"
                class="inline-flex shrink-0 items-center gap-1.5 whitespace-nowrap rounded-lg border border-[#0f3d7a]/25 bg-white px-4 py-2.5 text-sm font-medium text-slate-700 hover:bg-slate-50"
              >
                <mat-icon class="!h-4 !w-4 !text-[18px]" aria-hidden="true">delete_outline</mat-icon>
                <span>Xóa làm lại</span>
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
                    Đang chấm &amp; phân tích lỗi...
                  } @else if (attemptNumber() > 1) {
                    Điều chỉnh &amp; gửi lại (Lần {{ attemptNumber() }})
                  } @else {
                    Chấm bài &amp; góp ý
                  }
                </span>
              </button>
            </div>
          </form>
        </section>
      </div>

      <!-- Feedback Panel -->
      @if (feedback(); as fb) {
        <div id="reading-feedback">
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
export class Reading implements OnInit {
  private readonly route = inject(ActivatedRoute);
  private readonly aiTutor = inject(AiTutor);
  private readonly progress = inject(ProgressStore);

  protected readonly passages = READING_PASSAGES;
  protected readonly selectedPassage = signal<ReadingPassage>(READING_PASSAGES[0]);
  protected readonly expandedHints = signal<Set<string>>(new Set());
  protected readonly showSamples = signal(false);
  protected readonly isSubmitting = signal(false);
  protected readonly errorMessage = signal('');
  protected readonly feedback = signal<EvaluationFeedback | null>(null);
  protected readonly attemptNumber = signal(1);
  protected readonly lastGradedAttempt = signal(1);
  protected readonly lastXpEarned = signal(0);
  protected readonly lastImprovedBy = signal<number | undefined>(undefined);

  protected answerForm = new FormGroup<Record<string, FormControl<string>>>({});

  protected readonly answeredCount = computed(() =>
    Object.values(this.answerForm.controls).filter((c) => c.value.trim().length > 0)
      .length,
  );

  ngOnInit(): void {
    const queryId = this.route.snapshot.queryParamMap.get('id');
    const found = this.passages.find((p) => p.id === queryId);
    this.selectPassage(found ?? this.passages[0]);
  }

  protected selectPassage(passage: ReadingPassage): void {
    this.selectedPassage.set(passage);
    const controls: Record<string, FormControl<string>> = {};
    for (const q of passage.questions) {
      controls[q.id] = new FormControl('', { nonNullable: true });
    }
    this.answerForm = new FormGroup(controls);
    this.expandedHints.set(new Set());
    this.showSamples.set(false);
    this.errorMessage.set('');
    this.feedback.set(null);
    this.attemptNumber.set(1);
    this.lastXpEarned.set(0);
    this.lastImprovedBy.set(undefined);
  }

  protected toggleHint(id: string): void {
    this.expandedHints.update((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  }

  protected toggleAllSamples(): void {
    this.showSamples.update((v) => !v);
  }

  protected clearAnswers(): void {
    this.answerForm.reset();
    this.errorMessage.set('');
  }

  protected appendAnswerText(questionId: string, spoken: string): void {
    const ctrl = this.answerForm.get(questionId);
    if (!ctrl) return;
    const current = String(ctrl.value ?? '');
    ctrl.setValue(joinSpokenText(current, spoken));
  }

  protected prepareRevision(): void {
    this.attemptNumber.update((n) => n + 1);
    const firstId = this.selectedPassage().questions[0]?.id;
    if (firstId) {
      const el = document.getElementById(`ans-${firstId}`);
      el?.focus();
      el?.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }
  }

  protected async submitEvaluation(): Promise<void> {
    this.errorMessage.set('');
    const passage = this.selectedPassage();
    const raw = this.answerForm.getRawValue();
    const hasAnyAnswer = Object.values(raw).some((v) => v.trim().length > 0);
    if (!hasAnyAnswer) {
      this.errorMessage.set('Em hãy viết ít nhất một câu trả lời trước khi gửi chấm nhé.');
      return;
    }

    this.isSubmitting.set(true);
    const currentAttempt = this.attemptNumber();
    try {
      const result = await this.aiTutor.evaluate({
        mode: 'reading',
        title: `${passage.title} - ${passage.author}`,
        passageText: passage.excerptLines.join('\n'),
        questions: passage.questions.map((q) => ({
          label: q.label,
          points: q.points,
          prompt: q.prompt,
          answer: raw[q.id] ?? '',
        })),
        attempt: currentAttempt,
      });

      this.feedback.set(result);
      this.lastGradedAttempt.set(currentAttempt);
      const saved = this.progress.recordEvaluationSubmission(
        passage.id,
        passage.title,
        currentAttempt,
        result,
      );
      this.lastXpEarned.set(saved.xpEarned);
      this.lastImprovedBy.set(saved.improvedBy);

      setTimeout(() => {
        document
          .getElementById('reading-feedback')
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
