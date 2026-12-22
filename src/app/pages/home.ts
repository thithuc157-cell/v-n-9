import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { MatIconModule } from '@angular/material/icon';
import { RouterLink } from '@angular/router';
import { CURRICULUM_UNITS, READING_PASSAGES } from '../core/curriculum-data';
import { ProgressStore } from '../core/progress-store';

@Component({
  selector: 'app-home',
  imports: [RouterLink, MatIconModule],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="space-y-8">
      <!-- Hero Split Section -->
      <section class="grid items-stretch gap-6 lg:grid-cols-12">
        <div
          class="frame-panel flex flex-col justify-between rounded-xl p-6 sm:p-8 lg:col-span-7"
        >
          <div>
            <p class="text-xs font-medium text-[#1f64ba]">
              Ngữ văn lớp 9 · Bộ sách Kết nối tri thức với cuộc sống · Dành cho học sinh 14–15 tuổi
            </p>
            <h1
              class="headline-balance mt-3 text-3xl font-bold leading-tight tracking-tight text-[#0b2e5e] sm:text-4xl lg:text-[42px]"
            >
              Ôn luyện Đọc hiểu &amp; Viết văn thật vững, tự tin bước vào lớp 10
            </h1>
            <p class="mt-4 max-w-2xl text-[15px] leading-relaxed text-slate-600 sm:text-base">
              Luyện trọn vẹn theo ma trận điểm chuẩn: Đọc hiểu ngữ liệu ngoài sách giáo khoa có trích nguồn rõ ràng, sơ đồ tư duy viết bài theo từng thể loại, flashcard, quiz, podcast và chấm chữa lỗi diễn đạt để em sửa bài nâng điểm ngay.
            </p>

            <div class="mt-6 flex flex-wrap items-center gap-3">
              <a
                routerLink="/doc-hieu"
                class="inline-flex shrink-0 items-center gap-2 whitespace-nowrap rounded-lg bg-[#0b2e5e] px-5 py-3 text-sm font-semibold text-white transition-colors hover:bg-[#164f98] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0b2e5e]"
              >
                <mat-icon class="!h-5 !w-5 !text-[20px]" aria-hidden="true">auto_stories</mat-icon>
                <span>Bắt đầu luyện Đọc hiểu</span>
              </a>
              <a
                routerLink="/lo-trinh"
                class="inline-flex shrink-0 items-center gap-1.5 whitespace-nowrap rounded-lg border border-[#0f3d7a]/30 bg-white px-4 py-3 text-sm font-semibold text-[#0b2e5e] transition-colors hover:bg-[#e5f0fc] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0b2e5e]"
              >
                <mat-icon class="!h-5 !w-5 !text-[20px]" aria-hidden="true">map</mat-icon>
                <span>Xem khung chương trình</span>
              </a>
            </div>
          </div>

          <div
            class="mt-7 grid grid-cols-2 gap-x-4 gap-y-2 border-t border-[#0f3d7a]/12 pt-4 text-xs text-slate-600 sm:flex sm:flex-wrap sm:items-center sm:gap-x-5"
          >
            <span>Cấp độ hiện tại: <strong class="text-[#0b2e5e]">{{ progress.levelInfo().title }}</strong></span>
            <span class="hidden sm:inline" aria-hidden="true">·</span>
            <span>Điểm thưởng: <strong class="font-tabular text-[#0b2e5e]">{{ progress.state().xp }} XP</strong></span>
            <span class="hidden sm:inline" aria-hidden="true">·</span>
            <span>Huy hiệu: <strong class="font-tabular text-[#0b2e5e]">{{ progress.unlockedBadgeCount() }}/8</strong></span>
            <span class="hidden sm:inline" aria-hidden="true">·</span>
            <span>Chuỗi học: <strong class="font-tabular text-[#0b2e5e]">{{ progress.state().streakDays }} ngày</strong></span>
          </div>
        </div>

        <!-- Hero Visual Frame -->
        <div
          class="relative min-h-[260px] overflow-hidden rounded-xl border-2 border-[#0f3d7a] bg-gradient-to-br from-[#e5f0fc] to-[#cfe2fa] lg:col-span-5"
        >
          <img
            src="/images/hero-study.jpg"
            alt="Minh họa góc học tập Ngữ văn lớp 9 với sách mở, bút máy và sơ đồ tư duy"
            referrerpolicy="no-referrer"
            class="h-full w-full object-cover"
          />
          <div
            class="absolute inset-x-0 bottom-0 bg-gradient-to-t from-[#071e3f]/95 via-[#071e3f]/70 to-transparent px-5 pb-5 pt-12 text-white"
          >
            <p class="text-xs font-medium text-sky-200">Luyện tập mỗi ngày · Tiến bộ rõ rệt</p>
            <p class="mt-1 text-sm font-semibold">
              {{ passageCount }} ngữ liệu ngoài SGK · 4 dạng sơ đồ tư duy viết bài
            </p>
          </div>
        </div>
      </section>

      <!-- Full-width 4-column Blueprint Strip -->
      <section aria-label="Cấu trúc ma trận điểm Ngữ văn 9">
        <div class="mb-3 flex flex-wrap items-baseline justify-between gap-2">
          <h2 class="text-lg font-bold text-[#0b2e5e]">
            Cấu trúc ma trận rèn luyện (10.0 điểm)
          </h2>
          <span class="text-xs text-slate-600">Đọc hiểu 60% (6.0đ) · Viết 40% (4.0đ)</span>
        </div>

        <div class="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <div class="frame-panel rounded-xl p-5">
            <p class="text-xs font-medium text-[#1f64ba]">Đọc hiểu · Mức 1</p>
            <div class="mt-2 flex items-baseline gap-2">
              <span class="font-tabular text-3xl font-bold text-[#0b2e5e]">20%</span>
              <span class="font-tabular text-sm font-medium text-slate-500">2.0đ</span>
            </div>
            <h3 class="mt-2 text-sm font-semibold text-[#0b2e5e]">Nhận biết</h3>
            <p class="mt-1 text-xs leading-relaxed text-slate-600">
              Thể thơ, ngôi kể, phương thức biểu đạt, từ láy, biện pháp tu từ, yếu tố kì ảo/hiện thực.
            </p>
          </div>

          <div class="frame-panel rounded-xl p-5">
            <p class="text-xs font-medium text-[#1f64ba]">Đọc hiểu · Mức 2</p>
            <div class="mt-2 flex items-baseline gap-2">
              <span class="font-tabular text-3xl font-bold text-[#0b2e5e]">30%</span>
              <span class="font-tabular text-sm font-medium text-slate-500">3.0đ</span>
            </div>
            <h3 class="mt-2 text-sm font-semibold text-[#0b2e5e]">Hiểu văn bản</h3>
            <p class="mt-1 text-xs leading-relaxed text-slate-600">
              Phân tích tác dụng nghệ thuật &amp; nội dung, lí giải tâm lí nhân vật và ý nghĩa câu văn.
            </p>
          </div>

          <div class="frame-panel rounded-xl p-5">
            <p class="text-xs font-medium text-[#1f64ba]">Đọc hiểu · Mức 3</p>
            <div class="mt-2 flex items-baseline gap-2">
              <span class="font-tabular text-3xl font-bold text-[#0b2e5e]">10%</span>
              <span class="font-tabular text-sm font-medium text-slate-500">1.0đ</span>
            </div>
            <h3 class="mt-2 text-sm font-semibold text-[#0b2e5e]">Vận dụng</h3>
            <p class="mt-1 text-xs leading-relaxed text-slate-600">
              Rút thông điệp sống, đề xuất giải pháp thực tế của bản thân gắn với đời sống.
            </p>
          </div>

          <div class="frame-panel-strong rounded-xl p-5">
            <p class="text-xs font-medium text-[#1f64ba]">Tập làm văn</p>
            <div class="mt-2 flex items-baseline gap-2">
              <span class="font-tabular text-3xl font-bold text-[#0b2e5e]">40%</span>
              <span class="font-tabular text-sm font-medium text-slate-500">4.0đ</span>
            </div>
            <h3 class="mt-2 text-sm font-semibold text-[#0b2e5e]">Kĩ năng Viết</h3>
            <p class="mt-1 text-xs leading-relaxed text-slate-600">
              NLVH (truyện, thơ) và NLXH về quan hệ con người với con người, con người với thiên nhiên.
            </p>
          </div>
        </div>
      </section>

      <!-- Three Learning Activities -->
      <section aria-label="Hoạt động học tập chính">
        <h2 class="mb-3 text-lg font-bold text-[#0b2e5e]">Không gian học tập tương tác</h2>
        <div class="grid gap-5 md:grid-cols-3">
          <article class="frame-panel flex flex-col overflow-hidden rounded-xl">
            <div class="h-40 w-full overflow-hidden bg-[#0b2e5e]">
              <img
                src="/images/genre-poetry.jpg"
                alt="Minh họa ánh trăng soi mặt hồ và lũy tre cho phần Đọc hiểu thơ"
                referrerpolicy="no-referrer"
                class="h-full w-full scale-[1.12] object-cover"
              />
            </div>
            <div class="flex flex-1 flex-col p-5">
              <p class="text-xs text-slate-500">Đọc hiểu · 6.0đ</p>
              <h3 class="mt-1 text-base font-bold text-[#0b2e5e]">
                Ngữ liệu ngoài SGK &amp; chấm sửa lỗi
              </h3>
              <p class="mt-2 flex-1 text-sm leading-relaxed text-slate-600">
                Đọc văn bản có trích nguồn đầy đủ, gõ câu trả lời từng mức độ, xem lỗi diễn đạt và gửi lại để nâng điểm.
              </p>
              <a
                routerLink="/doc-hieu"
                class="mt-4 inline-flex w-fit items-center gap-1.5 text-sm font-semibold text-[#0b2e5e] hover:text-[#1f64ba]"
              >
                <mat-icon class="!h-4 !w-4 !text-[18px]" aria-hidden="true">arrow_forward</mat-icon>
                <span>Mở bài Đọc hiểu</span>
              </a>
            </div>
          </article>

          <article class="frame-panel flex flex-col overflow-hidden rounded-xl">
            <div class="h-40 w-full overflow-hidden bg-emerald-50">
              <img
                src="/images/genre-earth.jpg"
                alt="Minh họa đồi bậc thang và dòng sông xanh cho phần Luyện viết NLXH"
                referrerpolicy="no-referrer"
                class="h-full w-full object-cover"
              />
            </div>
            <div class="flex flex-1 flex-col p-5">
              <p class="text-xs text-slate-500">Luyện viết · 4.0đ</p>
              <h3 class="mt-1 text-base font-bold text-[#0b2e5e]">
                Sơ đồ tư duy Mở · Thân · Kết
              </h3>
              <p class="mt-2 flex-1 text-sm leading-relaxed text-slate-600">
                Lập dàn ý trực quan theo 4 dạng bài NLVH và NLXH, đối chiếu bài mẫu đầy đủ rồi thực hành viết ngay.
              </p>
              <a
                routerLink="/luyen-viet"
                class="mt-4 inline-flex w-fit items-center gap-1.5 text-sm font-semibold text-[#0b2e5e] hover:text-[#1f64ba]"
              >
                <mat-icon class="!h-4 !w-4 !text-[18px]" aria-hidden="true">arrow_forward</mat-icon>
                <span>Mở Sơ đồ tư duy</span>
              </a>
            </div>
          </article>

          <article class="frame-panel flex flex-col overflow-hidden rounded-xl">
            <div class="h-40 w-full overflow-hidden bg-sky-50">
              <img
                src="/images/podcast-studio.jpg"
                alt="Minh họa hai micro thu podcast và chồng sách văn học"
                referrerpolicy="no-referrer"
                class="h-full w-full object-cover"
              />
            </div>
            <div class="flex flex-1 flex-col p-5">
              <p class="text-xs text-slate-500">Ôn tập linh hoạt</p>
              <h3 class="mt-1 text-base font-bold text-[#0b2e5e]">
                Flashcard · Quiz · Podcast
              </h3>
              <p class="mt-2 flex-1 text-sm leading-relaxed text-slate-600">
                Ghi nhớ nhanh đặc trưng thể loại bằng thẻ lật, thử sức trò chơi trắc nghiệm và nghe đối thoại Podcast ngắn.
              </p>
              <a
                routerLink="/on-tap"
                class="mt-4 inline-flex w-fit items-center gap-1.5 text-sm font-semibold text-[#0b2e5e] hover:text-[#1f64ba]"
              >
                <mat-icon class="!h-4 !w-4 !text-[18px]" aria-hidden="true">arrow_forward</mat-icon>
                <span>Vào kho Ôn tập</span>
              </a>
            </div>
          </article>
        </div>
      </section>

      <!-- Adaptive Recommendations + Curriculum Snapshot -->
      <section class="grid gap-6 lg:grid-cols-12">
        <div class="frame-panel rounded-xl p-5 sm:p-6 lg:col-span-6">
          <div class="flex items-center justify-between gap-2">
            <h2 class="text-lg font-bold text-[#0b2e5e]">Gợi ý ôn tập dành cho em</h2>
            <a routerLink="/tien-do" class="text-xs font-semibold text-[#1f64ba] hover:underline">
              Xem tiến độ đầy đủ
            </a>
          </div>
          <div class="mt-4 divide-y divide-slate-200">
            @for (rec of progress.recommendations(); track rec.id) {
              <div class="flex flex-col gap-3 py-3.5 first:pt-0 last:pb-0 sm:flex-row sm:items-center sm:justify-between">
                <div>
                  <p class="text-sm font-semibold text-[#0b2e5e]">{{ rec.skillLabel }}</p>
                  <p class="mt-0.5 text-xs leading-relaxed text-slate-600">{{ rec.reason }}</p>
                </div>
                <a
                  [routerLink]="rec.route"
                  class="inline-flex shrink-0 items-center gap-1 whitespace-nowrap rounded-lg border border-[#0f3d7a]/25 px-3 py-2 text-xs font-semibold text-[#0b2e5e] transition-colors hover:bg-[#e5f0fc]"
                >
                  <span>{{ rec.actionLabel }}</span>
                </a>
              </div>
            }
          </div>
        </div>

        <div class="frame-panel rounded-xl p-5 sm:p-6 lg:col-span-6">
          <div class="flex items-center justify-between gap-2">
            <h2 class="text-lg font-bold text-[#0b2e5e]">Khung chương trình KNTT 9</h2>
            <a routerLink="/lo-trinh" class="text-xs font-semibold text-[#1f64ba] hover:underline">
              Tất cả {{ totalUnits }} bài học
            </a>
          </div>
          <div class="mt-4 divide-y divide-slate-200">
            @for (unit of featuredUnits; track unit.id) {
              <div class="flex items-start justify-between gap-4 py-3 first:pt-0 last:pb-0">
                <div>
                  <p class="text-xs text-slate-500">
                    Bài {{ unit.order }} · Học kì {{ unit.semester }} · {{ unit.genre }}
                  </p>
                  <p class="mt-0.5 text-sm font-semibold text-[#0b2e5e]">{{ unit.title }}</p>
                  <p class="mt-0.5 text-xs text-slate-600">
                    Luyện mở rộng: {{ unit.externalPairTitle }}
                  </p>
                </div>
                <a
                  [routerLink]="unit.practiceReadingId ? '/doc-hieu' : '/luyen-viet'"
                  [queryParams]="unit.practiceReadingId ? { id: unit.practiceReadingId } : { id: unit.practiceWritingId }"
                  class="shrink-0 whitespace-nowrap rounded-lg bg-[#eef5fd] px-3 py-1.5 text-xs font-semibold text-[#0b2e5e] hover:bg-[#dbeafe]"
                >
                  Luyện tập
                </a>
              </div>
            }
          </div>
        </div>
      </section>
    </div>
  `,
})
export class Home {
  protected readonly progress = inject(ProgressStore);
  protected readonly passageCount = READING_PASSAGES.length;
  protected readonly totalUnits = CURRICULUM_UNITS.length;
  protected readonly featuredUnits = CURRICULUM_UNITS.slice(0, 4);
}
