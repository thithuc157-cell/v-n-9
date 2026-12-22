import { isPlatformBrowser } from '@angular/common';
import {
  ChangeDetectionStrategy,
  Component,
  PLATFORM_ID,
  computed,
  inject,
  signal,
} from '@angular/core';
import { FormControl, FormGroup, ReactiveFormsModule } from '@angular/forms';
import { MatIconModule } from '@angular/material/icon';
import {
  ASSESSMENT_PACKS,
  type AssessmentPack,
} from '../core/assessment-data';
import { FirebaseService } from '../core/firebase-service';
import { ProgressStore } from '../core/progress-store';
import {
  countVietnameseWords,
  formatVietnameseTimestamp,
  normalizeStudentKey,
  scoreAssessmentQuiz,
  type StudentSubmissionRecord,
} from '../core/submission-logic';
import {
  VoiceInputButton,
  joinSpokenText,
} from '../shared/voice-input-button';

interface LocalAttemptHistory {
  attempt1?: StudentSubmissionRecord;
  attempt2?: StudentSubmissionRecord;
}

const LOCAL_ATTEMPTS_KEY = 'van9_ketnoi_exam_attempts_v1';

@Component({
  selector: 'app-student-exam',
  imports: [ReactiveFormsModule, MatIconModule, VoiceInputButton],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="min-w-0 space-y-6">
      <!-- Header & Assessment Selector -->
      <section class="frame-panel min-w-0 rounded-xl p-5 sm:p-6">
        <div class="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
          <div class="min-w-0">
            <p class="text-xs font-medium text-[#1f64ba]">
              Bài kiểm tra tổng hợp · Lưu trực tuyến lên Firebase cho giáo viên
            </p>
            <h1 class="headline-balance mt-1 text-2xl font-bold text-[#0b2e5e] sm:text-3xl">
              Làm bài &amp; nộp trực tiếp (Tối đa 2 lần)
            </h1>
            <p class="mt-1.5 max-w-3xl text-sm leading-relaxed text-slate-600">
              Nhập đầy đủ <strong>Họ tên</strong> và <strong>Lớp</strong> trước khi bắt đầu. Sau <strong>Lần 1</strong>, em xem gợi ý bổ sung rồi chỉnh sửa để nộp <strong>Lần 2</strong> và theo dõi rõ sự tiến bộ của mình.
            </p>
          </div>
          @if (identityLocked()) {
            <div class="shrink-0 rounded-lg border border-[#0f3d7a]/20 bg-[#eef5fd] px-3.5 py-2 text-xs text-[#0b2e5e]">
              <p class="font-bold">{{ studentFullName() }}</p>
              <p class="mt-0.5 text-slate-600">
                Lớp {{ studentClassName() }} · Đã nộp: <strong class="font-tabular">{{ submittedCount() }}/2</strong> lần
              </p>
            </div>
          }
        </div>

        <div
          role="tablist"
          aria-label="Chọn đề kiểm tra"
          class="mt-4 flex flex-col gap-2 sm:flex-row sm:flex-wrap"
        >
          @for (pack of assessments; track pack.id) {
            <button
              type="button"
              role="tab"
              [attr.aria-selected]="selectedPack().id === pack.id"
              (click)="selectPack(pack)"
              [class]="selectedPack().id === pack.id ? 'border-[#0b2e5e] bg-[#0b2e5e] text-white' : 'border-[#0f3d7a]/25 bg-white text-[#0b2e5e] hover:bg-[#eef5fd]'"
              class="w-full max-w-full break-words rounded-lg border px-3.5 py-2 text-left text-xs font-semibold leading-snug transition-colors sm:w-auto"
            >
              {{ pack.title }}
            </button>
          }
        </div>
      </section>

      <!-- Mandatory Student Identity Gate -->
      @if (!identityLocked()) {
        <section class="frame-panel-strong mx-auto max-w-xl rounded-xl p-6 sm:p-7">
          <div class="flex items-start gap-2.5 text-[#0b2e5e] sm:items-center">
            <mat-icon class="mt-0.5 !h-6 !w-6 shrink-0 !text-[24px] text-[#1f64ba] sm:mt-0" aria-hidden="true">badge</mat-icon>
            <h2 class="text-lg font-bold leading-snug">Thông tin học sinh trước khi làm bài</h2>
          </div>
          <p class="mt-1.5 text-xs leading-relaxed text-slate-600">
            Thông tin này giúp hệ thống giới hạn đúng <strong>2 lần nộp bài</strong> cho mỗi em và gửi bảng điểm chính xác về <strong>Mục Giáo viên</strong>.
          </p>

          <form [formGroup]="identityForm" (ngSubmit)="confirmIdentity()" class="mt-5 space-y-4">
            <div>
              <label for="stu-fullname" class="block text-xs font-semibold text-[#0b2e5e]">
                Họ và tên học sinh *
              </label>
              <input
                id="stu-fullname"
                type="text"
                formControlName="fullName"
                placeholder="Ví dụ: Nguyễn Minh Anh"
                class="mt-1.5 w-full rounded-lg border border-[#0f3d7a]/25 bg-white px-3.5 py-2.5 text-sm text-slate-800 placeholder:text-slate-400 focus:border-[#0b2e5e] focus:outline-none focus:ring-2 focus:ring-[#1f64ba]/20"
              />
            </div>

            <div>
              <label for="stu-class" class="block text-xs font-semibold text-[#0b2e5e]">
                Lớp *
              </label>
              <input
                id="stu-class"
                type="text"
                formControlName="className"
                placeholder="Ví dụ: 9A1"
                class="mt-1.5 w-full rounded-lg border border-[#0f3d7a]/25 bg-white px-3.5 py-2.5 text-sm text-slate-800 placeholder:text-slate-400 focus:border-[#0b2e5e] focus:outline-none focus:ring-2 focus:ring-[#1f64ba]/20"
              />
            </div>

            @if (identityError()) {
              <p role="alert" class="rounded-lg border border-rose-200 bg-rose-50 px-3.5 py-2 text-xs text-rose-800">
                {{ identityError() }}
              </p>
            }

            <button
              type="submit"
              class="inline-flex w-full items-center justify-center gap-2 rounded-lg bg-[#0b2e5e] px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#164f98]"
            >
              <mat-icon class="!h-5 !w-5 !text-[20px]" aria-hidden="true">play_arrow</mat-icon>
              <span>Bắt đầu làm bài</span>
            </button>
          </form>
        </section>
      } @else {
        <!-- Identity Switch & Attempt Progress Bar -->
        <section class="frame-panel flex flex-wrap items-center justify-between gap-3 rounded-xl px-5 py-3.5 text-xs">
          <div class="flex flex-wrap items-center gap-3">
            <span class="font-semibold text-[#0b2e5e]">
              Trạng thái:
              @if (submittedCount() === 0) {
                <span class="text-[#1f64ba]">Đang làm Lần 1 / 2</span>
              } @else if (submittedCount() === 1) {
                <span class="text-amber-700">Đã nộp Lần 1 — Sẵn sàng cải thiện ở Lần 2 / 2</span>
              } @else {
                <span class="text-emerald-700">Đã hoàn thành đủ 2 / 2 lần nộp</span>
              }
            </span>
          </div>
          <button
            type="button"
            (click)="changeStudent()"
            class="inline-flex shrink-0 items-center gap-1 whitespace-nowrap rounded-lg border border-[#0f3d7a]/25 bg-white px-3 py-1.5 font-semibold text-[#0b2e5e] hover:bg-[#eef5fd]"
          >
            <mat-icon class="!h-4 !w-4 !text-[15px]" aria-hidden="true">switch_account</mat-icon>
            <span>Đổi học sinh</span>
          </button>
        </section>

        <!-- Attempt 1 Results & Revision Hints (Shown after Attempt 1, before or alongside Attempt 2) -->
        @if (currentHistory().attempt1; as a1) {
          <section class="frame-panel rounded-xl border-amber-300 bg-amber-50/75 p-5 sm:p-6">
            <div class="flex flex-wrap items-baseline justify-between gap-2">
              <h2 class="text-base font-bold text-amber-950">
                @if (currentHistory().attempt2) {
                  So sánh tiến bộ: Lần 1 → Lần 2
                } @else {
                  Kết quả Lần 1 &amp; Gợi ý bổ sung để làm Lần 2
                }
              </h2>
              <span class="font-tabular text-xs font-semibold text-amber-900">
                Nộp lúc {{ a1.submittedAtText }}
              </span>
            </div>

            @if (currentHistory().attempt2; as a2) {
              <div class="mt-4 grid gap-3 sm:grid-cols-3">
                <div class="rounded-lg border border-emerald-200 bg-white p-3.5">
                  <p class="text-xs text-slate-500">Điểm trắc nghiệm</p>
                  <p class="font-tabular mt-1 text-xl font-bold text-[#0b2e5e]">
                    {{ a1.quizScore }} → {{ a2.quizScore }}/{{ a2.quizMaxScore }}
                  </p>
                  <p
                    [class]="a2.quizScore > a1.quizScore ? 'text-emerald-700' : 'text-slate-600'"
                    class="mt-0.5 text-xs font-semibold"
                  >
                    {{ improvementQuizLabel(a1.quizScore, a2.quizScore) }}
                  </p>
                </div>

                <div class="rounded-lg border border-emerald-200 bg-white p-3.5">
                  <p class="text-xs text-slate-500">Độ dài bài tự luận</p>
                  <p class="font-tabular mt-1 text-xl font-bold text-[#0b2e5e]">
                    {{ a1.essayWordCount }} → {{ a2.essayWordCount }} từ
                  </p>
                  <p class="mt-0.5 text-xs text-slate-600">
                    {{ a2.essayWordCount >= a1.essayWordCount ? 'Đã mở rộng & trau chuốt ý hơn' : 'Viết súc tích hơn' }}
                  </p>
                </div>

                <div class="rounded-lg border border-emerald-200 bg-white p-3.5">
                  <p class="text-xs text-slate-500">Lưu trên Firebase</p>
                  <p class="mt-1 text-base font-bold text-emerald-700">Đã gửi giáo viên</p>
                  <p class="font-tabular mt-0.5 text-xs text-slate-600">
                    Lần 2 lúc {{ a2.submittedAtText }}
                  </p>
                </div>
              </div>
            } @else {
              <p class="mt-2 text-xs leading-relaxed text-amber-950">
                Điểm trắc nghiệm Lần 1: <strong class="font-tabular text-sm">{{ a1.quizScore }}/{{ a1.quizMaxScore }}</strong> ({{ a1.quizCorrectCount }}/{{ a1.quizTotalCount }} câu đúng) · Tự luận: <strong class="font-tabular">{{ a1.essayWordCount }}</strong> từ.
                Em hãy đọc kĩ các gợi ý dưới đây rồi chỉnh sửa ngay ở biểu mẫu bên dưới để nộp <strong>Lần 2</strong> nhé!
              </p>

              @if (attempt1MissedHints().length > 0) {
                <div class="mt-3 rounded-lg border border-amber-200 bg-white p-3.5">
                  <p class="text-xs font-bold text-[#0b2e5e]">Gợi ý cho các câu trắc nghiệm chưa đúng:</p>
                  <ul class="mt-1.5 space-y-1.5 text-xs leading-relaxed text-slate-700">
                    @for (miss of attempt1MissedHints(); track miss.index) {
                      <li>
                        <strong class="text-rose-700">Câu {{ miss.index }}:</strong> {{ miss.hint }}
                      </li>
                    }
                  </ul>
                </div>
              } @else {
                <p class="mt-3 rounded-lg border border-emerald-200 bg-emerald-50 px-3.5 py-2 text-xs font-semibold text-emerald-900">
                  Xuất sắc! Em đã làm đúng toàn bộ {{ a1.quizTotalCount }}/{{ a1.quizTotalCount }} câu trắc nghiệm ở Lần 1. Giờ hãy tập trung nâng chất lượng phần tự luận ở Lần 2 nhé.
                </p>
              }

              <div class="mt-3 rounded-lg border border-sky-200 bg-sky-50 p-3.5">
                <p class="text-xs font-bold text-[#0b2e5e]">Gợi ý bổ sung nâng điểm bài tự luận (Lần 2):</p>
                <ul class="mt-1.5 space-y-1 text-xs leading-relaxed text-slate-700">
                  @for (tip of selectedPack().essayRevisionTips; track tip) {
                    <li>• {{ tip }}</li>
                  }
                </ul>
              </div>
            }
          </section>
        }

        <!-- Exam Body (Passage + Quiz + Essay) -->
        <div class="grid items-start gap-6 lg:grid-cols-12">
          <!-- Left: Passage -->
          <article class="frame-panel min-w-0 rounded-xl p-5 sm:p-6 lg:sticky lg:top-20 lg:col-span-5">
            <p class="text-xs font-medium text-[#1f64ba]">{{ selectedPack().genreLabel }}</p>
            <h2 class="mt-1 text-lg font-bold text-[#0b2e5e]">{{ selectedPack().title }}</h2>

            <div class="mt-4 rounded-lg border border-[#0f3d7a]/15 bg-[#f7fbff] p-4">
              @for (line of selectedPack().excerptLines; track $index) {
                @if (line === '') {
                  <div class="h-3"></div>
                } @else {
                  <p class="font-literary mb-1 text-[15px] leading-7 text-slate-800 last:mb-0">
                    {{ line }}
                  </p>
                }
              }
            </div>

            <p class="mt-3 text-xs text-slate-600">
              <strong class="text-[#0b2e5e]">Nguồn:</strong> {{ selectedPack().sourceCitation }}
            </p>
          </article>

          <!-- Right: Questions Form -->
          <section class="frame-panel-strong min-w-0 rounded-xl p-5 sm:p-6 lg:col-span-7">
            <h2 class="text-lg font-bold text-[#0b2e5e]">
              Phần A. Trắc nghiệm ({{ selectedPack().quizMaxScore }} điểm)
            </h2>
            <p class="mt-0.5 text-xs text-slate-600">
              Chọn 1 đáp án đúng nhất cho mỗi câu. Hệ thống tự động chấm khi em bấm Nộp bài.
            </p>

            <div class="mt-4 space-y-4">
              @for (q of selectedPack().quizQuestions; track q.id; let idx = $index) {
                <fieldset class="rounded-lg border border-[#0f3d7a]/15 bg-[#fbfdff] p-4">
                  <legend class="px-1 text-xs font-bold text-[#1f64ba]">
                    Câu {{ idx + 1 }} ({{ q.points }}đ)
                  </legend>
                  <p class="mt-1 text-sm font-semibold leading-relaxed text-[#0b2e5e]">
                    {{ q.prompt }}
                  </p>
                  <div class="mt-3 grid gap-2">
                    @for (opt of q.options; track opt; let oIdx = $index) {
                      <label
                        [class]="selectedQuizIndex(idx) === oIdx ? 'border-[#0b2e5e] bg-[#e8f1fc]' : 'border-slate-200 bg-white hover:bg-slate-50'"
                        class="flex cursor-pointer items-start gap-2.5 rounded-lg border px-3 py-2 text-xs leading-relaxed text-slate-800 transition-colors"
                      >
                        <input
                          type="radio"
                          [name]="'quiz-' + q.id"
                          [checked]="selectedQuizIndex(idx) === oIdx"
                          [disabled]="isLockedMaxAttempts()"
                          (change)="setQuizAnswer(idx, oIdx)"
                          class="mt-0.5 h-4 w-4 shrink-0 cursor-pointer accent-[#0b2e5e]"
                        />
                        <span><strong>{{ optionLetter(oIdx) }}.</strong> {{ opt }}</span>
                      </label>
                    }
                  </div>
                </fieldset>
              }
            </div>

            <form [formGroup]="essayForm" (ngSubmit)="submitToFirebase()" class="mt-6 space-y-4 border-t border-[#0f3d7a]/15 pt-6">
              <div>
                <h2 class="text-lg font-bold text-[#0b2e5e]">
                  Phần B. Tự luận Đọc hiểu &amp; Viết văn ngắn
                </h2>
                <p class="mt-0.5 text-xs text-slate-600">
                  Toàn bộ bài viết được lưu nguyên văn lên Firebase để giáo viên đọc và chấm điểm tự luận bổ sung.
                </p>
              </div>

              <div>
                <div class="flex flex-wrap items-center justify-between gap-2">
                  <label for="ans-rq1" class="block text-xs font-semibold text-[#0b2e5e]">
                    {{ selectedPack().readingQ1Label }}
                  </label>
                  <app-voice-input-button
                    label="Đọc trả lời"
                    ariaLabel="Ghi âm câu trả lời Tự luận Đọc hiểu 1"
                    [disabled]="isLockedMaxAttempts()"
                    (transcriptReady)="appendExamField('readingQ1', $event)"
                  />
                </div>
                <p class="mt-0.5 text-xs text-slate-600">{{ selectedPack().readingQ1Prompt }}</p>
                <textarea
                  id="ans-rq1"
                  formControlName="readingQ1"
                  rows="3"
                  placeholder="Viết hoặc bấm 'Đọc trả lời' để nói..."
                  class="mt-2 w-full rounded-lg border border-[#0f3d7a]/25 bg-white px-3.5 py-2.5 text-sm leading-relaxed text-slate-800 placeholder:text-slate-400 focus:border-[#0b2e5e] focus:outline-none focus:ring-2 focus:ring-[#1f64ba]/20"
                ></textarea>
              </div>

              <div>
                <div class="flex flex-wrap items-center justify-between gap-2">
                  <label for="ans-rq2" class="block text-xs font-semibold text-[#0b2e5e]">
                    {{ selectedPack().readingQ2Label }}
                  </label>
                  <app-voice-input-button
                    label="Đọc trả lời"
                    ariaLabel="Ghi âm câu trả lời Tự luận Đọc hiểu 2"
                    [disabled]="isLockedMaxAttempts()"
                    (transcriptReady)="appendExamField('readingQ2', $event)"
                  />
                </div>
                <p class="mt-0.5 text-xs text-slate-600">{{ selectedPack().readingQ2Prompt }}</p>
                <textarea
                  id="ans-rq2"
                  formControlName="readingQ2"
                  rows="3"
                  placeholder="Viết hoặc bấm 'Đọc trả lời' để nói..."
                  class="mt-2 w-full rounded-lg border border-[#0f3d7a]/25 bg-white px-3.5 py-2.5 text-sm leading-relaxed text-slate-800 placeholder:text-slate-400 focus:border-[#0b2e5e] focus:outline-none focus:ring-2 focus:ring-[#1f64ba]/20"
                ></textarea>
              </div>

              <div>
                <div class="flex flex-wrap items-center justify-between gap-2">
                  <label for="ans-essay" class="block text-xs font-semibold text-[#0b2e5e]">
                    {{ selectedPack().essayLabel }}
                  </label>
                  <div class="flex flex-wrap items-center gap-3">
                    <span class="font-tabular text-xs text-slate-500">
                      Tổng số từ tự luận: <strong class="text-[#0b2e5e]">{{ liveEssayWords() }}</strong> từ
                    </span>
                    <app-voice-input-button
                      label="Ghi âm đọc bài"
                      ariaLabel="Ghi âm đọc bài tự luận viết ngắn"
                      [disabled]="isLockedMaxAttempts()"
                      (transcriptReady)="appendExamField('essayText', $event)"
                    />
                  </div>
                </div>
                <p class="mt-0.5 text-xs text-slate-600">{{ selectedPack().essayPrompt }}</p>
                <textarea
                  id="ans-essay"
                  formControlName="essayText"
                  rows="7"
                  placeholder="Viết hoặc bấm 'Ghi âm đọc bài' để đọc đoạn văn của em..."
                  class="font-literary mt-2 w-full rounded-xl border border-[#0f3d7a]/30 bg-[#fbfdff] px-4 py-3 text-[15px] leading-7 text-slate-800 placeholder:font-sans placeholder:text-slate-400 focus:border-[#0b2e5e] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#1f64ba]/20"
                ></textarea>
              </div>

              @if (submitMessage()) {
                <div
                  role="status"
                  [class]="submitError() ? 'border-rose-200 bg-rose-50 text-rose-800' : 'border-emerald-200 bg-emerald-50 text-emerald-900'"
                  class="flex items-start gap-2 rounded-lg border px-4 py-3 text-sm"
                >
                  <mat-icon class="!h-5 !w-5 !shrink-0 !text-[20px]" aria-hidden="true">
                    {{ submitError() ? 'error' : 'cloud_done' }}
                  </mat-icon>
                  <span>{{ submitMessage() }}</span>
                </div>
              }

              <div class="flex flex-wrap items-center justify-end gap-3 pt-1">
                <button
                  type="submit"
                  [disabled]="isSubmitting() || isLockedMaxAttempts()"
                  class="inline-flex shrink-0 items-center gap-2 whitespace-nowrap rounded-lg bg-[#0b2e5e] px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#164f98] disabled:cursor-not-allowed disabled:opacity-60"
                >
                  <mat-icon
                    class="!h-5 !w-5 !text-[20px]"
                    [class.animate-spin]="isSubmitting()"
                    aria-hidden="true"
                  >
                    {{ isSubmitting() ? 'progress_activity' : isLockedMaxAttempts() ? 'verified' : 'cloud_upload' }}
                  </mat-icon>
                  <span>
                    @if (isSubmitting()) {
                      Đang lưu bài lên Firebase...
                    } @else if (isLockedMaxAttempts()) {
                      Đã hoàn thành 2/2 lần nộp
                    } @else if (submittedCount() === 1) {
                      Nộp bài Lần 2 (cải thiện)
                    } @else {
                      Nộp bài Lần 1
                    }
                  </span>
                </button>
              </div>
            </form>
          </section>
        </div>
      }
    </div>
  `,
})
export class StudentExam {
  private readonly platformId = inject(PLATFORM_ID);
  private readonly isBrowser = isPlatformBrowser(this.platformId);
  private readonly firebase = inject(FirebaseService);
  private readonly progress = inject(ProgressStore);

  protected readonly assessments = ASSESSMENT_PACKS;
  protected readonly selectedPack = signal<AssessmentPack>(ASSESSMENT_PACKS[0]);

  protected readonly studentFullName = signal('');
  protected readonly studentClassName = signal('');
  protected readonly identityLocked = signal(false);
  protected readonly identityError = signal('');

  protected readonly quizAnswers = signal<number[]>([-1, -1, -1, -1, -1]);
  protected readonly isSubmitting = signal(false);
  protected readonly submitMessage = signal('');
  protected readonly submitError = signal(false);

  private readonly historyMap = signal<Record<string, LocalAttemptHistory>>(
    this.loadLocalHistory(),
  );

  protected readonly identityForm = new FormGroup({
    fullName: new FormControl('', { nonNullable: true }),
    className: new FormControl('', { nonNullable: true }),
  });

  protected readonly essayForm = new FormGroup({
    readingQ1: new FormControl('', { nonNullable: true }),
    readingQ2: new FormControl('', { nonNullable: true }),
    essayText: new FormControl('', { nonNullable: true }),
  });

  protected readonly studentKey = computed(() =>
    normalizeStudentKey(this.studentClassName(), this.studentFullName()),
  );

  private readonly activeHistoryKey = computed(
    () => `${this.studentKey()}__${this.selectedPack().id}`,
  );

  protected readonly currentHistory = computed<LocalAttemptHistory>(
    () => this.historyMap()[this.activeHistoryKey()] ?? {},
  );

  protected readonly submittedCount = computed(() => {
    const h = this.currentHistory();
    return (h.attempt1 ? 1 : 0) + (h.attempt2 ? 1 : 0);
  });

  protected readonly isLockedMaxAttempts = computed(
    () => this.submittedCount() >= 2,
  );

  protected readonly liveEssayWords = computed(() => {
    void this.essayWordTick();
    const v = this.essayForm.getRawValue();
    return countVietnameseWords(`${v.readingQ1} ${v.readingQ2} ${v.essayText}`);
  });

  protected readonly attempt1MissedHints = computed(() => {
    const a1 = this.currentHistory().attempt1;
    if (!a1) return [];
    return scoreAssessmentQuiz(this.selectedPack().quizQuestions, a1.quizAnswers)
      .missedItems;
  });

  constructor() {
    this.essayForm.valueChanges.subscribe(() => {
      // Trigger live word count recompute cleanly
      this.essayWordTick.update((n) => n + 1);
    });
  }

  private readonly essayWordTick = signal(0);

  private loadLocalHistory(): Record<string, LocalAttemptHistory> {
    if (!this.isBrowser) return {};
    try {
      const raw = window.localStorage.getItem(LOCAL_ATTEMPTS_KEY);
      if (!raw) return {};
      const parsed = JSON.parse(raw) as unknown;
      return parsed && typeof parsed === 'object'
        ? (parsed as Record<string, LocalAttemptHistory>)
        : {};
    } catch {
      return {};
    }
  }

  private persistLocalHistory(next: Record<string, LocalAttemptHistory>): void {
    this.historyMap.set(next);
    if (this.isBrowser) {
      try {
        window.localStorage.setItem(LOCAL_ATTEMPTS_KEY, JSON.stringify(next));
      } catch {
        // Ignore storage errors
      }
    }
  }

  protected selectPack(pack: AssessmentPack): void {
    this.selectedPack.set(pack);
    this.submitMessage.set('');
    this.submitError.set(false);
    this.syncDraftFromHistory();
  }

  protected confirmIdentity(): void {
    const val = this.identityForm.getRawValue();
    const fullName = val.fullName.trim();
    const className = val.className.trim();
    if (fullName.length < 2) {
      this.identityError.set('Em vui lòng nhập đầy đủ Họ và tên (tối thiểu 2 kí tự).');
      return;
    }
    if (className.length < 1) {
      this.identityError.set('Em vui lòng nhập Lớp đang học (ví dụ: 9A1).');
      return;
    }
    this.identityError.set('');
    this.studentFullName.set(fullName);
    this.studentClassName.set(className);
    this.identityLocked.set(true);
    this.progress.updateStudentName(`${fullName} (${className})`);
    this.syncDraftFromHistory();
  }

  protected changeStudent(): void {
    this.identityLocked.set(false);
    this.submitMessage.set('');
    this.submitError.set(false);
  }

  private syncDraftFromHistory(): void {
    const h = this.currentHistory();
    const latest = h.attempt2 ?? h.attempt1;
    if (latest) {
      this.quizAnswers.set([...latest.quizAnswers]);
      this.essayForm.setValue({
        readingQ1: latest.essayAnswers.readingQ1,
        readingQ2: latest.essayAnswers.readingQ2,
        essayText: latest.essayAnswers.essayText,
      });
    } else {
      this.quizAnswers.set(this.selectedPack().quizQuestions.map(() => -1));
      this.essayForm.reset({ readingQ1: '', readingQ2: '', essayText: '' });
    }
    if (h.attempt2) {
      this.essayForm.disable();
    } else {
      this.essayForm.enable();
    }
  }

  protected selectedQuizIndex(questionIdx: number): number {
    return this.quizAnswers()[questionIdx] ?? -1;
  }

  protected setQuizAnswer(questionIdx: number, optionIdx: number): void {
    if (this.isLockedMaxAttempts()) return;
    this.quizAnswers.update((curr) => {
      const next = [...curr];
      next[questionIdx] = optionIdx;
      return next;
    });
  }

  protected optionLetter(idx: number): string {
    return ['A', 'B', 'C', 'D'][idx] ?? '';
  }

  protected improvementQuizLabel(score1: number, score2: number): string {
    const diff = Math.round((score2 - score1) * 100) / 100;
    if (diff > 0) return `Tiến bộ +${diff} điểm`;
    if (diff === 0) return 'Giữ vững phong độ';
    return `Giảm ${diff} điểm`;
  }

  protected async submitToFirebase(): Promise<void> {
    this.submitMessage.set('');
    this.submitError.set(false);

    if (this.isLockedMaxAttempts()) {
      this.submitError.set(true);
      this.submitMessage.set('Em đã hoàn thành đủ 2/2 lần nộp cho đề này.');
      return;
    }

    const qAns = this.quizAnswers();
    const essay = this.essayForm.getRawValue();
    const totalWords = countVietnameseWords(
      `${essay.readingQ1} ${essay.readingQ2} ${essay.essayText}`,
    );

    if (qAns.every((a) => a === -1) && totalWords === 0) {
      this.submitError.set(true);
      this.submitMessage.set(
        'Em hãy chọn đáp án trắc nghiệm hoặc viết câu trả lời tự luận trước khi nộp bài nhé.',
      );
      return;
    }

    const attempt: 1 | 2 = this.currentHistory().attempt1 ? 2 : 1;
    const pack = this.selectedPack();
    const quizRes = scoreAssessmentQuiz(pack.quizQuestions, qAns);
    const submittedAtText = formatVietnameseTimestamp(new Date());
    const prevScore =
      attempt === 2 ? this.currentHistory().attempt1?.quizScore : undefined;

    this.isSubmitting.set(true);
    try {
      const res = await this.firebase.submitStudentAssessment({
        studentKey: this.studentKey(),
        fullName: this.studentFullName(),
        className: this.studentClassName(),
        assessmentId: pack.id,
        assessmentTitle: pack.title,
        attempt,
        quizScore: quizRes.score,
        quizMaxScore: quizRes.maxScore,
        quizCorrectCount: quizRes.correctCount,
        quizTotalCount: quizRes.totalCount,
        quizAnswers: qAns,
        essayAnswers: essay,
        essayWordCount: totalWords,
        prevAttemptQuizScore: prevScore,
        submittedAtText,
      });

      const localRecord: StudentSubmissionRecord = {
        id: res.docId,
        studentKey: this.studentKey(),
        fullName: this.studentFullName(),
        className: this.studentClassName(),
        assessmentId: pack.id,
        assessmentTitle: pack.title,
        attempt,
        quizScore: quizRes.score,
        quizMaxScore: quizRes.maxScore,
        quizCorrectCount: quizRes.correctCount,
        quizTotalCount: quizRes.totalCount,
        quizAnswers: [...qAns],
        essayAnswers: { ...essay },
        essayWordCount: totalWords,
        prevAttemptQuizScore: prevScore,
        submittedAtText,
      };

      const key = this.activeHistoryKey();
      const updatedHistory: LocalAttemptHistory = {
        ...this.currentHistory(),
        ...(attempt === 1 ? { attempt1: localRecord } : { attempt2: localRecord }),
      };
      this.persistLocalHistory({ ...this.historyMap(), [key]: updatedHistory });

      if (res.status === 'already_submitted') {
        this.submitError.set(true);
        this.submitMessage.set(
          `Hệ thống ghi nhận ${this.studentFullName()} (${this.studentClassName()}) đã nộp Lần ${attempt} cho đề này trên máy chủ trước đó.`,
        );
      } else {
        this.submitError.set(false);
        this.submitMessage.set(
          attempt === 1
            ? `Đã lưu Lần 1 thành công lên Firebase (${quizRes.score}/${quizRes.maxScore}đ trắc nghiệm). Hãy xem gợi ý bổ sung phía trên để hoàn thiện Lần 2 nhé!`
            : `Đã lưu Lần 2 thành công lên Firebase! Bài làm đã được gửi đầy đủ tới giáo viên.`,
        );
        this.progress.recordQuizResult(
          Math.round((quizRes.correctCount / quizRes.totalCount) * 100),
          attempt === 2 ? 40 : 25,
        );
      }
      if (attempt === 2) {
        this.essayForm.disable();
      }
      void this.essayWordTick();
    } catch (err) {
      this.submitError.set(true);
      this.submitMessage.set(
        err instanceof Error
          ? 'Chưa thể lưu lên Firebase lúc này. Em kiểm tra kết nối mạng rồi bấm nộp lại nhé.'
          : 'Không thể lưu bài lúc này.',
      );
    } finally {
      this.isSubmitting.set(false);
    }
  }

  protected appendExamField(
    field: 'readingQ1' | 'readingQ2' | 'essayText',
    spoken: string,
  ): void {
    if (this.isLockedMaxAttempts()) return;
    const ctrl = this.essayForm.controls[field];
    ctrl.setValue(joinSpokenText(ctrl.value, spoken));
  }
}
