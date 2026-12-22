import { isPlatformBrowser } from '@angular/common';
import {
  ChangeDetectionStrategy,
  Component,
  OnDestroy,
  PLATFORM_ID,
  computed,
  inject,
  signal,
} from '@angular/core';
import { MatIconModule } from '@angular/material/icon';
import { AiTutor } from '../core/ai-tutor';
import {
  FLASHCARDS,
  PODCAST_EPISODES,
  QUIZ_QUESTIONS,
} from '../core/curriculum-data';
import { calculateQuizScore } from '../core/learning-logic';
import type { FlashcardItem, PodcastEpisode } from '../core/models';
import { ProgressStore } from '../core/progress-store';
import { StudentPodcastPanel } from '../shared/student-podcast-panel';

type StudyTab = 'flashcard' | 'quiz' | 'podcast';

@Component({
  selector: 'app-study-hub',
  imports: [MatIconModule, StudentPodcastPanel],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="space-y-6">
      <!-- Header & Segmented Activity Tabs -->
      <section class="frame-panel rounded-xl p-5 sm:p-6">
        <div class="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <p class="text-xs font-medium text-[#1f64ba]">
              Ôn tập chủ động · Ghi nhớ nhanh &amp; rèn phản xạ làm bài
            </p>
            <h1 class="mt-1 text-2xl font-bold text-[#0b2e5e] sm:text-3xl">
              Flashcard, Quiz &amp; Podcast Văn học 9
            </h1>
          </div>

          <div
            role="tablist"
            aria-label="Chọn hoạt động ôn tập"
            class="inline-flex shrink-0 items-center gap-1 rounded-lg border border-[#0f3d7a]/15 bg-[#eef5fd] p-1"
          >
            <button
              type="button"
              role="tab"
              [attr.aria-selected]="activeTab() === 'flashcard'"
              (click)="setTab('flashcard')"
              [class]="activeTab() === 'flashcard' ? 'bg-[#0b2e5e] text-white shadow-sm' : 'text-[#0b2e5e] hover:bg-white/70'"
              class="inline-flex shrink-0 items-center gap-1.5 whitespace-nowrap rounded-md px-3.5 py-2 text-xs font-semibold transition-colors"
            >
              <mat-icon class="!h-4 !w-4 !text-[16px]" aria-hidden="true">style</mat-icon>
              <span>Flashcard</span>
            </button>
            <button
              type="button"
              role="tab"
              [attr.aria-selected]="activeTab() === 'quiz'"
              (click)="setTab('quiz')"
              [class]="activeTab() === 'quiz' ? 'bg-[#0b2e5e] text-white shadow-sm' : 'text-[#0b2e5e] hover:bg-white/70'"
              class="inline-flex shrink-0 items-center gap-1.5 whitespace-nowrap rounded-md px-3.5 py-2 text-xs font-semibold transition-colors"
            >
              <mat-icon class="!h-4 !w-4 !text-[16px]" aria-hidden="true">quiz</mat-icon>
              <span>Quiz</span>
            </button>
            <button
              type="button"
              role="tab"
              [attr.aria-selected]="activeTab() === 'podcast'"
              (click)="setTab('podcast')"
              [class]="activeTab() === 'podcast' ? 'bg-[#0b2e5e] text-white shadow-sm' : 'text-[#0b2e5e] hover:bg-white/70'"
              class="inline-flex shrink-0 items-center gap-1.5 whitespace-nowrap rounded-md px-3.5 py-2 text-xs font-semibold transition-colors"
            >
              <mat-icon class="!h-4 !w-4 !text-[16px]" aria-hidden="true">podcasts</mat-icon>
              <span>Podcast</span>
            </button>
          </div>
        </div>
      </section>

      <!-- TAB 1: FLASHCARD -->
      @if (activeTab() === 'flashcard') {
        <section class="grid gap-6 lg:grid-cols-12">
          <div class="frame-panel rounded-xl p-5 sm:p-6 lg:col-span-4">
            <h2 class="text-base font-bold text-[#0b2e5e]">Chọn nhóm thẻ</h2>
            <p class="mt-1 text-xs text-slate-600">
              Đã ghi nhớ: <strong class="font-tabular text-[#0b2e5e]">{{ progress.state().masteredFlashcardIds.length }}/{{ allCards.length }}</strong> thẻ
            </p>

            <div class="mt-4 flex flex-col gap-1.5">
              @for (cat of cardCategories; track cat) {
                <button
                  type="button"
                  (click)="selectCardCategory(cat)"
                  [class]="cardCategory() === cat ? 'bg-[#0b2e5e] text-white' : 'bg-[#f4f8fe] text-[#0b2e5e] hover:bg-[#e5f0fc]'"
                  class="flex items-center justify-between rounded-lg px-3.5 py-2.5 text-left text-xs font-semibold transition-colors"
                >
                  <span>{{ cat === 'all' ? 'Tất cả chủ đề' : cat }}</span>
                  <span class="font-tabular opacity-80">{{ countCardsInCategory(cat) }}</span>
                </button>
              }
            </div>
          </div>

          <div class="frame-panel-strong flex flex-col justify-between rounded-xl p-5 sm:p-6 lg:col-span-8">
            <div class="flex items-center justify-between text-xs text-slate-600">
              <span>
                {{ currentCard().category }} · Thẻ
                <strong class="font-tabular text-[#0b2e5e]">{{ cardIndex() + 1 }}/{{ filteredCards().length }}</strong>
              </span>
              <span
                [class]="isCurrentCardMastered() ? 'font-semibold text-emerald-700' : 'text-slate-500'"
              >
                {{ isCurrentCardMastered() ? 'Đã thuộc' : 'Đang ôn' }}
              </span>
            </div>

            <!-- Interactive Flip Card -->
            <div class="flashcard-stage mt-4">
              <button
                type="button"
                (click)="flipCard()"
                [attr.aria-label]="cardFlipped() ? 'Lật lại mặt trước thẻ Flashcard' : 'Lật xem đáp án mặt sau thẻ Flashcard'"
                class="block w-full cursor-pointer text-left focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#0b2e5e]"
              >
                <div class="flashcard-inner" [class.is-flipped]="cardFlipped()">
                  <!-- Front -->
                  <div class="flashcard-face flex flex-col items-center justify-center rounded-xl border-2 border-[#0f3d7a] bg-gradient-to-br from-[#ffffff] to-[#edf4fc] p-6 text-center">
                    <p class="text-xs font-medium text-[#1f64ba]">Mặt trước · Bấm để lật thẻ</p>
                    <h3 class="headline-balance mt-4 text-xl font-bold text-[#0b2e5e] sm:text-2xl">
                      {{ currentCard().front }}
                    </h3>
                    <span class="mt-6 inline-flex items-center gap-1 text-xs font-semibold text-[#1f64ba]">
                      <mat-icon class="!h-4 !w-4 !text-[16px]" aria-hidden="true">flip</mat-icon>
                      <span>Xem lời giải &amp; ví dụ</span>
                    </span>
                  </div>

                  <!-- Back -->
                  <div class="flashcard-face flashcard-face-back flex flex-col justify-between rounded-xl border-2 border-[#0b2e5e] bg-[#0b2e5e] p-6 text-white">
                    <div>
                      <p class="text-xs font-medium text-sky-200">Giải thích trọng tâm</p>
                      <p class="mt-2.5 text-sm leading-relaxed sm:text-[15px]">
                        {{ currentCard().back }}
                      </p>
                    </div>
                    <div class="mt-4 space-y-2 border-t border-white/20 pt-3 text-xs leading-relaxed text-sky-100">
                      <p><strong class="text-amber-300">Ví dụ:</strong> {{ currentCard().example }}</p>
                      <p><strong class="text-sky-200">Mẹo nhớ:</strong> {{ currentCard().tip }}</p>
                    </div>
                  </div>
                </div>
              </button>
            </div>

            <!-- Controls -->
            <div class="mt-5 flex flex-wrap items-center justify-between gap-3">
              <div class="flex items-center gap-2">
                <button
                  type="button"
                  (click)="prevCard()"
                  aria-label="Thẻ trước"
                  class="inline-flex items-center gap-1 rounded-lg border border-[#0f3d7a]/25 bg-white px-3 py-2 text-xs font-semibold text-[#0b2e5e] hover:bg-[#eef5fd]"
                >
                  <mat-icon class="!h-4 !w-4 !text-[18px]" aria-hidden="true">chevron_left</mat-icon>
                  <span>Trước</span>
                </button>
                <button
                  type="button"
                  (click)="nextCard()"
                  aria-label="Thẻ tiếp theo"
                  class="inline-flex items-center gap-1 rounded-lg border border-[#0f3d7a]/25 bg-white px-3 py-2 text-xs font-semibold text-[#0b2e5e] hover:bg-[#eef5fd]"
                >
                  <span>Sau</span>
                  <mat-icon class="!h-4 !w-4 !text-[18px]" aria-hidden="true">chevron_right</mat-icon>
                </button>
              </div>

              <div class="flex items-center gap-2">
                <button
                  type="button"
                  (click)="markCardStatus(false)"
                  class="inline-flex items-center gap-1.5 rounded-lg border border-amber-300 bg-amber-50 px-3.5 py-2 text-xs font-semibold text-amber-900 hover:bg-amber-100"
                >
                  <mat-icon class="!h-4 !w-4 !text-[16px]" aria-hidden="true">replay</mat-icon>
                  <span>Cần ôn lại</span>
                </button>
                <button
                  type="button"
                  (click)="markCardStatus(true)"
                  class="inline-flex items-center gap-1.5 rounded-lg bg-emerald-700 px-3.5 py-2 text-xs font-semibold text-white hover:bg-emerald-800"
                >
                  <mat-icon class="!h-4 !w-4 !text-[16px]" aria-hidden="true">check</mat-icon>
                  <span>Đã thuộc (+10 XP)</span>
                </button>
              </div>
            </div>
          </div>
        </section>
      }

      <!-- TAB 2: QUIZ GAME -->
      @if (activeTab() === 'quiz') {
        <section class="frame-panel-strong mx-auto max-w-4xl rounded-xl p-5 sm:p-7">
          @if (!quizFinished()) {
            <div class="flex flex-wrap items-center justify-between gap-2 border-b border-[#0f3d7a]/15 pb-3 text-xs">
              <span class="font-medium text-[#1f64ba]">
                Câu <strong class="font-tabular text-[#0b2e5e]">{{ quizIndex() + 1 }}/{{ quizQuestions.length }}</strong>
                · {{ currentQuiz().topic }}
              </span>
              <span class="font-tabular font-semibold text-[#0b2e5e]">
                Đúng: {{ quizCorrect() }} · Chuỗi: {{ quizStreak() }}
              </span>
            </div>

            <div class="mt-3 h-2 w-full overflow-hidden rounded-full bg-sky-100">
              <div
                class="h-full bg-[#0b2e5e] transition-all duration-300"
                [style.width.%]="quizProgressPct()"
              ></div>
            </div>

            <h2 class="mt-5 text-lg font-bold leading-snug text-[#0b2e5e] sm:text-xl">
              {{ currentQuiz().prompt }}
            </h2>

            <div class="mt-5 grid gap-3">
              @for (opt of currentQuiz().options; track opt; let idx = $index) {
                <button
                  type="button"
                  [disabled]="quizSelectedIndex() !== null"
                  (click)="answerQuiz(idx)"
                  [class]="quizOptionClass(idx)"
                  class="flex items-start gap-3 rounded-xl border p-4 text-left text-sm transition-colors disabled:cursor-default"
                >
                  <span class="font-tabular flex h-6 w-6 shrink-0 items-center justify-center rounded-md border border-current text-xs font-bold">
                    {{ optionLetter(idx) }}
                  </span>
                  <span class="leading-relaxed">{{ opt }}</span>
                </button>
              }
            </div>

            @if (quizSelectedIndex() !== null) {
              <div
                [class]="quizSelectedIndex() === currentQuiz().correctIndex ? 'border-emerald-200 bg-emerald-50 text-emerald-950' : 'border-amber-200 bg-amber-50 text-amber-950'"
                class="mt-5 rounded-lg border p-4 text-sm leading-relaxed"
              >
                <p class="font-bold">
                  {{ quizSelectedIndex() === currentQuiz().correctIndex ? 'Chính xác! Rất vững kiến thức.' : 'Chưa đúng rồi, xem giải thích để nhớ chắc nhé:' }}
                </p>
                <p class="mt-1">{{ currentQuiz().explanation }}</p>
              </div>

              <div class="mt-5 flex justify-end">
                <button
                  type="button"
                  (click)="nextQuizQuestion()"
                  class="inline-flex items-center gap-1.5 rounded-lg bg-[#0b2e5e] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#164f98]"
                >
                  <span>{{ quizIndex() + 1 === quizQuestions.length ? 'Xem tổng kết' : 'Câu tiếp theo' }}</span>
                  <mat-icon class="!h-4 !w-4 !text-[18px]" aria-hidden="true">arrow_forward</mat-icon>
                </button>
              </div>
            }
          } @else {
            <!-- Quiz Summary -->
            <div class="py-4 text-center">
              <div class="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-[#0b2e5e] text-amber-300">
                <mat-icon class="!h-8 !w-8 !text-[32px]" aria-hidden="true">emoji_events</mat-icon>
              </div>
              <p class="mt-3 text-xs font-medium text-[#1f64ba]">
                Kết quả trò chơi trắc nghiệm · {{ quizResult().encouragement.tierLabel }}
              </p>
              <h2 class="mt-1 text-3xl font-bold text-[#0b2e5e]">
                <span class="font-tabular">{{ quizCorrect() }}/{{ quizQuestions.length }}</span> câu đúng ({{ quizResult().accuracy }}%)
              </h2>
              <p class="mt-2 text-sm font-semibold text-emerald-700">
                +{{ quizResult().xpEarned }} XP · Chuỗi cao nhất: {{ quizMaxStreak() }} câu
              </p>
              <p class="mx-auto mt-3 max-w-xl text-sm leading-relaxed text-slate-600">
                {{ quizResult().encouragement.message }}
              </p>
              <button
                type="button"
                (click)="restartQuiz()"
                class="mt-6 inline-flex items-center gap-2 rounded-lg bg-[#0b2e5e] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#164f98]"
              >
                <mat-icon class="!h-4 !w-4 !text-[18px]" aria-hidden="true">replay</mat-icon>
                <span>Chơi lại lượt mới</span>
              </button>
            </div>
          }
        </section>
      }

      <!-- TAB 3: PODCAST -->
      @if (activeTab() === 'podcast') {
        <section class="grid gap-6 lg:grid-cols-12">
          <!-- Episode List -->
          <div class="space-y-4 lg:col-span-5">
            <div class="overflow-hidden rounded-xl border-2 border-[#0f3d7a] bg-white">
              <img
                src="/images/podcast-studio.jpg"
                alt="Minh họa phòng thu Podcast Văn học 9"
                referrerpolicy="no-referrer"
                class="h-44 w-full object-cover"
              />
              <div class="p-4">
                <p class="text-xs font-medium text-[#1f64ba]">Podcast Văn học 9</p>
                <h2 class="mt-0.5 text-base font-bold text-[#0b2e5e]">
                  Cùng cô Minh Anh &amp; Gia Huy
                </h2>
                <p class="mt-1 text-xs leading-relaxed text-slate-600">
                  Mỗi tập dài khoảng 3 phút giúp em nắm gọn mẹo Đọc hiểu, cảm thụ thơ và lập luận NLXH.
                </p>
                <button
                  type="button"
                  (click)="scrollToStudentPodcastUpload()"
                  class="mt-3 inline-flex items-center gap-1.5 rounded-lg border border-[#0b2e5e] bg-[#eef5fd] px-3 py-1.5 text-xs font-semibold text-[#0b2e5e] transition-colors hover:bg-[#dbeafe]"
                >
                  <mat-icon class="!h-4 !w-4 !text-[16px]" aria-hidden="true">cloud_upload</mat-icon>
                  <span>Tải bài thu của học sinh lên</span>
                </button>
              </div>
            </div>

            <div class="space-y-2.5">
              @for (ep of episodes; track ep.id) {
                <button
                  type="button"
                  (click)="selectEpisode(ep)"
                  [class]="selectedEpisode().id === ep.id ? 'border-[#0b2e5e] bg-[#0b2e5e] text-white' : 'border-[#0f3d7a]/20 bg-white text-[#0b2e5e] hover:bg-[#eef5fd]'"
                  class="flex w-full flex-col rounded-xl border p-4 text-left transition-colors"
                >
                  <div class="flex items-center justify-between text-xs opacity-85">
                    <span>{{ ep.episodeNumber }} · {{ ep.topic }}</span>
                    <span class="font-tabular">{{ ep.durationLabel }}</span>
                  </div>
                  <p class="mt-1 text-sm font-bold leading-snug">{{ ep.title }}</p>
                  @if (progress.state().listenedPodcastIds.includes(ep.id)) {
                    <span
                      [class]="selectedEpisode().id === ep.id ? 'text-amber-300' : 'text-emerald-700'"
                      class="mt-1.5 text-xs font-semibold"
                    >
                      Đã nghe xong (+25 XP)
                    </span>
                  }
                </button>
              }
            </div>
          </div>

          <!-- Active Player & Transcript -->
          <div class="frame-panel-strong flex flex-col rounded-xl p-5 sm:p-6 lg:col-span-7">
            <p class="text-xs font-medium text-[#1f64ba]">
              {{ selectedEpisode().episodeNumber }} · {{ selectedEpisode().topic }} · {{ selectedEpisode().durationLabel }}
            </p>
            <h3 class="mt-1 text-xl font-bold text-[#0b2e5e]">
              {{ selectedEpisode().title }}
            </h3>
            <p class="mt-2 text-sm leading-relaxed text-slate-600">
              {{ selectedEpisode().summary }}
            </p>

            <!-- Audio Controls -->
            <div class="mt-4 flex flex-wrap items-center gap-2.5 rounded-xl border border-[#0f3d7a]/18 bg-[#f4f8fe] p-4">
              <button
                type="button"
                [disabled]="isGeneratingAudio()"
                (click)="playGeminiPodcast()"
                class="inline-flex shrink-0 items-center gap-2 whitespace-nowrap rounded-lg bg-[#0b2e5e] px-4 py-2.5 text-xs font-semibold text-white hover:bg-[#164f98] disabled:opacity-60"
              >
                <mat-icon
                  class="!h-4 !w-4 !text-[18px]"
                  [class.animate-spin]="isGeneratingAudio()"
                  aria-hidden="true"
                >
                  {{ isGeneratingAudio() ? 'progress_activity' : 'graphic_eq' }}
                </mat-icon>
                <span>
                  {{ isGeneratingAudio() ? 'Đang tạo audio đối thoại...' : 'Tạo & nghe giọng đọc AI' }}
                </span>
              </button>

              <button
                type="button"
                (click)="toggleBrowserSpeech()"
                class="inline-flex shrink-0 items-center gap-1.5 whitespace-nowrap rounded-lg border border-[#0f3d7a]/30 bg-white px-4 py-2.5 text-xs font-semibold text-[#0b2e5e] hover:bg-[#e5f0fc]"
              >
                <mat-icon class="!h-4 !w-4 !text-[18px]" aria-hidden="true">
                  {{ isBrowserSpeaking() ? 'stop' : 'record_voice_over' }}
                </mat-icon>
                <span>{{ isBrowserSpeaking() ? 'Dừng đọc' : 'Đọc bằng trình duyệt' }}</span>
              </button>

              <button
                type="button"
                (click)="markEpisodeDone()"
                class="inline-flex shrink-0 items-center gap-1.5 whitespace-nowrap rounded-lg border border-emerald-300 bg-emerald-50 px-3.5 py-2.5 text-xs font-semibold text-emerald-900 hover:bg-emerald-100"
              >
                <mat-icon class="!h-4 !w-4 !text-[16px]" aria-hidden="true">check_circle</mat-icon>
                <span>Đánh dấu đã nghe</span>
              </button>
            </div>

            @if (podcastError()) {
              <p role="alert" class="mt-3 rounded-lg border border-amber-200 bg-amber-50 px-3.5 py-2.5 text-xs text-amber-900">
                {{ podcastError() }}
              </p>
            }

            @if (audioSrc()) {
              <audio
                controls
                [src]="audioSrc()"
                (ended)="markEpisodeDone()"
                class="mt-4 w-full"
                aria-label="Trình phát audio Podcast"
              ></audio>
            }

            <!-- Key Takeaways -->
            <div class="mt-5 rounded-lg border border-[#0f3d7a]/15 bg-white p-4">
              <h4 class="text-xs font-bold text-[#0b2e5e]">Điểm nhấn cần ghi nhớ</h4>
              <ul class="mt-2 space-y-1 text-xs leading-relaxed text-slate-700">
                @for (item of selectedEpisode().keyTakeaways; track item) {
                  <li>• {{ item }}</li>
                }
              </ul>
            </div>

            <!-- Interactive Transcript -->
            <div class="mt-5 space-y-3">
              <h4 class="text-xs font-bold text-[#0b2e5e]">Kịch bản đối thoại</h4>
              @for (turn of selectedEpisode().turns; track $index) {
                <div
                  [class]="activeTurnIndex() === $index ? 'border-[#0b2e5e] bg-[#e5f0fc]' : 'border-[#0f3d7a]/12 bg-[#fbfdff]'"
                  class="rounded-lg border p-3.5 transition-colors"
                >
                  <p class="text-xs font-bold text-[#0b2e5e]">
                    {{ turn.speaker }}
                    <span class="font-normal text-slate-500"> · {{ turn.role }}</span>
                  </p>
                  <p class="mt-1 text-sm leading-relaxed text-slate-800">{{ turn.text }}</p>
                </div>
              }
            </div>
          </div>
        </section>

        <!-- Student Podcast Upload & Live Recording Studio -->
        <div class="mt-6">
          <app-student-podcast-panel />
        </div>
      }
    </div>
  `,
})
export class StudyHub implements OnDestroy {
  private readonly platformId = inject(PLATFORM_ID);
  private readonly isBrowser = isPlatformBrowser(this.platformId);
  private readonly aiTutor = inject(AiTutor);
  protected readonly progress = inject(ProgressStore);

  protected readonly activeTab = signal<StudyTab>('flashcard');

  // Flashcard state
  protected readonly allCards = FLASHCARDS;
  protected readonly cardCategories: string[] = [
    'all',
    ...Array.from(new Set(FLASHCARDS.map((c) => c.category))),
  ];
  protected readonly cardCategory = signal('all');
  protected readonly cardIndex = signal(0);
  protected readonly cardFlipped = signal(false);

  protected readonly filteredCards = computed<FlashcardItem[]>(() => {
    const cat = this.cardCategory();
    if (cat === 'all') return this.allCards;
    return this.allCards.filter((c) => c.category === cat);
  });

  protected readonly currentCard = computed<FlashcardItem>(() => {
    const list = this.filteredCards();
    const safeIdx = this.cardIndex() % Math.max(1, list.length);
    return list[safeIdx] ?? this.allCards[0];
  });

  protected readonly isCurrentCardMastered = computed(() =>
    this.progress.state().masteredFlashcardIds.includes(this.currentCard().id),
  );

  // Quiz state
  protected readonly quizQuestions = QUIZ_QUESTIONS;
  protected readonly quizIndex = signal(0);
  protected readonly quizSelectedIndex = signal<number | null>(null);
  protected readonly quizCorrect = signal(0);
  protected readonly quizStreak = signal(0);
  protected readonly quizMaxStreak = signal(0);
  protected readonly quizFinished = signal(false);

  protected readonly currentQuiz = computed(
    () => this.quizQuestions[this.quizIndex()] ?? this.quizQuestions[0],
  );
  protected readonly quizProgressPct = computed(() =>
    Math.round(((this.quizIndex() + 1) / this.quizQuestions.length) * 100),
  );
  protected readonly quizResult = computed(() =>
    calculateQuizScore(
      this.quizCorrect(),
      this.quizQuestions.length,
      this.quizMaxStreak(),
    ),
  );

  // Podcast state
  protected readonly episodes = PODCAST_EPISODES;
  protected readonly selectedEpisode = signal<PodcastEpisode>(PODCAST_EPISODES[0]);
  protected readonly isGeneratingAudio = signal(false);
  protected readonly podcastError = signal('');
  protected readonly audioSrc = signal('');
  protected readonly isBrowserSpeaking = signal(false);
  protected readonly activeTurnIndex = signal(-1);

  protected setTab(tab: StudyTab): void {
    this.activeTab.set(tab);
    if (tab !== 'podcast') this.stopBrowserSpeech();
  }

  protected countCardsInCategory(cat: string): number {
    if (cat === 'all') return this.allCards.length;
    return this.allCards.filter((c) => c.category === cat).length;
  }

  protected selectCardCategory(cat: string): void {
    this.cardCategory.set(cat);
    this.cardIndex.set(0);
    this.cardFlipped.set(false);
  }

  protected flipCard(): void {
    this.cardFlipped.update((v) => !v);
  }

  protected nextCard(): void {
    const len = this.filteredCards().length;
    this.cardIndex.update((i) => (i + 1) % len);
    this.cardFlipped.set(false);
  }

  protected prevCard(): void {
    const len = this.filteredCards().length;
    this.cardIndex.update((i) => (i - 1 + len) % len);
    this.cardFlipped.set(false);
  }

  protected markCardStatus(mastered: boolean): void {
    this.progress.markFlashcard(this.currentCard().id, mastered);
    this.nextCard();
  }

  protected optionLetter(idx: number): string {
    return ['A', 'B', 'C', 'D'][idx] ?? 'A';
  }

  protected quizOptionClass(idx: number): string {
    const chosen = this.quizSelectedIndex();
    const correct = this.currentQuiz().correctIndex;
    if (chosen === null) {
      return 'border-[#0f3d7a]/20 bg-white text-slate-800 hover:border-[#0b2e5e] hover:bg-[#f4f8fe]';
    }
    if (idx === correct) {
      return 'border-emerald-600 bg-emerald-50 text-emerald-950 font-semibold';
    }
    if (idx === chosen && chosen !== correct) {
      return 'border-rose-500 bg-rose-50 text-rose-900';
    }
    return 'border-slate-200 bg-slate-50 text-slate-400';
  }

  protected answerQuiz(idx: number): void {
    if (this.quizSelectedIndex() !== null) return;
    this.quizSelectedIndex.set(idx);
    if (idx === this.currentQuiz().correctIndex) {
      this.quizCorrect.update((v) => v + 1);
      this.quizStreak.update((v) => {
        const next = v + 1;
        this.quizMaxStreak.update((m) => Math.max(m, next));
        return next;
      });
    } else {
      this.quizStreak.set(0);
    }
  }

  protected nextQuizQuestion(): void {
    if (this.quizIndex() + 1 >= this.quizQuestions.length) {
      this.quizFinished.set(true);
      const res = this.quizResult();
      this.progress.recordQuizResult(res.accuracy, res.xpEarned);
      return;
    }
    this.quizIndex.update((i) => i + 1);
    this.quizSelectedIndex.set(null);
  }

  protected restartQuiz(): void {
    this.quizIndex.set(0);
    this.quizSelectedIndex.set(null);
    this.quizCorrect.set(0);
    this.quizStreak.set(0);
    this.quizMaxStreak.set(0);
    this.quizFinished.set(false);
  }

  protected selectEpisode(ep: PodcastEpisode): void {
    this.stopBrowserSpeech();
    this.selectedEpisode.set(ep);
    this.audioSrc.set('');
    this.podcastError.set('');
    this.activeTurnIndex.set(-1);
  }

  protected markEpisodeDone(): void {
    this.progress.markPodcastListened(this.selectedEpisode().id);
  }

  protected async playGeminiPodcast(): Promise<void> {
    this.stopBrowserSpeech();
    this.podcastError.set('');
    this.isGeneratingAudio.set(true);
    const ep = this.selectedEpisode();
    try {
      const res = await this.aiTutor.synthesizePodcastAudio(
        ep.id,
        ep.turns.map((t) => ({ speaker: t.speaker, text: t.text })),
      );
      this.audioSrc.set(`data:${res.mimeType};base64,${res.audioBase64}`);
      this.progress.markPodcastListened(ep.id);
    } catch (err) {
      this.podcastError.set(
        err instanceof Error
          ? err.message
          : 'Không thể tạo audio đối thoại lúc này. Em có thể dùng nút Đọc bằng trình duyệt.',
      );
    } finally {
      this.isGeneratingAudio.set(false);
    }
  }

  protected toggleBrowserSpeech(): void {
    if (!this.isBrowser || !('speechSynthesis' in window)) {
      this.podcastError.set('Trình duyệt hiện tại chưa hỗ trợ đọc văn bản thành tiếng.');
      return;
    }
    if (this.isBrowserSpeaking()) {
      this.stopBrowserSpeech();
      return;
    }

    const ep = this.selectedEpisode();
    this.podcastError.set('');
    this.isBrowserSpeaking.set(true);
    window.speechSynthesis.cancel();

    let i = 0;
    const speakNext = (): void => {
      if (!this.isBrowserSpeaking() || i >= ep.turns.length) {
        this.isBrowserSpeaking.set(false);
        this.activeTurnIndex.set(-1);
        if (i >= ep.turns.length) this.progress.markPodcastListened(ep.id);
        return;
      }
      const turn = ep.turns[i];
      this.activeTurnIndex.set(i);
      const utter = new SpeechSynthesisUtterance(`${turn.speaker}. ${turn.text}`);
      utter.lang = 'vi-VN';
      utter.rate = 0.98;
      utter.pitch = turn.speaker === 'Gia Huy' ? 0.92 : 1.05;
      utter.onend = () => {
        i += 1;
        speakNext();
      };
      utter.onerror = () => {
        this.isBrowserSpeaking.set(false);
        this.activeTurnIndex.set(-1);
      };
      window.speechSynthesis.speak(utter);
    };

    speakNext();
  }

  private stopBrowserSpeech(): void {
    if (this.isBrowser && 'speechSynthesis' in window) {
      window.speechSynthesis.cancel();
    }
    this.isBrowserSpeaking.set(false);
    this.activeTurnIndex.set(-1);
  }

  protected scrollToStudentPodcastUpload(): void {
    if (!this.isBrowser) return;
    document
      .getElementById('student-podcast-upload-section')
      ?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }

  ngOnDestroy(): void {
    this.stopBrowserSpeech();
  }
}
