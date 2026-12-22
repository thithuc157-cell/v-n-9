import { ChangeDetectionStrategy, Component, input, output } from '@angular/core';
import { MatIconModule } from '@angular/material/icon';
import type { EvaluationFeedback } from '../core/models';

@Component({
  selector: 'app-feedback-panel',
  imports: [MatIconModule],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <section
      aria-label="Kết quả chấm và góp ý chỉnh sửa"
      class="frame-panel-strong mt-6 rounded-xl p-5 sm:p-6"
    >
      <!-- Header Score Row -->
      <div class="flex flex-col gap-4 border-b border-[#0f3d7a]/15 pb-5 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <p class="text-xs font-medium text-[#1f64ba]">
            Kết quả chấm chữa · Lần nộp {{ attempt() }}
            @if (xpEarned() > 0) {
              <span aria-hidden="true"> · </span>
              <span class="font-semibold text-emerald-700">+{{ xpEarned() }} XP</span>
            }
          </p>
          <h3 class="mt-1 text-xl font-bold text-[#0b2e5e]">
            Mức độ: {{ feedback().tierLabel }}
          </h3>
          <p class="mt-1.5 max-w-2xl text-sm leading-relaxed text-slate-700">
            {{ feedback().encouragement }}
          </p>
        </div>

        <div class="flex shrink-0 items-baseline gap-1 rounded-xl bg-[#0b2e5e] px-5 py-3 text-white">
          <span class="font-tabular text-3xl font-semibold">{{ feedback().totalScore }}</span>
          <span class="text-sm text-sky-200">/ {{ feedback().maxScore }}đ</span>
        </div>
      </div>

      @if (improvedBy() !== undefined && improvedBy()! > 0) {
        <div class="mt-4 flex items-center gap-2 rounded-lg border border-emerald-200 bg-emerald-50 px-4 py-2.5 text-sm font-medium text-emerald-900">
          <mat-icon class="!h-5 !w-5 !text-[20px] text-emerald-700" aria-hidden="true">trending_up</mat-icon>
          <span>Tuyệt vời! Em đã tăng +{{ improvedBy() }} điểm so với lần nộp trước nhờ kiên trì sửa bài.</span>
        </div>
      }

      <!-- Score Breakdown -->
      <div class="mt-5 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        @for (item of feedback().scoreBreakdown; track item.label) {
          <div class="frame-soft rounded-lg p-3.5">
            <div class="flex items-center justify-between gap-2 text-xs text-slate-600">
              <span class="font-medium text-[#0b2e5e]">{{ item.label }}</span>
              <span class="font-tabular font-semibold text-[#0b2e5e]">
                {{ item.score }}/{{ item.maxScore }}đ
              </span>
            </div>
            <p class="mt-1.5 text-xs leading-relaxed text-slate-600">{{ item.comment }}</p>
          </div>
        }
      </div>

      <!-- Strengths & Errors -->
      <div class="mt-5 grid gap-4 md:grid-cols-2">
        <div class="rounded-lg border border-emerald-200 bg-emerald-50/70 p-4">
          <h4 class="flex items-center gap-1.5 text-sm font-semibold text-emerald-900">
            <mat-icon class="!h-4 !w-4 !text-[18px] text-emerald-700" aria-hidden="true">check_circle</mat-icon>
            <span>Điểm em làm tốt</span>
          </h4>
          <ul class="mt-2.5 space-y-2 text-sm text-emerald-950">
            @for (good of feedback().strengths; track good) {
              <li class="leading-relaxed">— {{ good }}</li>
            }
          </ul>
        </div>

        <div class="rounded-lg border border-amber-200 bg-amber-50/70 p-4">
          <h4 class="flex items-center gap-1.5 text-sm font-semibold text-amber-900">
            <mat-icon class="!h-4 !w-4 !text-[18px] text-amber-700" aria-hidden="true">error_outline</mat-icon>
            <span>Lỗi sai &amp; ý cần bổ sung</span>
          </h4>
          <ul class="mt-2.5 space-y-2 text-sm text-amber-950">
            @if (feedback().errors.length === 0) {
              <li>Không phát hiện lỗi nghiêm trọng nào. Tiếp tục phát huy nhé!</li>
            } @else {
              @for (err of feedback().errors; track err) {
                <li class="leading-relaxed">— {{ err }}</li>
              }
            }
          </ul>
        </div>
      </div>

      <!-- Expression Improvements -->
      @if (feedback().expressionFixes.length > 0) {
        <div class="mt-5 rounded-lg border border-[#0f3d7a]/18 bg-white p-4">
          <h4 class="flex items-center gap-1.5 text-sm font-semibold text-[#0b2e5e]">
            <mat-icon class="!h-4 !w-4 !text-[18px] text-[#1f64ba]" aria-hidden="true">auto_fix_high</mat-icon>
            <span>Diễn đạt chưa hay &amp; gợi ý sửa mượt hơn</span>
          </h4>
          <div class="mt-3 divide-y divide-slate-200">
            @for (fix of feedback().expressionFixes; track fix.original) {
              <div class="py-3 first:pt-0 last:pb-0">
                <p class="text-xs text-rose-700">
                  <span class="font-semibold">Câu gốc:</span> "{{ fix.original }}"
                </p>
                <p class="mt-1 text-sm text-emerald-800">
                  <span class="font-semibold">Gợi ý viết lại:</span> "{{ fix.suggestion }}"
                </p>
                <p class="mt-0.5 text-xs text-slate-600">Lí do: {{ fix.reason }}</p>
              </div>
            }
          </div>
        </div>
      }

      <!-- Revision Requirements + Action -->
      <div class="mt-5 flex flex-col gap-4 rounded-lg border border-[#0f3d7a]/25 bg-[#eef5fd] p-4 sm:flex-row sm:items-center sm:justify-between">
        <div class="max-w-2xl">
          <h4 class="flex items-center gap-1.5 text-sm font-semibold text-[#0b2e5e]">
            <mat-icon class="!h-4 !w-4 !text-[18px] text-[#0b2e5e]" aria-hidden="true">edit</mat-icon>
            <span>Yêu cầu điều chỉnh để gửi lại</span>
          </h4>
          <ul class="mt-2 space-y-1.5 text-sm text-slate-700">
            @for (req of feedback().revisionRequirements; track req) {
              <li class="leading-relaxed">• {{ req }}</li>
            }
          </ul>
        </div>
        <button
          type="button"
          (click)="requestRevision.emit()"
          class="inline-flex shrink-0 items-center justify-center gap-1.5 whitespace-nowrap rounded-lg bg-[#0b2e5e] px-4 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#164f98] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0b2e5e]"
        >
          <mat-icon class="!h-4 !w-4 !text-[18px]" aria-hidden="true">refresh</mat-icon>
          <span>Sửa bài &amp; gửi lại</span>
        </button>
      </div>
    </section>
  `,
})
export class FeedbackPanel {
  readonly feedback = input.required<EvaluationFeedback>();
  readonly attempt = input<number>(1);
  readonly xpEarned = input<number>(0);
  readonly improvedBy = input<number | undefined>(undefined);
  readonly requestRevision = output<void>();
}
