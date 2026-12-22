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
import { RouterLink } from '@angular/router';
import { AiTutor } from '../core/ai-tutor';
import {
  DEFAULT_WRITING_PAIR_CHECKLIST_PREVIEW,
  GENRE_PROMPT_TEMPLATES,
  buildGenreExamPrompt,
  buildWritingPairPrompt,
  type GenrePromptTemplate,
  type GenrePromptTemplateId,
} from '../core/genre-prompts';
import {
  calculateChecklistProgress,
  calculateExamTotals,
  formatExamForCopy,
  formatWritingPairForCopy,
} from '../core/learning-logic';
import type {
  FourLevelCognitive,
  GeneratedExamSet,
  GeneratedWritingPair,
} from '../core/models';
import {
  PassageUploadBox,
  type UploadedPassageResult,
} from '../shared/passage-upload-box';

const SAVED_EXAMS_KEY = 'van9_ketnoi_saved_exams_v1';
const SAVED_WRITING_PAIRS_KEY = 'van9_ketnoi_saved_writing_pairs_v1';

@Component({
  selector: 'app-exam-generator',
  imports: [ReactiveFormsModule, MatIconModule, RouterLink, PassageUploadBox],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="min-w-0 space-y-6">
      <!-- Page Header & Mode Switcher -->
      <section class="frame-panel min-w-0 rounded-xl p-5 sm:p-6">
        <div class="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
          <div class="min-w-0">
            <p class="text-xs font-medium text-[#1f64ba]">
              Trợ lí ra đề chuẩn GDPT 2018 · Bám sát Ngữ văn 9 – Kết nối tri thức
            </p>
            @if (generatorMode() === 'exam') {
              <h1 class="headline-balance mt-1 text-2xl font-bold text-[#0b2e5e] sm:text-3xl">
                Tạo bộ câu hỏi Đọc hiểu 4 cấp độ, câu Viết &amp; Rubric
              </h1>
              <p class="mt-2 max-w-3xl text-sm leading-relaxed text-slate-600">
                Chọn đúng thể loại ngữ liệu bên dưới để áp dụng bộ yêu cầu câu hỏi 4 cấp độ chuẩn (<strong>Nhận biết, Thông hiểu, Vận dụng, Vận dụng cao — 6.0đ</strong>) cùng câu Viết văn (<strong>4.0đ</strong>) và hướng dẫn khắc phục lỗi sai học sinh hay mắc phải.
              </p>
            } @else {
              <h1 class="headline-balance mt-1 text-2xl font-bold text-[#0b2e5e] sm:text-3xl">
                Tạo 02 đề Viết văn ngắn <span class="whitespace-nowrap">(NLXH &amp; NLVH)</span> + Bảng kiểm 5 bước
              </h1>
              <p class="mt-2 max-w-3xl text-sm leading-relaxed text-slate-600">
                Dán ngữ liệu để sinh đồng thời <strong>Đề NLXH (viết bài văn có ít nhất 01 dẫn chứng thực tế)</strong>, <strong>Đề NLVH (viết đoạn văn phân tích nghệ thuật/nhân vật)</strong> và <strong>Bảng kiểm 5 bước</strong> giúp học sinh tự soi lỗi trước khi nộp.
              </p>
            }
          </div>

          <div
            role="tablist"
            aria-label="Chọn công cụ ra đề"
            class="inline-flex shrink-0 flex-wrap items-center gap-1 rounded-xl border border-[#0f3d7a]/20 bg-[#eef5fd] p-1"
          >
            <button
              type="button"
              role="tab"
              [attr.aria-selected]="generatorMode() === 'exam'"
              (click)="setMode('exam')"
              [class]="generatorMode() === 'exam' ? 'bg-[#0b2e5e] text-white shadow-xs' : 'text-[#0b2e5e] hover:bg-white/80'"
              class="inline-flex shrink-0 items-center gap-1.5 whitespace-nowrap rounded-lg px-3.5 py-2 text-xs font-semibold transition-colors"
            >
              <mat-icon class="!h-4 !w-4 !text-[16px]" aria-hidden="true">quiz</mat-icon>
              <span>Đọc hiểu 4 cấp độ</span>
            </button>
            <button
              type="button"
              role="tab"
              [attr.aria-selected]="generatorMode() === 'writing_pair'"
              (click)="setMode('writing_pair')"
              [class]="generatorMode() === 'writing_pair' ? 'bg-[#0b2e5e] text-white shadow-xs' : 'text-[#0b2e5e] hover:bg-white/80'"
              class="inline-flex shrink-0 items-center gap-1.5 whitespace-nowrap rounded-lg px-3.5 py-2 text-xs font-semibold transition-colors"
            >
              <mat-icon class="!h-4 !w-4 !text-[16px]" aria-hidden="true">fact_check</mat-icon>
              <span>02 Đề Viết &amp; Bảng kiểm</span>
            </button>
          </div>
        </div>

        @if (generatorMode() === 'exam') {
          <!-- 5 Genre Template Cards -->
          <div
            role="tablist"
            aria-label="Chọn 1 trong 5 mẫu Prompt theo thể loại"
            class="mt-5 grid gap-3 sm:grid-cols-2 lg:grid-cols-5"
          >
          @for (tpl of templates; track tpl.id) {
            <button
              type="button"
              role="tab"
              [attr.aria-selected]="selectedTemplate().id === tpl.id"
              (click)="selectTemplate(tpl)"
              [class]="selectedTemplate().id === tpl.id ? 'border-[#0b2e5e] bg-[#0b2e5e] text-white shadow-sm' : 'border-[#0f3d7a]/20 bg-[#f7fbff] text-[#0b2e5e] hover:bg-[#e5f0fc]'"
              class="flex flex-col rounded-xl border-2 p-3.5 text-left transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0b2e5e]"
            >
              <div class="flex items-center justify-between">
                <span
                  [class]="selectedTemplate().id === tpl.id ? 'text-amber-300' : 'text-[#1f64ba]'"
                  class="font-tabular text-xs font-bold"
                >
                  Mẫu 0{{ tpl.order }}
                </span>
                <mat-icon
                  [class]="selectedTemplate().id === tpl.id ? 'text-sky-200' : 'text-[#0f3d7a]'"
                  class="!h-5 !w-5 !text-[20px]"
                  aria-hidden="true"
                >
                  {{ tpl.icon }}
                </mat-icon>
              </div>
              <p class="mt-2 text-sm font-bold leading-tight">{{ tpl.shortTitle }}</p>
              <p
                [class]="selectedTemplate().id === tpl.id ? 'text-sky-100/90' : 'text-slate-600'"
                class="mt-1 text-[11px] leading-snug"
              >
                {{ tpl.subtitle }}
              </p>
            </button>
          }
        </div>
        }
      </section>

      @if (generatorMode() === 'exam') {
        <!-- Input Workbench -->
        <section class="grid items-start gap-6 lg:grid-cols-12">
        <form
          [formGroup]="examForm"
          (ngSubmit)="generateExam()"
          class="frame-panel-strong min-w-0 rounded-xl p-5 sm:p-6 lg:col-span-8"
        >
          <div class="flex flex-wrap items-center justify-between gap-2 border-b border-[#0f3d7a]/15 pb-3">
            <div>
              <p class="text-xs font-medium text-[#1f64ba]">Đang áp dụng</p>
              <h2 class="text-base font-bold text-[#0b2e5e] sm:text-lg">
                {{ selectedTemplate().fullTitle }}
              </h2>
            </div>
            <div class="flex flex-wrap items-center gap-2">
              <button
                type="button"
                (click)="loadCurrentTemplateSample()"
                class="inline-flex shrink-0 items-center gap-1 whitespace-nowrap rounded-lg border border-[#0f3d7a]/25 bg-[#eef5fd] px-3 py-1.5 text-xs font-semibold text-[#0b2e5e] transition-colors hover:bg-[#dbeafe]"
              >
                <mat-icon class="!h-4 !w-4 !text-[16px]" aria-hidden="true">description</mat-icon>
                <span>Nạp ngữ liệu mẫu</span>
              </button>
              <button
                type="button"
                (click)="copyPromptTemplate()"
                class="inline-flex shrink-0 items-center gap-1 whitespace-nowrap rounded-lg border border-[#0f3d7a]/25 bg-white px-3 py-1.5 text-xs font-semibold text-[#0b2e5e] transition-colors hover:bg-[#eef5fd]"
              >
                <mat-icon class="!h-4 !w-4 !text-[16px]" aria-hidden="true">content_copy</mat-icon>
                <span>{{ copiedPrompt() ? 'Đã chép Prompt!' : 'Chép Prompt mẫu' }}</span>
              </button>
            </div>
          </div>

          <div class="mt-4 grid gap-4 sm:grid-cols-2">
            <div>
              <label for="exam-title" class="block text-xs font-semibold text-[#0b2e5e]">
                Tên tác phẩm / đoạn trích (tùy chọn)
              </label>
              <input
                id="exam-title"
                type="text"
                formControlName="title"
                placeholder="Ví dụ: Ánh trăng (Trích)"
                class="mt-1.5 w-full rounded-lg border border-[#0f3d7a]/25 bg-white px-3.5 py-2.5 text-sm text-slate-800 placeholder:text-slate-400 focus:border-[#0b2e5e] focus:outline-none focus:ring-2 focus:ring-[#1f64ba]/20"
              />
            </div>

            <div>
              <label for="exam-source" class="block text-xs font-semibold text-[#0b2e5e]">
                Nguồn trích dẫn (tùy chọn)
              </label>
              <input
                id="exam-source"
                type="text"
                formControlName="source"
                placeholder="Ví dụ: Tác giả, năm, NXB..."
                class="mt-1.5 w-full rounded-lg border border-[#0f3d7a]/25 bg-white px-3.5 py-2.5 text-sm text-slate-800 placeholder:text-slate-400 focus:border-[#0b2e5e] focus:outline-none focus:ring-2 focus:ring-[#1f64ba]/20"
              />
            </div>
          </div>

          <div class="mt-4">
            <label for="exam-writing-pref" class="block text-xs font-semibold text-[#0b2e5e]">
              Định hướng câu Viết văn (4.0đ)
            </label>
            <select
              id="exam-writing-pref"
              formControlName="writingPreference"
              class="mt-1.5 w-full rounded-lg border border-[#0f3d7a]/25 bg-white px-3.5 py-2.5 text-sm text-[#0b2e5e] focus:border-[#0b2e5e] focus:outline-none focus:ring-2 focus:ring-[#1f64ba]/20"
            >
              <option value="Nghị luận văn học phân tích thơ">Nghị luận văn học (phân tích thơ)</option>
              <option value="Nghị luận văn học phân tích truyện">Nghị luận văn học (phân tích truyện)</option>
              <option value="NLXH con người với con người">NLXH (mối quan hệ con người với con người)</option>
              <option value="NLXH con người với thiên nhiên">NLXH (mối quan hệ con người với thiên nhiên)</option>
            </select>
          </div>

          <div class="mt-4">
            <app-passage-upload-box
              inputLabel="Tải ngữ liệu riêng để tạo bộ câu hỏi Đọc hiểu"
              autoGenerateLabel="Tự động tạo bộ câu hỏi & Rubric ngay sau khi đọc tệp"
              (passageLoaded)="onExamPassageUploaded($event)"
            />
          </div>

          <div class="mt-4">
            <label for="exam-passage" class="block text-xs font-semibold text-[#0b2e5e]">
              Nội dung ngữ liệu * (có thể sửa lại sau khi tải tệp)
            </label>
            <textarea
              id="exam-passage"
              formControlName="passageText"
              rows="8"
              placeholder="Dán đoạn thơ, trích đoạn truyện, văn bản nghị luận hoặc văn bản thông tin vào đây..."
              class="font-literary mt-1.5 w-full rounded-xl border border-[#0f3d7a]/30 bg-[#fbfdff] px-4 py-3 text-[15px] leading-7 text-slate-800 placeholder:font-sans placeholder:text-slate-400 focus:border-[#0b2e5e] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#1f64ba]/20"
            ></textarea>
          </div>

          @if (errorMessage()) {
            <div
              role="alert"
              class="mt-4 flex items-start gap-2 rounded-lg border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-800"
            >
              <mat-icon class="!h-5 !w-5 !shrink-0 !text-[20px] text-rose-700" aria-hidden="true">error</mat-icon>
              <span>{{ errorMessage() }}</span>
            </div>
          }

          <div class="mt-5 flex flex-wrap items-center justify-between gap-3">
            <button
              type="button"
              (click)="clearForm()"
              class="inline-flex shrink-0 items-center gap-1.5 whitespace-nowrap rounded-lg border border-[#0f3d7a]/25 bg-white px-4 py-2.5 text-sm font-medium text-slate-700 hover:bg-slate-50"
            >
              <mat-icon class="!h-4 !w-4 !text-[18px]" aria-hidden="true">delete_outline</mat-icon>
              <span>Xóa nhập lại</span>
            </button>

            <button
              type="submit"
              [disabled]="isGenerating()"
              class="inline-flex shrink-0 items-center gap-2 whitespace-nowrap rounded-lg bg-[#0b2e5e] px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#164f98] disabled:cursor-not-allowed disabled:opacity-60"
            >
              <mat-icon
                class="!h-5 !w-5 !text-[20px]"
                [class.animate-spin]="isGenerating()"
                aria-hidden="true"
              >
                {{ isGenerating() ? 'progress_activity' : 'assignment_add' }}
              </mat-icon>
              <span>
                {{ isGenerating() ? 'Đang soạn đề & Rubric...' : 'Tạo bộ câu hỏi & Rubric' }}
              </span>
            </button>
          </div>
        </form>

        <!-- Active Template 4-Level Checklist + Saved Exams -->
        <aside class="frame-panel min-w-0 rounded-xl p-5 sm:p-6 lg:col-span-4">
          <h2 class="text-base font-bold text-[#0b2e5e]">
            Khung câu hỏi: {{ selectedTemplate().shortTitle }}
          </h2>
          <p class="mt-1 text-xs text-slate-500">
            Áp dụng đúng cấu trúc chuyên biệt theo lựa chọn ở trên.
          </p>

          <ul class="mt-3 space-y-2.5 text-xs leading-relaxed text-slate-700">
            <li>
              <strong class="text-[#1f64ba]">1. Nhận biết:</strong>
              {{ selectedTemplate().levelRequirements.nhanBiet }}
            </li>
            <li>
              <strong class="text-[#0b2e5e]">2. Thông hiểu:</strong>
              {{ selectedTemplate().levelRequirements.thongHieu }}
            </li>
            <li>
              <strong class="text-emerald-700">3. Vận dụng:</strong>
              {{ selectedTemplate().levelRequirements.vanDung }}
            </li>
            <li>
              <strong class="text-amber-700">4. Vận dụng cao:</strong>
              {{ selectedTemplate().levelRequirements.vanDungCao }}
            </li>
          </ul>

          <div class="mt-3 rounded-lg border border-[#0f3d7a]/15 bg-[#f4f8fe] p-3 text-xs leading-relaxed text-slate-700">
            <strong class="text-[#0b2e5e]">Đầu ra cam kết:</strong>
            {{ selectedTemplate().outputNote }}
          </div>

          <div class="mt-5 border-t border-[#0f3d7a]/15 pt-4">
            <h3 class="text-sm font-bold text-[#0b2e5e]">
              Thư viện đề đã lưu ({{ savedExams().length }})
            </h3>
            @if (savedExams().length === 0) {
              <p class="mt-2 text-xs leading-relaxed text-slate-500">
                Các bộ đề và Rubric sau khi tạo sẽ tự động lưu tại đây để mở lại nhanh.
              </p>
            } @else {
              <div class="mt-3 space-y-2">
                @for (item of savedExams(); track item.id) {
                  <div class="flex items-start justify-between gap-2 rounded-lg border border-[#0f3d7a]/15 bg-[#f4f8fe] p-3">
                    <button
                      type="button"
                      (click)="openSavedExam(item)"
                      class="min-w-0 flex-1 text-left"
                    >
                      <p class="truncate text-xs font-bold text-[#0b2e5e]">{{ item.title }}</p>
                      <p class="mt-0.5 text-[11px] text-slate-600">
                        {{ item.genreDetected }} · {{ item.createdAt }}
                      </p>
                    </button>
                    <button
                      type="button"
                      (click)="deleteSavedExam(item.id)"
                      [attr.aria-label]="'Xóa đề ' + item.title"
                      class="shrink-0 rounded p-1 text-slate-400 hover:bg-white hover:text-rose-700"
                    >
                      <mat-icon class="!h-4 !w-4 !text-[16px]" aria-hidden="true">close</mat-icon>
                    </button>
                  </div>
                }
              </div>
            }
          </div>
        </aside>
      </section>

      <!-- Generated Output Section -->
      @if (activeExam(); as exam) {
        <section id="generated-exam-view" class="frame-panel-strong rounded-xl p-5 sm:p-7">
          <div class="flex flex-col gap-4 border-b border-[#0f3d7a]/15 pb-5 lg:flex-row lg:items-center lg:justify-between">
            <div>
              <p class="text-xs font-medium text-[#1f64ba]">
                {{ exam.genreDetected }} · Đề chuẩn GDPT 2018 ({{ examTotals().grandTotal }}đ)
              </p>
              <h2 class="mt-1 text-xl font-bold text-[#0b2e5e] sm:text-2xl">
                {{ exam.title }}
              </h2>
              <p class="mt-1 text-xs text-slate-600">
                <strong>Chủ đề:</strong> {{ exam.mainTheme }} · <strong>Nguồn:</strong> {{ exam.sourceLabel }}
              </p>
            </div>

            <div class="flex flex-wrap items-center gap-2">
              <div class="inline-flex items-center gap-1 rounded-lg border border-[#0f3d7a]/15 bg-[#eef5fd] p-1">
                <button
                  type="button"
                  (click)="showRubric.set(true)"
                  [class]="showRubric() ? 'bg-[#0b2e5e] text-white' : 'text-[#0b2e5e] hover:bg-white/70'"
                  class="shrink-0 whitespace-nowrap rounded-md px-3 py-1.5 text-xs font-semibold transition-colors"
                >
                  Đáp án &amp; Rubric GV
                </button>
                <button
                  type="button"
                  (click)="showRubric.set(false)"
                  [class]="!showRubric() ? 'bg-[#0b2e5e] text-white' : 'text-[#0b2e5e] hover:bg-white/70'"
                  class="shrink-0 whitespace-nowrap rounded-md px-3 py-1.5 text-xs font-semibold transition-colors"
                >
                  Bản đề học sinh
                </button>
              </div>

              <button
                type="button"
                (click)="copyExam(exam)"
                class="inline-flex shrink-0 items-center gap-1.5 whitespace-nowrap rounded-lg border border-[#0b2e5e] bg-white px-3.5 py-2 text-xs font-semibold text-[#0b2e5e] hover:bg-[#eef5fd]"
              >
                <mat-icon class="!h-4 !w-4 !text-[16px]" aria-hidden="true">content_copy</mat-icon>
                <span>{{ copied() ? 'Đã sao chép!' : 'Sao chép đề & Rubric' }}</span>
              </button>
            </div>
          </div>

          <div class="mt-6">
            <div class="flex flex-wrap items-baseline justify-between gap-2">
              <h3 class="text-lg font-bold text-[#0b2e5e]">
                I. Đọc hiểu ({{ examTotals().readingTotal }} điểm)
              </h3>
              <span class="text-xs text-slate-600">
                Đủ 4 cấp độ: Nhận biết · Thông hiểu · Vận dụng · Vận dụng cao
              </span>
            </div>

            <div class="mt-4 space-y-4">
              @for (q of exam.readingQuestions; track q.id; let idx = $index) {
                <article class="rounded-xl border border-[#0f3d7a]/18 bg-[#fbfdff] p-4 sm:p-5">
                  <div class="flex flex-wrap items-center justify-between gap-2">
                    <span [class]="levelTextClass(q.level)" class="text-xs font-bold">
                      Câu {{ idx + 1 }} · {{ q.levelLabel }}
                    </span>
                    <span class="font-tabular text-xs font-bold text-[#0b2e5e]">
                      {{ q.points }} điểm
                    </span>
                  </div>

                  <p class="mt-2 text-sm font-semibold leading-relaxed text-[#0b2e5e]">
                    {{ q.question }}
                  </p>

                  @if (showRubric()) {
                    <div class="mt-4 grid gap-3 lg:grid-cols-12">
                      <div class="rounded-lg border border-emerald-200 bg-emerald-50/75 p-3.5 lg:col-span-7">
                        <p class="text-xs font-bold text-emerald-900">Đáp án gợi ý (Rubric ngắn gọn)</p>
                        <ul class="mt-1.5 space-y-1 text-xs leading-relaxed text-emerald-950">
                          @for (pt of q.rubricPoints; track pt) {
                            <li>• {{ pt }}</li>
                          }
                        </ul>
                      </div>

                      <div class="rounded-lg border border-amber-200 bg-amber-50/75 p-3.5 lg:col-span-5">
                        <p class="text-xs font-bold text-amber-900">Lỗi HS hay mắc &amp; khắc phục</p>
                        <p class="mt-1.5 text-xs leading-relaxed text-amber-950">
                          <strong>Lỗi:</strong> {{ q.commonMistake }}
                        </p>
                        <p class="mt-1 text-xs leading-relaxed text-[#0b2e5e]">
                          <strong>Khắc phục:</strong> {{ q.fixTip }}
                        </p>
                      </div>
                    </div>
                  }
                </article>
              }
            </div>
          </div>

          <div class="mt-8 border-t border-[#0f3d7a]/15 pt-6">
            <div class="flex flex-wrap items-baseline justify-between gap-2">
              <h3 class="text-lg font-bold text-[#0b2e5e]">
                II. Viết văn ({{ examTotals().writingTotal }} điểm)
              </h3>
              <span class="text-xs text-slate-600">
                {{ exam.writingType }} · {{ exam.writingTargetWords }}
              </span>
            </div>

            <div class="mt-3 rounded-xl border border-[#0f3d7a]/20 bg-[#f4f8fe] p-4 sm:p-5">
              <p class="text-sm font-semibold leading-relaxed text-[#0b2e5e]">
                {{ exam.writingPrompt }}
              </p>
            </div>

            @if (showRubric()) {
              <div class="mt-4 overflow-x-auto rounded-xl border border-[#0f3d7a]/18 bg-white">
                <table class="w-full min-w-[520px] text-left text-xs">
                  <thead class="border-b border-[#0f3d7a]/15 bg-[#f4f8fe] text-[#0b2e5e]">
                    <tr>
                      <th class="px-4 py-2.5 font-bold">Tiêu chí chấm</th>
                      <th class="px-4 py-2.5 font-bold">Điểm</th>
                      <th class="px-4 py-2.5 font-bold">Yêu cầu chuẩn xác cần đạt</th>
                    </tr>
                  </thead>
                  <tbody class="divide-y divide-slate-200 text-slate-700">
                    @for (row of exam.writingRubric; track row.criterion) {
                      <tr>
                        <td class="px-4 py-3 font-semibold text-[#0b2e5e]">{{ row.criterion }}</td>
                        <td class="font-tabular px-4 py-3 font-bold text-[#0b2e5e]">{{ row.maxPoints }}đ</td>
                        <td class="px-4 py-3 leading-relaxed">{{ row.requirement }}</td>
                      </tr>
                    }
                  </tbody>
                </table>
              </div>

              <div class="mt-4 rounded-xl border border-amber-200 bg-amber-50/75 p-4">
                <h4 class="text-xs font-bold text-amber-900">
                  Lỗi thường gặp ở câu Viết &amp; hướng khắc phục
                </h4>
                <div class="mt-2.5 grid gap-3 md:grid-cols-2">
                  @for (m of exam.writingCommonMistakes; track m.mistake) {
                    <div class="rounded-lg border border-amber-200/80 bg-white p-3 text-xs leading-relaxed">
                      <p class="text-rose-700"><strong>Lỗi hay mắc:</strong> {{ m.mistake }}</p>
                      <p class="mt-1 text-emerald-800"><strong>Cách khắc phục:</strong> {{ m.fix }}</p>
                    </div>
                  }
                </div>
              </div>

              <div class="mt-4 rounded-lg border border-sky-200 bg-sky-50 px-4 py-3 text-xs leading-relaxed text-[#0b2e5e]">
                <strong>Lưu ý chuyên môn:</strong> {{ exam.teacherSummaryNote }}
              </div>
            }
          </div>
        </section>
      }
      } @else {
        <!-- Mode 2: 02 Writing Prompts (NLXH essay + NLVH paragraph) + 5-step Checklist -->
        <section class="grid items-start gap-6 lg:grid-cols-12">
          <form
            [formGroup]="pairForm"
            (ngSubmit)="generateWritingPair()"
            class="frame-panel-strong min-w-0 rounded-xl p-5 sm:p-6 lg:col-span-8"
          >
            <div class="flex flex-wrap items-center justify-between gap-2 border-b border-[#0f3d7a]/15 pb-3">
              <div>
                <p class="text-xs font-medium text-[#1f64ba]">Chế độ song song</p>
                <h2 class="text-base font-bold text-[#0b2e5e] sm:text-lg">
                  Tạo 02 đề Viết văn ngắn &amp; Bảng kiểm 5 bước tự soi lỗi
                </h2>
              </div>
              <div class="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  (click)="loadPairSample()"
                  class="inline-flex shrink-0 items-center gap-1 whitespace-nowrap rounded-lg border border-[#0f3d7a]/25 bg-[#eef5fd] px-3 py-1.5 text-xs font-semibold text-[#0b2e5e] transition-colors hover:bg-[#dbeafe]"
                >
                  <mat-icon class="!h-4 !w-4 !text-[16px]" aria-hidden="true">description</mat-icon>
                  <span>Nạp ngữ liệu mẫu</span>
                </button>
                <button
                  type="button"
                  (click)="copyWritingPairPrompt()"
                  class="inline-flex shrink-0 items-center gap-1 whitespace-nowrap rounded-lg border border-[#0f3d7a]/25 bg-white px-3 py-1.5 text-xs font-semibold text-[#0b2e5e] transition-colors hover:bg-[#eef5fd]"
                >
                  <mat-icon class="!h-4 !w-4 !text-[16px]" aria-hidden="true">content_copy</mat-icon>
                  <span>{{ copiedPairPrompt() ? 'Đã chép Prompt!' : 'Chép Prompt mẫu' }}</span>
                </button>
              </div>
            </div>

            <div class="mt-4 grid gap-4 sm:grid-cols-2">
              <div>
                <label for="pair-title" class="block text-xs font-semibold text-[#0b2e5e]">
                  Tên tác phẩm / đoạn trích (tùy chọn)
                </label>
                <input
                  id="pair-title"
                  type="text"
                  formControlName="title"
                  placeholder="Ví dụ: Ánh trăng (Trích)"
                  class="mt-1.5 w-full rounded-lg border border-[#0f3d7a]/25 bg-white px-3.5 py-2.5 text-sm text-slate-800 placeholder:text-slate-400 focus:border-[#0b2e5e] focus:outline-none focus:ring-2 focus:ring-[#1f64ba]/20"
                />
              </div>
              <div>
                <label for="pair-source" class="block text-xs font-semibold text-[#0b2e5e]">
                  Nguồn trích dẫn (tùy chọn)
                </label>
                <input
                  id="pair-source"
                  type="text"
                  formControlName="source"
                  placeholder="Ví dụ: Tác giả, năm, NXB..."
                  class="mt-1.5 w-full rounded-lg border border-[#0f3d7a]/25 bg-white px-3.5 py-2.5 text-sm text-slate-800 placeholder:text-slate-400 focus:border-[#0b2e5e] focus:outline-none focus:ring-2 focus:ring-[#1f64ba]/20"
                />
              </div>
            </div>

            <div class="mt-4">
              <app-passage-upload-box
                inputLabel="Tải ngữ liệu riêng để tạo 02 đề Viết văn"
                autoGenerateLabel="Tự động tạo 02 đề Viết & Bảng kiểm ngay sau khi đọc tệp"
                (passageLoaded)="onPairPassageUploaded($event)"
              />
            </div>

            <div class="mt-4">
              <label for="pair-passage" class="block text-xs font-semibold text-[#0b2e5e]">
                Nội dung ngữ liệu * (có thể sửa lại sau khi tải tệp)
              </label>
              <textarea
                id="pair-passage"
                formControlName="passageText"
                rows="8"
                placeholder="Dán đoạn thơ, trích đoạn truyện, văn bản nghị luận hoặc văn bản thông tin để tạo 02 đề viết văn (NLXH & NLVH) kèm Bảng kiểm 5 bước..."
                class="font-literary mt-1.5 w-full rounded-xl border border-[#0f3d7a]/30 bg-[#fbfdff] px-4 py-3 text-[15px] leading-7 text-slate-800 placeholder:font-sans placeholder:text-slate-400 focus:border-[#0b2e5e] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#1f64ba]/20"
              ></textarea>
            </div>

            @if (pairErrorMessage()) {
              <div
                role="alert"
                class="mt-4 flex items-start gap-2 rounded-lg border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-800"
              >
                <mat-icon class="!h-5 !w-5 !shrink-0 !text-[20px] text-rose-700" aria-hidden="true">error</mat-icon>
                <span>{{ pairErrorMessage() }}</span>
              </div>
            }

            <div class="mt-5 flex flex-wrap items-center justify-between gap-3">
              <button
                type="button"
                (click)="clearPairForm()"
                class="inline-flex shrink-0 items-center gap-1.5 whitespace-nowrap rounded-lg border border-[#0f3d7a]/25 bg-white px-4 py-2.5 text-sm font-medium text-slate-700 hover:bg-slate-50"
              >
                <mat-icon class="!h-4 !w-4 !text-[18px]" aria-hidden="true">delete_outline</mat-icon>
                <span>Xóa nhập lại</span>
              </button>

              <button
                type="submit"
                [disabled]="isGeneratingPair()"
                class="inline-flex shrink-0 items-center gap-2 whitespace-nowrap rounded-lg bg-[#0b2e5e] px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#164f98] disabled:cursor-not-allowed disabled:opacity-60"
              >
                <mat-icon
                  class="!h-5 !w-5 !text-[20px]"
                  [class.animate-spin]="isGeneratingPair()"
                  aria-hidden="true"
                >
                  {{ isGeneratingPair() ? 'progress_activity' : 'fact_check' }}
                </mat-icon>
                <span>
                  {{ isGeneratingPair() ? 'Đang soạn 02 đề & Bảng kiểm...' : 'Tạo 02 đề Viết & Bảng kiểm' }}
                </span>
              </button>
            </div>
          </form>

          <!-- Preview 5-step Checklist + Saved Writing Pairs -->
          <aside class="frame-panel min-w-0 rounded-xl p-5 sm:p-6 lg:col-span-4">
            <h2 class="text-base font-bold text-[#0b2e5e]">
              Khung Bảng kiểm 5 bước tự soi lỗi
            </h2>
            <p class="mt-1 text-xs text-slate-500">
              Hệ thống luôn tích hợp đủ 5 tiêu chí thực tế giúp học sinh lớp 9 tự rà soát bài trước khi nộp.
            </p>

            <ol class="mt-3 space-y-2.5 text-xs leading-relaxed text-slate-700">
              @for (step of checklistPreview; track step.stepNumber) {
                <li class="rounded-lg border border-[#0f3d7a]/15 bg-[#f4f8fe] p-2.5">
                  <p class="font-bold text-[#0b2e5e]">
                    Bước {{ step.stepNumber }}. {{ step.title }}
                  </p>
                  <p class="mt-0.5 text-[11px] text-slate-600">{{ step.checkQuestion }}</p>
                </li>
              }
            </ol>

            <div class="mt-5 border-t border-[#0f3d7a]/15 pt-4">
              <h3 class="text-sm font-bold text-[#0b2e5e]">
                Bộ 02 đề đã lưu ({{ savedWritingPairs().length }})
              </h3>
              @if (savedWritingPairs().length === 0) {
                <p class="mt-2 text-xs leading-relaxed text-slate-500">
                  Các bộ 02 đề viết văn và bảng kiểm sau khi tạo sẽ tự động lưu tại đây để mở lại nhanh.
                </p>
              } @else {
                <div class="mt-3 space-y-2">
                  @for (item of savedWritingPairs(); track item.id) {
                    <div class="flex items-start justify-between gap-2 rounded-lg border border-[#0f3d7a]/15 bg-[#f4f8fe] p-3">
                      <button
                        type="button"
                        (click)="openSavedWritingPair(item)"
                        class="min-w-0 flex-1 text-left"
                      >
                        <p class="truncate text-xs font-bold text-[#0b2e5e]">{{ item.title }}</p>
                        <p class="mt-0.5 text-[11px] text-slate-600">{{ item.createdAt }}</p>
                      </button>
                      <button
                        type="button"
                        (click)="deleteSavedWritingPair(item.id)"
                        [attr.aria-label]="'Xóa bộ đề ' + item.title"
                        class="shrink-0 rounded p-1 text-slate-400 hover:bg-white hover:text-rose-700"
                      >
                        <mat-icon class="!h-4 !w-4 !text-[16px]" aria-hidden="true">close</mat-icon>
                      </button>
                    </div>
                  }
                </div>
              }
            </div>
          </aside>
        </section>

        @if (activeWritingPair(); as pair) {
          <section id="generated-writing-pair-view" class="frame-panel-strong rounded-xl p-5 sm:p-7">
            <div class="flex flex-col gap-4 border-b border-[#0f3d7a]/15 pb-5 lg:flex-row lg:items-center lg:justify-between">
              <div>
                <p class="text-xs font-medium text-[#1f64ba]">
                  02 Đề Viết ngắn chuẩn lớp 9 · NLXH &amp; NLVH
                </p>
                <h2 class="mt-1 text-xl font-bold text-[#0b2e5e] sm:text-2xl">
                  {{ pair.title }}
                </h2>
                <p class="mt-1 text-xs text-slate-600">
                  <strong>Nguồn:</strong> {{ pair.sourceLabel }}
                </p>
              </div>
              <div class="flex flex-wrap items-center gap-2">
                <a
                  routerLink="/luyen-viet"
                  class="inline-flex shrink-0 items-center gap-1.5 whitespace-nowrap rounded-lg bg-[#0b2e5e] px-3.5 py-2 text-xs font-semibold text-white hover:bg-[#164f98]"
                >
                  <mat-icon class="!h-4 !w-4 !text-[16px]" aria-hidden="true">edit_note</mat-icon>
                  <span>Mở trang Luyện viết</span>
                </a>
                <button
                  type="button"
                  (click)="copyWritingPair(pair)"
                  class="inline-flex shrink-0 items-center gap-1.5 whitespace-nowrap rounded-lg border border-[#0b2e5e] bg-white px-3.5 py-2 text-xs font-semibold text-[#0b2e5e] hover:bg-[#eef5fd]"
                >
                  <mat-icon class="!h-4 !w-4 !text-[16px]" aria-hidden="true">content_copy</mat-icon>
                  <span>{{ copiedPair() ? 'Đã sao chép!' : 'Sao chép trọn bộ' }}</span>
                </button>
              </div>
            </div>

            <!-- Two Writing Prompts Side by Side -->
            <div class="mt-6 grid gap-5 lg:grid-cols-2">
              <!-- NLXH Card -->
              <article class="flex min-w-0 flex-col rounded-xl border border-[#0f3d7a]/20 bg-[#f7fbff] p-5">
                <div class="flex flex-wrap items-center justify-between gap-2">
                  <span class="text-xs font-bold text-[#1f64ba]">Đề 1 · NLXH (Viết bài văn)</span>
                  <span class="font-tabular text-xs font-semibold text-slate-600">{{ pair.nlxh.targetWords }}</span>
                </div>
                <p class="mt-1 text-xs text-slate-600">
                  <strong>Vấn đề xã hội:</strong> {{ pair.nlxh.focusLabel }}
                </p>
                <div class="mt-3 rounded-lg border border-[#0f3d7a]/15 bg-white p-3.5">
                  <p class="text-sm font-semibold leading-relaxed text-[#0b2e5e]">{{ pair.nlxh.prompt }}</p>
                </div>
                <p class="mt-3 text-xs leading-relaxed text-amber-900">
                  <strong>Yêu cầu bắt buộc:</strong> {{ pair.nlxh.keyRequirement }}
                </p>

                <div class="mt-4 space-y-3 text-xs leading-relaxed text-slate-700">
                  <div>
                    <p class="font-bold text-[#0b2e5e]">Gợi ý dàn ý (Mở – Thân – Kết):</p>
                    <ul class="mt-1 space-y-1">
                      @for (pt of pair.nlxh.outlinePoints; track pt) {
                        <li>• {{ pt }}</li>
                      }
                    </ul>
                  </div>
                  <div class="rounded-lg border border-emerald-200 bg-emerald-50/75 p-3">
                    <p class="font-bold text-emerald-900">Gợi ý chọn dẫn chứng thực tế:</p>
                    <ul class="mt-1 space-y-1 text-emerald-950">
                      @for (tip of pair.nlxh.evidenceOrArtTips; track tip) {
                        <li>• {{ tip }}</li>
                      }
                    </ul>
                  </div>
                </div>
              </article>

              <!-- NLVH Card -->
              <article class="flex min-w-0 flex-col rounded-xl border border-[#0f3d7a]/20 bg-[#f7fbff] p-5">
                <div class="flex flex-wrap items-center justify-between gap-2">
                  <span class="text-xs font-bold text-[#0b2e5e]">Đề 2 · NLVH (Viết đoạn văn)</span>
                  <span class="font-tabular text-xs font-semibold text-slate-600">{{ pair.nlvh.targetWords }}</span>
                </div>
                <p class="mt-1 text-xs text-slate-600">
                  <strong>Trọng tâm phân tích:</strong> {{ pair.nlvh.focusLabel }}
                </p>
                <div class="mt-3 rounded-lg border border-[#0f3d7a]/15 bg-white p-3.5">
                  <p class="text-sm font-semibold leading-relaxed text-[#0b2e5e]">{{ pair.nlvh.prompt }}</p>
                </div>
                <p class="mt-3 text-xs leading-relaxed text-amber-900">
                  <strong>Yêu cầu bắt buộc:</strong> {{ pair.nlvh.keyRequirement }}
                </p>

                <div class="mt-4 space-y-3 text-xs leading-relaxed text-slate-700">
                  <div>
                    <p class="font-bold text-[#0b2e5e]">Cấu trúc đoạn văn gợi ý:</p>
                    <ul class="mt-1 space-y-1">
                      @for (pt of pair.nlvh.outlinePoints; track pt) {
                        <li>• {{ pt }}</li>
                      }
                    </ul>
                  </div>
                  <div class="rounded-lg border border-sky-200 bg-sky-50/80 p-3">
                    <p class="font-bold text-[#0b2e5e]">Gợi ý nghệ thuật &amp; tránh diễn xuôi:</p>
                    <ul class="mt-1 space-y-1 text-slate-800">
                      @for (tip of pair.nlvh.evidenceOrArtTips; track tip) {
                        <li>• {{ tip }}</li>
                      }
                    </ul>
                  </div>
                </div>
              </article>
            </div>

            <!-- Interactive 5-Step Self-Check Rubric Checklist -->
            <div class="mt-8 border-t border-[#0f3d7a]/15 pt-6">
              <div class="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                <div>
                  <h3 class="text-lg font-bold text-[#0b2e5e]">
                    Bảng kiểm (Rubric Checklist 5 bước) tự soi lỗi trước khi nộp
                  </h3>
                  <p class="mt-0.5 text-xs text-slate-600">
                    {{ checklistStatus().message }}
                  </p>
                </div>
                <div class="flex items-center gap-3">
                  <span
                    [class]="checklistStatus().readyToSubmit ? 'text-emerald-700' : 'text-[#0b2e5e]'"
                    class="font-tabular whitespace-nowrap text-sm font-bold"
                  >
                    Đã soi: {{ checklistStatus().completed }} / {{ checklistStatus().total }} bước
                  </span>
                  <button
                    type="button"
                    (click)="resetChecklist()"
                    class="shrink-0 whitespace-nowrap rounded-lg border border-[#0f3d7a]/25 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50"
                  >
                    Bỏ tích hết
                  </button>
                </div>
              </div>

              <div class="mt-3 h-2 w-full overflow-hidden rounded-full bg-[#e2ecf9]">
                <div
                  class="h-full rounded-full transition-all duration-300"
                  [class]="checklistStatus().readyToSubmit ? 'bg-emerald-600' : 'bg-[#0b2e5e]'"
                  [style.width.%]="checklistStatus().percent"
                ></div>
              </div>

              <div class="mt-4 space-y-3">
                @for (step of pair.checklist5Steps; track step.stepNumber) {
                  <label
                    [class]="isChecklistStepChecked(step.stepNumber) ? 'border-emerald-300 bg-emerald-50/70' : 'border-[#0f3d7a]/18 bg-[#fbfdff] hover:bg-[#f4f8fe]'"
                    class="flex cursor-pointer items-start gap-3.5 rounded-xl border p-4 transition-colors"
                  >
                    <input
                      type="checkbox"
                      [checked]="isChecklistStepChecked(step.stepNumber)"
                      (change)="toggleChecklistStep(step.stepNumber)"
                      class="mt-0.5 h-5 w-5 shrink-0 cursor-pointer accent-emerald-600"
                    />
                    <div class="min-w-0 flex-1">
                      <div class="flex flex-wrap items-center justify-between gap-2">
                        <span class="text-sm font-bold text-[#0b2e5e]">
                          Bước {{ step.stepNumber }}. {{ step.title }}
                        </span>
                        <span class="text-[11px] font-semibold text-[#1f64ba]">
                          {{ step.targetScope }}
                        </span>
                      </div>
                      <p class="mt-1 text-xs leading-relaxed text-slate-700">
                        {{ step.checkQuestion }}
                      </p>
                      <p class="mt-1.5 text-xs leading-relaxed text-slate-600">
                        <strong>Nếu chưa đạt:</strong> {{ step.howToFix }}
                      </p>
                    </div>
                  </label>
                }
              </div>

              @if (pair.teacherNote) {
                <div class="mt-4 rounded-lg border border-sky-200 bg-sky-50 px-4 py-3 text-xs leading-relaxed text-[#0b2e5e]">
                  <strong>Lời nhắc trước khi nộp:</strong> {{ pair.teacherNote }}
                </div>
              }
            </div>
          </section>
        }
      }
    </div>
  `,
})
export class ExamGenerator {
  private readonly platformId = inject(PLATFORM_ID);
  private readonly isBrowser = isPlatformBrowser(this.platformId);
  private readonly aiTutor = inject(AiTutor);

  protected readonly generatorMode = signal<'exam' | 'writing_pair'>('exam');
  protected readonly templates = GENRE_PROMPT_TEMPLATES;
  protected readonly checklistPreview = DEFAULT_WRITING_PAIR_CHECKLIST_PREVIEW;
  protected readonly selectedTemplate = signal<GenrePromptTemplate>(
    GENRE_PROMPT_TEMPLATES[0],
  );
  protected readonly isGenerating = signal(false);
  protected readonly errorMessage = signal('');
  protected readonly showRubric = signal(true);
  protected readonly copied = signal(false);
  protected readonly copiedPrompt = signal(false);
  protected readonly savedExams = signal<GeneratedExamSet[]>(this.loadSavedExams());
  protected readonly activeExam = signal<GeneratedExamSet | null>(
    this.savedExams()[0] ?? null,
  );

  protected readonly isGeneratingPair = signal(false);
  protected readonly pairErrorMessage = signal('');
  protected readonly copiedPair = signal(false);
  protected readonly copiedPairPrompt = signal(false);
  protected readonly savedWritingPairs = signal<GeneratedWritingPair[]>(
    this.loadSavedWritingPairs(),
  );
  protected readonly activeWritingPair = signal<GeneratedWritingPair | null>(
    this.savedWritingPairs()[0] ?? null,
  );
  protected readonly checkedStepNumbers = signal<number[]>([]);

  protected readonly examForm = new FormGroup({
    title: new FormControl('', { nonNullable: true }),
    source: new FormControl('', { nonNullable: true }),
    writingPreference: new FormControl(
      GENRE_PROMPT_TEMPLATES[0].defaultWritingPreference,
      { nonNullable: true },
    ),
    passageText: new FormControl('', { nonNullable: true }),
  });

  protected readonly pairForm = new FormGroup({
    title: new FormControl('', { nonNullable: true }),
    source: new FormControl('', { nonNullable: true }),
    passageText: new FormControl('', { nonNullable: true }),
  });

  protected readonly examTotals = computed(() => {
    const exam = this.activeExam();
    if (!exam) return { readingTotal: 6, writingTotal: 4, grandTotal: 10 };
    return calculateExamTotals(
      exam.readingQuestions.map((q) => q.points),
      exam.writingRubric.map((r) => r.maxPoints),
    );
  });

  protected readonly checklistStatus = computed(() => {
    const total = this.activeWritingPair()?.checklist5Steps.length ?? 5;
    return calculateChecklistProgress(this.checkedStepNumbers(), total);
  });

  private loadSavedExams(): GeneratedExamSet[] {
    if (!this.isBrowser) return [];
    try {
      const raw = window.localStorage.getItem(SAVED_EXAMS_KEY);
      if (!raw) return [];
      const parsed = JSON.parse(raw) as unknown;
      return Array.isArray(parsed) ? (parsed as GeneratedExamSet[]) : [];
    } catch {
      return [];
    }
  }

  private persistSavedExams(items: GeneratedExamSet[]): void {
    this.savedExams.set(items);
    if (this.isBrowser) {
      try {
        window.localStorage.setItem(SAVED_EXAMS_KEY, JSON.stringify(items));
      } catch {
        // Ignore storage quota issues
      }
    }
  }

  protected selectTemplate(tpl: GenrePromptTemplate): void {
    this.selectedTemplate.set(tpl);
    this.examForm.controls.writingPreference.setValue(
      tpl.defaultWritingPreference,
    );
    this.errorMessage.set('');
  }

  protected loadCurrentTemplateSample(): void {
    const tpl = this.selectedTemplate();
    this.examForm.patchValue({
      title: tpl.sampleTitle,
      source: tpl.sampleSource,
      writingPreference: tpl.defaultWritingPreference,
      passageText: tpl.sampleText,
    });
    this.errorMessage.set('');
  }

  protected async copyPromptTemplate(): Promise<void> {
    if (!this.isBrowser || !navigator.clipboard) return;
    const val = this.examForm.getRawValue();
    const promptText = buildGenreExamPrompt({
      templateId: this.selectedTemplate().id as GenrePromptTemplateId,
      title: val.title || this.selectedTemplate().sampleTitle,
      source: val.source || this.selectedTemplate().sampleSource,
      passageText: val.passageText || '[Dán ngữ liệu vào đây]',
      writingPreference: val.writingPreference,
    });
    try {
      await navigator.clipboard.writeText(promptText);
      this.copiedPrompt.set(true);
      setTimeout(() => this.copiedPrompt.set(false), 2000);
    } catch {
      this.errorMessage.set('Không thể sao chép tự động lúc này.');
    }
  }

  protected clearForm(): void {
    this.examForm.reset({
      title: '',
      source: '',
      writingPreference: this.selectedTemplate().defaultWritingPreference,
      passageText: '',
    });
    this.errorMessage.set('');
  }

  protected openSavedExam(exam: GeneratedExamSet): void {
    this.activeExam.set(exam);
    this.showRubric.set(true);
    setTimeout(() => {
      document
        .getElementById('generated-exam-view')
        ?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }, 50);
  }

  protected deleteSavedExam(id: string): void {
    const next = this.savedExams().filter((e) => e.id !== id);
    this.persistSavedExams(next);
    if (this.activeExam()?.id === id) {
      this.activeExam.set(next[0] ?? null);
    }
  }

  protected levelTextClass(level: FourLevelCognitive): string {
    switch (level) {
      case 'nhan_biet':
        return 'text-[#1f64ba]';
      case 'thong_hieu':
        return 'text-[#0b2e5e]';
      case 'van_dung':
        return 'text-emerald-700';
      case 'van_dung_cao':
        return 'text-amber-700';
      default:
        return 'text-[#0b2e5e]';
    }
  }

  protected async copyExam(exam: GeneratedExamSet): Promise<void> {
    if (!this.isBrowser || !navigator.clipboard) return;
    try {
      await navigator.clipboard.writeText(formatExamForCopy(exam));
      this.copied.set(true);
      setTimeout(() => this.copied.set(false), 2000);
    } catch {
      this.errorMessage.set('Không thể sao chép tự động. Vui lòng chọn và sao chép thủ công.');
    }
  }

  protected async generateExam(): Promise<void> {
    this.errorMessage.set('');
    const val = this.examForm.getRawValue();
    if (val.passageText.trim().length < 40) {
      this.errorMessage.set(
        'Ngữ liệu quá ngắn. Vui lòng dán ít nhất 2–3 câu văn hoặc 1 khổ thơ (tối thiểu 40 kí tự).',
      );
      return;
    }

    this.isGenerating.set(true);
    try {
      const created = await this.aiTutor.generateExam({
        templateId: this.selectedTemplate().id,
        title: val.title,
        source: val.source,
        genreHint: this.selectedTemplate().shortTitle,
        writingPreference: val.writingPreference,
        passageText: val.passageText,
      });
      this.activeExam.set(created);
      this.showRubric.set(true);
      this.persistSavedExams([created, ...this.savedExams()].slice(0, 12));
      setTimeout(() => {
        document
          .getElementById('generated-exam-view')
          ?.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }, 60);
    } catch (err) {
      this.errorMessage.set(
        err instanceof Error
          ? err.message
          : 'Không thể tạo bộ câu hỏi và Rubric lúc này. Vui lòng thử lại.',
      );
    } finally {
      this.isGenerating.set(false);
    }
  }

  protected setMode(mode: 'exam' | 'writing_pair'): void {
    this.generatorMode.set(mode);
    this.errorMessage.set('');
    this.pairErrorMessage.set('');
  }

  private loadSavedWritingPairs(): GeneratedWritingPair[] {
    if (!this.isBrowser) return [];
    try {
      const raw = window.localStorage.getItem(SAVED_WRITING_PAIRS_KEY);
      if (!raw) return [];
      const parsed = JSON.parse(raw) as unknown;
      return Array.isArray(parsed) ? (parsed as GeneratedWritingPair[]) : [];
    } catch {
      return [];
    }
  }

  private persistSavedWritingPairs(items: GeneratedWritingPair[]): void {
    this.savedWritingPairs.set(items);
    if (this.isBrowser) {
      try {
        window.localStorage.setItem(
          SAVED_WRITING_PAIRS_KEY,
          JSON.stringify(items),
        );
      } catch {
        // Ignore storage quota issues
      }
    }
  }

  protected loadPairSample(): void {
    const tpl = this.selectedTemplate();
    this.pairForm.patchValue({
      title: tpl.sampleTitle,
      source: tpl.sampleSource,
      passageText: tpl.sampleText,
    });
    this.pairErrorMessage.set('');
  }

  protected clearPairForm(): void {
    this.pairForm.reset({ title: '', source: '', passageText: '' });
    this.pairErrorMessage.set('');
  }

  protected openSavedWritingPair(pair: GeneratedWritingPair): void {
    this.activeWritingPair.set(pair);
    this.checkedStepNumbers.set([]);
    setTimeout(() => {
      document
        .getElementById('generated-writing-pair-view')
        ?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }, 50);
  }

  protected deleteSavedWritingPair(id: string): void {
    const next = this.savedWritingPairs().filter((p) => p.id !== id);
    this.persistSavedWritingPairs(next);
    if (this.activeWritingPair()?.id === id) {
      this.activeWritingPair.set(next[0] ?? null);
      this.checkedStepNumbers.set([]);
    }
  }

  protected isChecklistStepChecked(stepNumber: number): boolean {
    return this.checkedStepNumbers().includes(stepNumber);
  }

  protected toggleChecklistStep(stepNumber: number): void {
    this.checkedStepNumbers.update((current) =>
      current.includes(stepNumber)
        ? current.filter((n) => n !== stepNumber)
        : [...current, stepNumber],
    );
  }

  protected resetChecklist(): void {
    this.checkedStepNumbers.set([]);
  }

  protected async copyWritingPairPrompt(): Promise<void> {
    if (!this.isBrowser || !navigator.clipboard) return;
    const val = this.pairForm.getRawValue();
    const promptText = buildWritingPairPrompt({
      title: val.title || this.selectedTemplate().sampleTitle,
      source: val.source || this.selectedTemplate().sampleSource,
      passageText: val.passageText || '[Dán văn bản ngữ liệu vào đây]',
    });
    try {
      await navigator.clipboard.writeText(promptText);
      this.copiedPairPrompt.set(true);
      setTimeout(() => this.copiedPairPrompt.set(false), 2000);
    } catch {
      this.pairErrorMessage.set('Không thể sao chép tự động lúc này.');
    }
  }

  protected async copyWritingPair(pair: GeneratedWritingPair): Promise<void> {
    if (!this.isBrowser || !navigator.clipboard) return;
    try {
      await navigator.clipboard.writeText(formatWritingPairForCopy(pair));
      this.copiedPair.set(true);
      setTimeout(() => this.copiedPair.set(false), 2000);
    } catch {
      this.pairErrorMessage.set(
        'Không thể sao chép tự động. Vui lòng chọn và sao chép thủ công.',
      );
    }
  }

  protected async generateWritingPair(): Promise<void> {
    this.pairErrorMessage.set('');
    const val = this.pairForm.getRawValue();
    if (val.passageText.trim().length < 40) {
      this.pairErrorMessage.set(
        'Ngữ liệu quá ngắn. Vui lòng dán ít nhất 2–3 câu văn hoặc 1 khổ thơ (tối thiểu 40 kí tự).',
      );
      return;
    }

    this.isGeneratingPair.set(true);
    try {
      const created = await this.aiTutor.generateWritingPair({
        title: val.title,
        source: val.source,
        passageText: val.passageText,
      });
      this.activeWritingPair.set(created);
      this.checkedStepNumbers.set([]);
      this.persistSavedWritingPairs(
        [created, ...this.savedWritingPairs()].slice(0, 12),
      );
      setTimeout(() => {
        document
          .getElementById('generated-writing-pair-view')
          ?.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }, 60);
    } catch (err) {
      this.pairErrorMessage.set(
        err instanceof Error
          ? err.message
          : 'Không thể tạo 02 đề viết văn và bảng kiểm lúc này. Vui lòng thử lại.',
      );
    } finally {
      this.isGeneratingPair.set(false);
    }
  }

  protected onExamPassageUploaded(result: UploadedPassageResult): void {
    this.errorMessage.set('');
    this.examForm.patchValue({
      title: result.title || this.examForm.controls.title.value,
      source: result.source || this.examForm.controls.source.value,
      passageText: result.passageText,
    });
    if (result.autoGenerate) {
      void this.generateExam();
    }
  }

  protected onPairPassageUploaded(result: UploadedPassageResult): void {
    this.pairErrorMessage.set('');
    this.pairForm.patchValue({
      title: result.title || this.pairForm.controls.title.value,
      source: result.source || this.pairForm.controls.source.value,
      passageText: result.passageText,
    });
    if (result.autoGenerate) {
      void this.generateWritingPair();
    }
  }
}
