import { ChangeDetectionStrategy, Component, computed, signal } from '@angular/core';
import { MatIconModule } from '@angular/material/icon';
import { RouterLink } from '@angular/router';
import { CURRICULUM_UNITS } from '../core/curriculum-data';
import type { LessonGenre } from '../core/models';

@Component({
  selector: 'app-curriculum',
  imports: [RouterLink, MatIconModule],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="space-y-6">
      <!-- Page Heading -->
      <section class="frame-panel rounded-xl p-6">
        <p class="text-xs font-medium text-[#1f64ba]">
          Khung chương trình ôn tập chi tiết · Ngữ văn 9 – Kết nối tri thức với cuộc sống
        </p>
        <h1 class="headline-balance mt-1.5 text-2xl font-bold text-[#0b2e5e] sm:text-3xl">
          Lộ trình 10 bài học theo chủ đề và thể loại
        </h1>
        <p class="mt-2 max-w-3xl text-sm leading-relaxed text-slate-600">
          Mỗi bài bám sát văn bản cốt lõi của sách giáo khoa và ghép cặp với một ngữ liệu ngoài chương trình có trích nguồn chính xác để rèn kĩ năng Đọc hiểu (6.0đ) và Viết (4.0đ).
        </p>

        <!-- Interactive Filter Controls -->
        <div class="mt-5 flex flex-wrap items-center gap-3">
          <div class="inline-flex items-center gap-1 rounded-lg border border-[#0f3d7a]/15 bg-[#eef5fd] p-1">
            <button
              type="button"
              (click)="setSemester('all')"
              [class]="semesterFilter() === 'all' ? 'rounded-md bg-[#0b2e5e] px-3 py-1.5 text-xs font-semibold text-white' : 'rounded-md px-3 py-1.5 text-xs font-medium text-[#0b2e5e] hover:bg-white/70'"
              class="shrink-0 whitespace-nowrap transition-colors"
            >
              Tất cả (10 bài)
            </button>
            <button
              type="button"
              (click)="setSemester(1)"
              [class]="semesterFilter() === 1 ? 'rounded-md bg-[#0b2e5e] px-3 py-1.5 text-xs font-semibold text-white' : 'rounded-md px-3 py-1.5 text-xs font-medium text-[#0b2e5e] hover:bg-white/70'"
              class="shrink-0 whitespace-nowrap transition-colors"
            >
              Học kì 1 (Bài 1–5)
            </button>
            <button
              type="button"
              (click)="setSemester(2)"
              [class]="semesterFilter() === 2 ? 'rounded-md bg-[#0b2e5e] px-3 py-1.5 text-xs font-semibold text-white' : 'rounded-md px-3 py-1.5 text-xs font-medium text-[#0b2e5e] hover:bg-white/70'"
              class="shrink-0 whitespace-nowrap transition-colors"
            >
              Học kì 2 (Bài 6–10)
            </button>
          </div>

          <label class="flex items-center gap-2 text-xs font-medium text-slate-700">
            <span>Thể loại:</span>
            <select
              [value]="genreFilter()"
              (change)="onGenreChange($event)"
              aria-label="Lọc theo thể loại văn học"
              class="rounded-lg border border-[#0f3d7a]/25 bg-white px-3 py-2 text-xs font-medium text-[#0b2e5e] focus-visible:outline-2 focus-visible:outline-[#0b2e5e]"
            >
              <option value="all">Tất cả thể loại</option>
              @for (g of genres; track g) {
                <option [value]="g">{{ g }}</option>
              }
            </select>
          </label>
        </div>
      </section>

      <!-- Curriculum Grid -->
      @if (filteredUnits().length === 0) {
        <div class="frame-panel rounded-xl p-8 text-center">
          <p class="text-sm font-medium text-slate-700">
            Chưa có bài học nào khớp với bộ lọc hiện tại.
          </p>
          <button
            type="button"
            (click)="resetFilters()"
            class="mt-3 inline-flex items-center gap-1.5 rounded-lg bg-[#0b2e5e] px-4 py-2 text-xs font-semibold text-white hover:bg-[#164f98]"
          >
            <mat-icon class="!h-4 !w-4 !text-[16px]" aria-hidden="true">refresh</mat-icon>
            <span>Hiện lại toàn bộ lộ trình</span>
          </button>
        </div>
      } @else {
        <div class="grid gap-5 lg:grid-cols-2">
          @for (unit of filteredUnits(); track unit.id) {
            <article class="frame-panel flex flex-col rounded-xl p-5 sm:p-6">
              <div class="flex flex-wrap items-baseline justify-between gap-2 border-b border-[#0f3d7a]/12 pb-3">
                <div>
                  <p class="text-xs font-medium text-[#1f64ba]">
                    Bài {{ unit.order }} · Học kì {{ unit.semester }} · {{ unit.genre }}
                  </p>
                  <h2 class="mt-0.5 text-lg font-bold text-[#0b2e5e]">{{ unit.title }}</h2>
                </div>
              </div>

              <div class="mt-4 space-y-3.5 text-sm">
                <div>
                  <p class="text-xs font-semibold text-slate-500">Văn bản chính trong SGK KNTT 9</p>
                  <ul class="mt-1 space-y-1 text-slate-700">
                    @for (txt of unit.coreTexts; track txt) {
                      <li>— {{ txt }}</li>
                    }
                  </ul>
                </div>

                <div>
                  <p class="text-xs font-semibold text-slate-500">Trọng tâm Đọc hiểu (Nhận biết 20% · Hiểu 30% · Vận dụng 10%)</p>
                  <ul class="mt-1 space-y-1 text-slate-700">
                    @for (focus of unit.readingFocus; track focus) {
                      <li>• {{ focus }}</li>
                    }
                  </ul>
                </div>

                <div class="frame-soft rounded-lg p-3.5">
                  <p class="text-xs font-semibold text-[#0b2e5e]">
                    Kĩ năng Viết (40% · 4.0đ)
                  </p>
                  <p class="mt-1 text-xs leading-relaxed text-slate-700">{{ unit.writingFocus }}</p>
                  <p class="mt-2 text-xs text-[#1f64ba]">
                    <span class="font-semibold">Ngữ liệu ghép cặp ngoài SGK:</span>
                    {{ unit.externalPairTitle }} — {{ unit.externalPairAuthor }}
                  </p>
                </div>
              </div>

              <div class="mt-5 flex flex-wrap items-center gap-2.5 pt-2">
                @if (unit.practiceReadingId) {
                  <a
                    [routerLink]="['/doc-hieu']"
                    [queryParams]="{ id: unit.practiceReadingId }"
                    class="inline-flex shrink-0 items-center gap-1.5 whitespace-nowrap rounded-lg bg-[#0b2e5e] px-3.5 py-2 text-xs font-semibold text-white hover:bg-[#164f98]"
                  >
                    <mat-icon class="!h-4 !w-4 !text-[16px]" aria-hidden="true">auto_stories</mat-icon>
                    <span>Luyện Đọc hiểu</span>
                  </a>
                }
                @if (unit.practiceWritingId) {
                  <a
                    [routerLink]="['/luyen-viet']"
                    [queryParams]="{ id: unit.practiceWritingId }"
                    class="inline-flex shrink-0 items-center gap-1.5 whitespace-nowrap rounded-lg border border-[#0f3d7a]/30 bg-white px-3.5 py-2 text-xs font-semibold text-[#0b2e5e] hover:bg-[#e5f0fc]"
                  >
                    <mat-icon class="!h-4 !w-4 !text-[16px]" aria-hidden="true">edit_note</mat-icon>
                    <span>Sơ đồ tư duy Viết</span>
                  </a>
                }
              </div>
            </article>
          }
        </div>
      }
    </div>
  `,
})
export class Curriculum {
  protected readonly semesterFilter = signal<'all' | 1 | 2>('all');
  protected readonly genreFilter = signal<string>('all');

  protected readonly genres: LessonGenre[] = Array.from(
    new Set(CURRICULUM_UNITS.map((u) => u.genre)),
  );

  protected readonly filteredUnits = computed(() => {
    const sem = this.semesterFilter();
    const genre = this.genreFilter();
    return CURRICULUM_UNITS.filter((unit) => {
      const matchSem = sem === 'all' || unit.semester === sem;
      const matchGenre = genre === 'all' || unit.genre === genre;
      return matchSem && matchGenre;
    });
  });

  protected setSemester(value: 'all' | 1 | 2): void {
    this.semesterFilter.set(value);
  }

  protected onGenreChange(event: Event): void {
    const target = event.target as HTMLSelectElement;
    this.genreFilter.set(target.value);
  }

  protected resetFilters(): void {
    this.semesterFilter.set('all');
    this.genreFilter.set('all');
  }
}
