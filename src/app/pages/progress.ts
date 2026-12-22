import { ChangeDetectionStrategy, Component, inject, signal } from '@angular/core';
import { FormControl, ReactiveFormsModule } from '@angular/forms';
import { MatIconModule } from '@angular/material/icon';
import { RouterLink } from '@angular/router';
import { FLASHCARDS } from '../core/curriculum-data';
import { ProgressStore } from '../core/progress-store';

@Component({
  selector: 'app-progress',
  imports: [ReactiveFormsModule, RouterLink, MatIconModule],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="space-y-6">
      <!-- Profile & Level Card -->
      <section class="frame-panel-strong rounded-xl p-5 sm:p-6">
        <div class="flex flex-col gap-5 lg:flex-row lg:items-center lg:justify-between">
          <div>
            <p class="text-xs font-medium text-[#1f64ba]">
              Hồ sơ học tập · Cấp độ {{ progress.levelInfo().level }}
            </p>
            <h1 class="mt-1 text-2xl font-bold text-[#0b2e5e] sm:text-3xl">
              {{ progress.state().studentName }} — {{ progress.levelInfo().title }}
            </h1>
            <div class="mt-3 flex flex-wrap items-center gap-2">
              <label for="student-name" class="sr-only">Tên hiển thị học sinh</label>
              <input
                id="student-name"
                type="text"
                [formControl]="nameControl"
                placeholder="Nhập tên của em..."
                class="rounded-lg border border-[#0f3d7a]/25 bg-white px-3 py-1.5 text-sm text-slate-800 focus:border-[#0b2e5e] focus:outline-none"
              />
              <button
                type="button"
                (click)="saveName()"
                class="inline-flex items-center gap-1 rounded-lg bg-[#0b2e5e] px-3 py-1.5 text-xs font-semibold text-white hover:bg-[#164f98]"
              >
                <mat-icon class="!h-4 !w-4 !text-[16px]" aria-hidden="true">save</mat-icon>
                <span>Lưu tên</span>
              </button>
              @if (nameSaved()) {
                <span class="text-xs font-medium text-emerald-700">Đã lưu!</span>
              }
            </div>
          </div>

          <div class="grid grid-cols-3 gap-3 sm:min-w-[360px]">
            <div class="frame-soft rounded-lg p-3 text-center">
              <p class="whitespace-nowrap text-xs text-slate-600">Điểm XP</p>
              <p class="font-tabular mt-1 whitespace-nowrap text-xl font-bold text-[#0b2e5e] sm:text-2xl">{{ progress.state().xp }}</p>
            </div>
            <div class="frame-soft rounded-lg p-3 text-center">
              <p class="whitespace-nowrap text-xs text-slate-600">Chuỗi học</p>
              <p class="font-tabular mt-1 whitespace-nowrap text-xl font-bold text-[#0b2e5e] sm:text-2xl">{{ progress.state().streakDays }} ngày</p>
            </div>
            <div class="frame-soft rounded-lg p-3 text-center">
              <p class="whitespace-nowrap text-xs text-slate-600">Huy hiệu</p>
              <p class="font-tabular mt-1 whitespace-nowrap text-xl font-bold text-[#0b2e5e] sm:text-2xl">{{ progress.unlockedBadgeCount() }}/{{ progress.badges().length }}</p>
            </div>
          </div>
        </div>

        <!-- Level XP Bar -->
        <div class="mt-5">
          <div class="flex items-center justify-between text-xs text-slate-600">
            <span>Tiến trình lên cấp tiếp theo</span>
            <span class="font-tabular font-semibold text-[#0b2e5e]">
              {{ progress.levelInfo().currentXp }} / {{ progress.levelInfo().nextXp }} XP ({{ progress.levelInfo().percentToNext }}%)
            </span>
          </div>
          <div class="mt-1.5 h-2.5 w-full overflow-hidden rounded-full bg-sky-100">
            <div
              class="h-full bg-[#0b2e5e] transition-all duration-300"
              [style.width.%]="progress.levelInfo().percentToNext"
            ></div>
          </div>
        </div>
      </section>

      <!-- 4-Skill Blueprint Mastery -->
      <section class="frame-panel rounded-xl p-5 sm:p-6">
        <div class="flex flex-wrap items-baseline justify-between gap-2">
          <div>
            <h2 class="text-lg font-bold text-[#0b2e5e]">
              Mức độ thành thạo theo ma trận chuẩn (10.0đ)
            </h2>
            <p class="text-xs text-slate-600">
              Theo dõi sát 4 mảng kĩ năng từ các bài Đọc hiểu &amp; Luyện viết em đã nộp.
            </p>
          </div>
          <span class="font-tabular text-sm font-bold text-[#0b2e5e]">
            Điểm ước tính: {{ progress.mastery().overallOutOf10 }}/10đ
          </span>
        </div>

        <div class="mt-5 grid gap-4 md:grid-cols-2">
          <div class="frame-soft rounded-lg p-4">
            <div class="flex justify-between text-sm font-semibold text-[#0b2e5e]">
              <span>Nhận biết (20% · 2.0đ)</span>
              <span class="font-tabular">{{ progress.mastery().nhanBietPct }}%</span>
            </div>
            <div class="mt-2 h-2.5 w-full overflow-hidden rounded-full bg-white">
              <div class="h-full bg-[#1f64ba]" [style.width.%]="progress.mastery().nhanBietPct"></div>
            </div>
          </div>

          <div class="frame-soft rounded-lg p-4">
            <div class="flex justify-between text-sm font-semibold text-[#0b2e5e]">
              <span>Hiểu văn bản (30% · 3.0đ)</span>
              <span class="font-tabular">{{ progress.mastery().hieuPct }}%</span>
            </div>
            <div class="mt-2 h-2.5 w-full overflow-hidden rounded-full bg-white">
              <div class="h-full bg-[#0f3d7a]" [style.width.%]="progress.mastery().hieuPct"></div>
            </div>
          </div>

          <div class="frame-soft rounded-lg p-4">
            <div class="flex justify-between text-sm font-semibold text-[#0b2e5e]">
              <span>Vận dụng (10% · 1.0đ)</span>
              <span class="font-tabular">{{ progress.mastery().vanDungPct }}%</span>
            </div>
            <div class="mt-2 h-2.5 w-full overflow-hidden rounded-full bg-white">
              <div class="h-full bg-emerald-600" [style.width.%]="progress.mastery().vanDungPct"></div>
            </div>
          </div>

          <div class="frame-soft rounded-lg p-4">
            <div class="flex justify-between text-sm font-semibold text-[#0b2e5e]">
              <span>Kĩ năng Viết (40% · 4.0đ)</span>
              <span class="font-tabular">{{ progress.mastery().vietPct }}%</span>
            </div>
            <div class="mt-2 h-2.5 w-full overflow-hidden rounded-full bg-white">
              <div class="h-full bg-amber-500" [style.width.%]="progress.mastery().vietPct"></div>
            </div>
          </div>
        </div>

        <div class="mt-4 flex flex-wrap gap-x-6 gap-y-2 border-t border-[#0f3d7a]/12 pt-3 text-xs text-slate-600">
          <span>Flashcard đã thuộc: <strong class="font-tabular text-[#0b2e5e]">{{ progress.state().masteredFlashcardIds.length }}/{{ totalFlashcards }}</strong></span>
          <span>Quiz cao nhất: <strong class="font-tabular text-[#0b2e5e]">{{ progress.state().quizBestAccuracy }}%</strong></span>
          <span>Podcast đã nghe: <strong class="font-tabular text-[#0b2e5e]">{{ progress.state().listenedPodcastIds.length }}/3</strong></span>
          <span>Lần sửa bài nâng điểm: <strong class="font-tabular text-[#0b2e5e]">{{ progress.state().completedRevisionCount }}</strong></span>
        </div>
      </section>

      <!-- Badges Grid -->
      <section class="frame-panel rounded-xl p-5 sm:p-6">
        <h2 class="text-lg font-bold text-[#0b2e5e]">Hệ thống huy hiệu khích lệ</h2>
        <div class="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          @for (badge of progress.badges(); track badge.id) {
            <div
              [class]="badge.unlocked ? 'border-[#0b2e5e] bg-[#eef5fd]' : 'border-slate-200 bg-slate-50 opacity-80'"
              class="flex flex-col justify-between rounded-xl border p-4"
            >
              <div>
                <div class="flex items-center justify-between">
                  <mat-icon
                    [class]="badge.unlocked ? 'text-[#0b2e5e]' : 'text-slate-400'"
                    class="!h-7 !w-7 !text-[28px]"
                    aria-hidden="true"
                  >
                    {{ badge.icon }}
                  </mat-icon>
                  <span
                    [class]="badge.unlocked ? 'text-emerald-700' : 'text-slate-500'"
                    class="text-xs font-semibold"
                  >
                    {{ badge.unlocked ? 'Đã mở khóa' : 'Chưa đạt' }}
                  </span>
                </div>
                <h3 class="mt-3 text-sm font-bold text-[#0b2e5e]">{{ badge.title }}</h3>
                <p class="mt-1 text-xs leading-relaxed text-slate-600">{{ badge.description }}</p>
              </div>
              <p class="font-tabular mt-3 text-xs font-semibold text-[#1f64ba]">
                {{ badge.progressLabel }}
              </p>
            </div>
          }
        </div>
      </section>

      <!-- Recommendations & Submission History -->
      <section class="grid gap-6 lg:grid-cols-12">
        <div class="frame-panel rounded-xl p-5 sm:p-6 lg:col-span-5">
          <h2 class="text-lg font-bold text-[#0b2e5e]">Gợi ý ôn tập tiếp theo</h2>
          <div class="mt-4 divide-y divide-slate-200">
            @for (rec of progress.recommendations(); track rec.id) {
              <div class="py-3.5 first:pt-0 last:pb-0">
                <p class="text-sm font-semibold text-[#0b2e5e]">{{ rec.skillLabel }}</p>
                <p class="mt-1 text-xs leading-relaxed text-slate-600">{{ rec.reason }}</p>
                <a
                  [routerLink]="rec.route"
                  class="mt-2 inline-flex items-center gap-1 text-xs font-semibold text-[#1f64ba] hover:underline"
                >
                  <span>{{ rec.actionLabel }}</span>
                  <mat-icon class="!h-3.5 !w-3.5 !text-[14px]" aria-hidden="true">arrow_forward</mat-icon>
                </a>
              </div>
            }
          </div>
        </div>

        <div class="frame-panel rounded-xl p-5 sm:p-6 lg:col-span-7">
          <div class="flex flex-wrap items-center justify-between gap-2">
            <h2 class="text-lg font-bold text-[#0b2e5e]">Lịch sử làm bài &amp; sửa lỗi</h2>
            @if (!confirmReset()) {
              <button
                type="button"
                (click)="confirmReset.set(true)"
                class="text-xs font-medium text-rose-700 hover:underline"
              >
                Đặt lại dữ liệu học tập
              </button>
            } @else {
              <div class="flex items-center gap-2 text-xs">
                <span class="text-rose-800">Xác nhận xóa tiến độ?</span>
                <button
                  type="button"
                  (click)="resetAll()"
                  class="rounded bg-rose-700 px-2.5 py-1 font-semibold text-white"
                >
                  Đồng ý
                </button>
                <button
                  type="button"
                  (click)="confirmReset.set(false)"
                  class="rounded border border-slate-300 px-2.5 py-1 text-slate-700"
                >
                  Hủy
                </button>
              </div>
            }
          </div>

          @if (progress.state().submissions.length === 0) {
            <div class="mt-4 rounded-lg border border-dashed border-[#0f3d7a]/25 bg-[#f4f8fe] p-6 text-center">
              <p class="text-sm text-slate-600">
                Em chưa gửi bài Đọc hiểu hoặc Luyện viết nào. Hãy làm bài đầu tiên để xem biểu đồ điểm và lời khen tại đây nhé!
              </p>
              <a
                routerLink="/doc-hieu"
                class="mt-3 inline-flex items-center gap-1.5 rounded-lg bg-[#0b2e5e] px-4 py-2 text-xs font-semibold text-white hover:bg-[#164f98]"
              >
                <mat-icon class="!h-4 !w-4 !text-[16px]" aria-hidden="true">auto_stories</mat-icon>
                <span>Làm bài Đọc hiểu đầu tiên</span>
              </a>
            </div>
          } @else {
            <div class="mt-4 overflow-x-auto">
              <table class="w-full min-w-[460px] text-left text-xs">
                <thead class="border-b border-[#0f3d7a]/15 text-slate-500">
                  <tr>
                    <th class="py-2 pr-3 font-semibold">Bài tập</th>
                    <th class="py-2 pr-3 font-semibold">Loại</th>
                    <th class="py-2 pr-3 font-semibold">Lần nộp</th>
                    <th class="py-2 pr-3 font-semibold">Điểm</th>
                    <th class="py-2 font-semibold">Đánh giá</th>
                  </tr>
                </thead>
                <tbody class="divide-y divide-slate-200 text-slate-700">
                  @for (sub of progress.state().submissions; track sub.id) {
                    <tr>
                      <td class="py-2.5 pr-3 font-semibold text-[#0b2e5e]">{{ sub.targetTitle }}</td>
                      <td class="py-2.5 pr-3">{{ sub.mode === 'reading' ? 'Đọc hiểu' : 'Viết' }}</td>
                      <td class="font-tabular py-2.5 pr-3">Lần {{ sub.attempt }}</td>
                      <td class="font-tabular py-2.5 pr-3 font-semibold text-[#0b2e5e]">
                        {{ sub.totalScore }}/{{ sub.maxScore }}đ
                        @if (sub.improvedBy && sub.improvedBy > 0) {
                          <span class="ml-1 text-emerald-700">(+{{ sub.improvedBy }})</span>
                        }
                      </td>
                      <td class="py-2.5">{{ sub.summaryNote }}</td>
                    </tr>
                  }
                </tbody>
              </table>
            </div>
          }
        </div>
      </section>
    </div>
  `,
})
export class Progress {
  protected readonly progress = inject(ProgressStore);
  protected readonly totalFlashcards = FLASHCARDS.length;
  protected readonly nameControl = new FormControl(
    this.progress.state().studentName,
    { nonNullable: true },
  );
  protected readonly nameSaved = signal(false);
  protected readonly confirmReset = signal(false);

  protected saveName(): void {
    this.progress.updateStudentName(this.nameControl.value);
    this.nameSaved.set(true);
    setTimeout(() => this.nameSaved.set(false), 2000);
  }

  protected resetAll(): void {
    this.progress.resetProgress();
    this.nameControl.setValue(this.progress.state().studentName);
    this.confirmReset.set(false);
  }
}
