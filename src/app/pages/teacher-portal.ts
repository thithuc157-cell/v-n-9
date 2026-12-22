import { isPlatformBrowser } from '@angular/common';
import {
  ChangeDetectionStrategy,
  Component,
  OnInit,
  PLATFORM_ID,
  computed,
  inject,
  signal,
} from '@angular/core';
import { FormControl, FormGroup, ReactiveFormsModule } from '@angular/forms';
import { MatIconModule } from '@angular/material/icon';
import { ASSESSMENT_PACKS, getAssessmentById } from '../core/assessment-data';
import { FirebaseService } from '../core/firebase-service';
import {
  computeSubmissionStats,
  generateSubmissionsCsvWithBom,
  type StudentSubmissionRecord,
} from '../core/submission-logic';

@Component({
  selector: 'app-teacher-portal',
  imports: [ReactiveFormsModule, MatIconModule],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="min-w-0 space-y-6">
      <!-- Page Header -->
      <section class="frame-panel min-w-0 rounded-xl p-5 sm:p-6">
        <div class="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div class="min-w-0">
            <p class="text-xs font-medium text-[#1f64ba]">
              Khu vực dành riêng cho giáo viên Ngữ văn 9 · Kết nối Firebase trực tiếp
            </p>
            <h1 class="mt-1 text-2xl font-bold text-[#0b2e5e] sm:text-3xl">
              Mục Giáo viên — Danh sách &amp; Chấm điểm
            </h1>
          </div>
          @if (unlocked()) {
            <div class="flex flex-wrap items-center gap-2">
              @if (firebase.user(); as u) {
                <span class="text-xs font-medium text-slate-600">
                  {{ u.email }}
                </span>
                <button
                  type="button"
                  (click)="signOutTeacher()"
                  class="inline-flex shrink-0 items-center gap-1 whitespace-nowrap rounded-lg border border-[#0f3d7a]/25 bg-white px-3 py-1.5 text-xs font-semibold text-[#0b2e5e] hover:bg-[#eef5fd]"
                >
                  <mat-icon class="!h-4 !w-4 !text-[15px]" aria-hidden="true">logout</mat-icon>
                  <span>Đăng xuất Google</span>
                </button>
              }
              <button
                type="button"
                (click)="lockPortal()"
                class="inline-flex shrink-0 items-center gap-1 whitespace-nowrap rounded-lg border border-rose-200 bg-rose-50 px-3 py-1.5 text-xs font-semibold text-rose-800 hover:bg-rose-100"
              >
                <mat-icon class="!h-4 !w-4 !text-[15px]" aria-hidden="true">lock</mat-icon>
                <span>Khóa lại</span>
              </button>
            </div>
          }
        </div>
      </section>

      <!-- Layer 1: Passcode Gate (Server-Verified) -->
      @if (!unlocked()) {
        <section class="frame-panel-strong mx-auto max-w-md rounded-xl p-6 sm:p-7">
          <div class="flex items-start gap-2.5 text-[#0b2e5e] sm:items-center">
            <mat-icon class="mt-0.5 !h-6 !w-6 shrink-0 !text-[24px] text-[#1f64ba] sm:mt-0" aria-hidden="true">lock</mat-icon>
            <h2 class="text-lg font-bold leading-snug">
              {{ passcodeConfigured() ? 'Mở khóa Mục Giáo viên' : 'Thiết lập mật khẩu giáo viên lần đầu' }}
            </h2>
          </div>

          <p class="mt-2 text-xs leading-relaxed text-slate-600">
            @if (passcodeConfigured()) {
              Vui lòng nhập mật khẩu giáo viên (được xác minh an toàn trên máy chủ) để xem bài làm học sinh và xuất bảng điểm Excel.
            } @else {
              Máy chủ chưa gắn biến bí mật <strong>TEACHER_PASSCODE</strong> trong <strong>Settings &gt; Secrets</strong>. Thầy/cô hãy nhập mật khẩu mong muốn để khóa ngay cho phiên này (nên đồng thời thêm <strong>TEACHER_PASSCODE</strong> vào Settings &gt; Secrets để lưu vĩnh viễn).
            }
          </p>

          <form [formGroup]="passcodeForm" (ngSubmit)="submitPasscode()" class="mt-5 space-y-4">
            <div>
              <label for="teacher-passcode" class="block text-xs font-semibold text-[#0b2e5e]">
                {{ passcodeConfigured() ? 'Mật khẩu giáo viên' : 'Tạo mật khẩu giáo viên' }}
              </label>
              <input
                id="teacher-passcode"
                type="password"
                formControlName="passcode"
                placeholder="Nhập mật khẩu..."
                autocomplete="current-password"
                class="mt-1.5 w-full rounded-lg border border-[#0f3d7a]/25 bg-white px-3.5 py-2.5 text-sm text-slate-800 placeholder:text-slate-400 focus:border-[#0b2e5e] focus:outline-none focus:ring-2 focus:ring-[#1f64ba]/20"
              />
            </div>

            @if (authError()) {
              <p role="alert" class="rounded-lg border border-rose-200 bg-rose-50 px-3.5 py-2 text-xs text-rose-800">
                {{ authError() }}
              </p>
            }

            <button
              type="submit"
              [disabled]="isCheckingAuth()"
              class="inline-flex w-full items-center justify-center gap-2 rounded-lg bg-[#0b2e5e] px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#164f98] disabled:opacity-60"
            >
              <mat-icon class="!h-5 !w-5 !text-[20px]" aria-hidden="true">key</mat-icon>
              <span>
                {{ isCheckingAuth() ? 'Đang xác minh...' : passcodeConfigured() ? 'Mở khóa' : 'Thiết lập & Mở khóa' }}
              </span>
            </button>
          </form>
        </section>
      } @else if (!firebase.isAuthorizedTeacher()) {
        <!-- Layer 2: Firebase Google Sign-In for reading protected Firestore data -->
        <section class="frame-panel-strong mx-auto max-w-lg rounded-xl p-6 text-center sm:p-7">
          <div class="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-[#eef5fd] text-[#0b2e5e]">
            <mat-icon class="!h-7 !w-7 !text-[28px]" aria-hidden="true">verified_user</mat-icon>
          </div>
          <h2 class="mt-3 text-lg font-bold text-[#0b2e5e]">
            Xác thực tài khoản Google Giáo viên
          </h2>
          <p class="mt-2 text-xs leading-relaxed text-slate-600">
            Để bảo vệ thông tin Họ tên, Lớp và bài viết của học sinh trên Firebase Firestore, vui lòng đăng nhập bằng tài khoản Google giáo viên đã được phân quyền để tải danh sách bài nộp và chấm điểm từ bất kỳ máy tính nào.
          </p>
          @if (loadError()) {
            <p role="alert" class="mt-3 rounded-lg border border-rose-200 bg-rose-50 px-3.5 py-2 text-xs text-rose-800">
              {{ loadError() }}
            </p>
          }
          <button
            type="button"
            (click)="signInTeacher()"
            class="mt-5 inline-flex items-center justify-center gap-2 rounded-lg bg-[#0b2e5e] px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#164f98]"
          >
            <mat-icon class="!h-5 !w-5 !text-[20px]" aria-hidden="true">login</mat-icon>
            <span>Đăng nhập Google Giáo viên</span>
          </button>
        </section>
      } @else {
        <!-- KPI Cards -->
        <section class="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <div class="frame-panel rounded-xl p-4 sm:p-5">
            <p class="text-xs font-medium text-slate-500">Tổng lượt nộp</p>
            <p class="font-tabular mt-1 whitespace-nowrap text-2xl font-bold text-[#0b2e5e]">
              {{ stats().totalSubmissions }}
            </p>
          </div>
          <div class="frame-panel rounded-xl p-4 sm:p-5">
            <p class="text-xs font-medium text-slate-500">Số học sinh</p>
            <p class="font-tabular mt-1 whitespace-nowrap text-2xl font-bold text-[#0b2e5e]">
              {{ stats().uniqueStudents }}
            </p>
          </div>
          <div class="frame-panel rounded-xl p-4 sm:p-5">
            <p class="text-xs font-medium text-slate-500">Điểm TN trung bình</p>
            <p class="font-tabular mt-1 whitespace-nowrap text-2xl font-bold text-[#1f64ba]">
              {{ stats().avgQuizScore }}đ
            </p>
          </div>
          <div class="frame-panel rounded-xl p-4 sm:p-5">
            <p class="text-xs font-medium text-slate-500">Đã chấm tự luận</p>
            <p class="font-tabular mt-1 whitespace-nowrap text-2xl font-bold text-emerald-700">
              {{ stats().gradedCount }} / {{ stats().totalSubmissions }}
            </p>
          </div>
        </section>

        <!-- Filters & Excel CSV Export Toolbar -->
        <section class="frame-panel min-w-0 rounded-xl p-5">
          <div class="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
            <div class="grid flex-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
              <div>
                <label for="gv-search" class="sr-only">Tìm theo họ tên</label>
                <input
                  id="gv-search"
                  type="text"
                  [formControl]="searchControl"
                  placeholder="Tìm họ tên học sinh..."
                  class="w-full rounded-lg border border-[#0f3d7a]/25 bg-white px-3 py-2 text-xs text-slate-800 placeholder:text-slate-400 focus:border-[#0b2e5e] focus:outline-none"
                />
              </div>
              <div>
                <label for="gv-class" class="sr-only">Lọc theo lớp</label>
                <select
                  id="gv-class"
                  [formControl]="classFilterControl"
                  class="w-full rounded-lg border border-[#0f3d7a]/25 bg-white px-3 py-2 text-xs text-[#0b2e5e] focus:border-[#0b2e5e] focus:outline-none"
                >
                  <option value="all">Tất cả các lớp</option>
                  @for (cls of availableClasses(); track cls) {
                    <option [value]="cls">Lớp {{ cls }}</option>
                  }
                </select>
              </div>
              <div>
                <label for="gv-assessment" class="sr-only">Lọc theo đề</label>
                <select
                  id="gv-assessment"
                  [formControl]="assessmentFilterControl"
                  class="w-full rounded-lg border border-[#0f3d7a]/25 bg-white px-3 py-2 text-xs text-[#0b2e5e] focus:border-[#0b2e5e] focus:outline-none"
                >
                  <option value="all">Tất cả các đề</option>
                  @for (p of assessmentPacks; track p.id) {
                    <option [value]="p.id">{{ p.title }}</option>
                  }
                </select>
              </div>
              <div>
                <label for="gv-attempt" class="sr-only">Lọc lần nộp</label>
                <select
                  id="gv-attempt"
                  [formControl]="attemptFilterControl"
                  class="w-full rounded-lg border border-[#0f3d7a]/25 bg-white px-3 py-2 text-xs text-[#0b2e5e] focus:border-[#0b2e5e] focus:outline-none"
                >
                  <option value="all">Cả Lần 1 &amp; Lần 2</option>
                  <option value="1">Chỉ Lần 1</option>
                  <option value="2">Chỉ Lần 2</option>
                </select>
              </div>
            </div>

            <div class="flex flex-wrap items-center gap-2">
              <button
                type="button"
                (click)="refreshSubmissions()"
                [disabled]="isLoading()"
                class="inline-flex shrink-0 items-center gap-1.5 whitespace-nowrap rounded-lg border border-[#0f3d7a]/25 bg-white px-3.5 py-2 text-xs font-semibold text-[#0b2e5e] hover:bg-[#eef5fd]"
              >
                <mat-icon
                  class="!h-4 !w-4 !text-[16px]"
                  [class.animate-spin]="isLoading()"
                  aria-hidden="true"
                >
                  refresh
                </mat-icon>
                <span>Làm mới</span>
              </button>
              <button
                type="button"
                (click)="exportExcelCsv()"
                [disabled]="filteredSubmissions().length === 0"
                class="inline-flex shrink-0 items-center gap-1.5 whitespace-nowrap rounded-lg bg-emerald-700 px-4 py-2 text-xs font-semibold text-white transition-colors hover:bg-emerald-800 disabled:opacity-50"
              >
                <mat-icon class="!h-4 !w-4 !text-[16px]" aria-hidden="true">download</mat-icon>
                <span>Tải bảng điểm Excel (CSV)</span>
              </button>
            </div>
          </div>

          @if (loadError()) {
            <p role="alert" class="mt-3 rounded-lg border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-xs text-rose-800">
              {{ loadError() }}
            </p>
          }

          <!-- Submissions Table -->
          <div class="mt-4 overflow-x-auto rounded-xl border border-[#0f3d7a]/15 bg-white">
            <table class="w-full min-w-[780px] text-left text-xs">
              <thead class="border-b border-[#0f3d7a]/15 bg-[#f4f8fe] text-[#0b2e5e]">
                <tr>
                  <th class="px-3.5 py-3 font-bold">Học sinh</th>
                  <th class="px-3.5 py-3 font-bold">Lớp</th>
                  <th class="px-3.5 py-3 font-bold">Đề kiểm tra</th>
                  <th class="px-3.5 py-3 font-bold">Lần nộp</th>
                  <th class="px-3.5 py-3 font-bold">Điểm TN</th>
                  <th class="px-3.5 py-3 font-bold">Tự luận (GV)</th>
                  <th class="px-3.5 py-3 font-bold">Tổng</th>
                  <th class="px-3.5 py-3 font-bold">Thời gian</th>
                  <th class="px-3.5 py-3 text-right font-bold">Thao tác</th>
                </tr>
              </thead>
              <tbody class="divide-y divide-slate-200 text-slate-700">
                @if (isLoading()) {
                  <tr>
                    <td colspan="9" class="px-4 py-8 text-center text-slate-500">
                      Đang tải dữ liệu bài nộp từ Firebase...
                    </td>
                  </tr>
                } @else if (filteredSubmissions().length === 0) {
                  <tr>
                    <td colspan="9" class="px-4 py-8 text-center text-slate-500">
                      Chưa có bài nộp nào phù hợp bộ lọc. Học sinh có thể làm bài tại mục <strong>Kiểm tra</strong>.
                    </td>
                  </tr>
                } @else {
                  @for (row of filteredSubmissions(); track row.id) {
                    <tr [class.bg-[#eef5fd]]="selectedSubmission()?.id === row.id" class="hover:bg-[#f7fbff]">
                      <td class="px-3.5 py-3 font-semibold text-[#0b2e5e]">{{ row.fullName }}</td>
                      <td class="px-3.5 py-3">{{ row.className }}</td>
                      <td class="max-w-[200px] truncate px-3.5 py-3">{{ row.assessmentTitle }}</td>
                      <td class="px-3.5 py-3">
                        <span [class]="row.attempt === 2 ? 'text-emerald-700 font-bold' : 'text-[#1f64ba] font-semibold'">
                          Lần {{ row.attempt }}
                        </span>
                      </td>
                      <td class="font-tabular px-3.5 py-3 font-semibold">
                        {{ row.quizScore }}/{{ row.quizMaxScore }}
                      </td>
                      <td class="font-tabular px-3.5 py-3">
                        @if (hasGrade(row)) {
                          <span class="font-semibold text-emerald-700">{{ row.teacherEssayScore }}đ</span>
                        } @else {
                          <span class="text-slate-400">Chưa chấm</span>
                        }
                      </td>
                      <td class="font-tabular px-3.5 py-3 font-bold text-[#0b2e5e]">
                        {{ totalRowScore(row) }}đ
                      </td>
                      <td class="font-tabular whitespace-nowrap px-3.5 py-3 text-slate-500">
                        {{ row.submittedAtText }}
                      </td>
                      <td class="px-3.5 py-3 text-right">
                        <button
                          type="button"
                          (click)="selectSubmission(row)"
                          class="inline-flex shrink-0 items-center gap-1 whitespace-nowrap rounded-md border border-[#0b2e5e] bg-white px-2.5 py-1 text-[11px] font-semibold text-[#0b2e5e] hover:bg-[#0b2e5e] hover:text-white"
                        >
                          <mat-icon class="!h-3.5 !w-3.5 !text-[14px]" aria-hidden="true">rate_review</mat-icon>
                          <span>Xem &amp; chấm</span>
                        </button>
                      </td>
                    </tr>
                  }
                }
              </tbody>
            </table>
          </div>
        </section>

        <!-- Detail View & Essay Grading Panel -->
        @if (selectedSubmission(); as sub) {
          <section id="teacher-detail-panel" class="frame-panel-strong min-w-0 rounded-xl p-5 sm:p-6">
            <div class="flex flex-wrap items-start justify-between gap-3 border-b border-[#0f3d7a]/15 pb-4">
              <div>
                <p class="text-xs font-medium text-[#1f64ba]">
                  {{ sub.assessmentTitle }} · Lần nộp {{ sub.attempt }}
                </p>
                <h2 class="mt-0.5 text-xl font-bold text-[#0b2e5e]">
                  {{ sub.fullName }} — Lớp {{ sub.className }}
                </h2>
                <p class="mt-0.5 text-xs text-slate-600">
                  Nộp lúc {{ sub.submittedAtText }} · Trắc nghiệm: <strong class="font-tabular text-[#0b2e5e]">{{ sub.quizScore }}/{{ sub.quizMaxScore }}đ</strong>
                  @if (sub.attempt === 2 && sub.prevAttemptQuizScore !== undefined) {
                    · (Lần 1: <strong class="font-tabular">{{ sub.prevAttemptQuizScore }}đ</strong>)
                  }
                </p>
              </div>
              <button
                type="button"
                (click)="selectedSubmission.set(null)"
                aria-label="Đóng chi tiết bài làm"
                class="rounded-lg border border-[#0f3d7a]/20 bg-white p-1.5 text-slate-500 hover:bg-slate-50"
              >
                <mat-icon class="!h-5 !w-5 !text-[20px]" aria-hidden="true">close</mat-icon>
              </button>
            </div>

            <div class="mt-5 grid gap-6 lg:grid-cols-12">
              <!-- Full Student Work -->
              <div class="min-w-0 space-y-4 lg:col-span-7">
                <div class="rounded-lg border border-[#0f3d7a]/15 bg-[#f7fbff] p-4">
                  <h3 class="text-xs font-bold text-[#0b2e5e]">
                    Chi tiết đáp án trắc nghiệm ({{ sub.quizCorrectCount }}/{{ sub.quizTotalCount }} đúng)
                  </h3>
                  <ul class="mt-2 space-y-1.5 text-xs leading-relaxed text-slate-700">
                    @for (detail of quizDetailList(sub); track detail.num) {
                      <li [class]="detail.correct ? 'text-emerald-800' : 'text-rose-800'">
                        <strong>Câu {{ detail.num }}:</strong>
                        Chọn {{ detail.chosenLetter }}
                        @if (detail.correct) {
                          (Đúng)
                        } @else {
                          (Sai — Đáp án đúng: {{ detail.correctLetter }})
                        }
                      </li>
                    }
                  </ul>
                </div>

                <div class="rounded-lg border border-[#0f3d7a]/15 bg-white p-4">
                  <p class="text-xs font-bold text-[#1f64ba]">Tự luận Đọc hiểu 1</p>
                  <p class="mt-1 whitespace-pre-wrap text-sm leading-relaxed text-slate-800">
                    {{ sub.essayAnswers.readingQ1 || '(Học sinh bỏ trống)' }}
                  </p>
                </div>

                <div class="rounded-lg border border-[#0f3d7a]/15 bg-white p-4">
                  <p class="text-xs font-bold text-[#1f64ba]">Tự luận Đọc hiểu 2</p>
                  <p class="mt-1 whitespace-pre-wrap text-sm leading-relaxed text-slate-800">
                    {{ sub.essayAnswers.readingQ2 || '(Học sinh bỏ trống)' }}
                  </p>
                </div>

                <div class="rounded-lg border border-[#0f3d7a]/15 bg-white p-4">
                  <div class="flex items-center justify-between gap-2">
                    <p class="text-xs font-bold text-[#0b2e5e]">Bài viết tự luận</p>
                    <span class="font-tabular text-xs text-slate-500">{{ sub.essayWordCount }} từ</span>
                  </div>
                  <p class="font-literary mt-2 whitespace-pre-wrap text-[15px] leading-7 text-slate-800">
                    {{ sub.essayAnswers.essayText || '(Học sinh bỏ trống)' }}
                  </p>
                </div>
              </div>

              <!-- Grading Form -->
              <form [formGroup]="gradeForm" (ngSubmit)="saveGrade(sub)" class="min-w-0 space-y-4 rounded-xl border border-[#0f3d7a]/20 bg-[#f4f8fe] p-5 lg:col-span-5">
                <h3 class="text-base font-bold text-[#0b2e5e]">
                  Nhập điểm tự luận &amp; nhận xét
                </h3>

                <div>
                  <label for="gv-essay-score" class="block text-xs font-semibold text-[#0b2e5e]">
                    Điểm tự luận (thang 0 – 10)
                  </label>
                  <input
                    id="gv-essay-score"
                    type="number"
                    step="0.25"
                    min="0"
                    max="10"
                    formControlName="teacherEssayScore"
                    placeholder="Ví dụ: 4.5"
                    class="font-tabular mt-1.5 w-full rounded-lg border border-[#0f3d7a]/25 bg-white px-3.5 py-2.5 text-sm text-[#0b2e5e] focus:border-[#0b2e5e] focus:outline-none focus:ring-2 focus:ring-[#1f64ba]/20"
                  />
                </div>

                <div>
                  <label for="gv-comment" class="block text-xs font-semibold text-[#0b2e5e]">
                    Nhận xét của giáo viên
                  </label>
                  <textarea
                    id="gv-comment"
                    rows="5"
                    formControlName="teacherComment"
                    placeholder="Ghi nhận điểm mạnh, lỗi cần khắc phục..."
                    class="mt-1.5 w-full rounded-lg border border-[#0f3d7a]/25 bg-white px-3.5 py-2.5 text-sm leading-relaxed text-slate-800 focus:border-[#0b2e5e] focus:outline-none focus:ring-2 focus:ring-[#1f64ba]/20"
                  ></textarea>
                </div>

                @if (gradeFeedback()) {
                  <p
                    role="status"
                    [class]="gradeError() ? 'text-rose-700' : 'text-emerald-700'"
                    class="text-xs font-semibold"
                  >
                    {{ gradeFeedback() }}
                  </p>
                }

                <button
                  type="submit"
                  [disabled]="isSavingGrade()"
                  class="inline-flex w-full items-center justify-center gap-2 rounded-lg bg-[#0b2e5e] px-4 py-2.5 text-sm font-semibold text-white hover:bg-[#164f98] disabled:opacity-60"
                >
                  <mat-icon class="!h-4 !w-4 !text-[18px]" aria-hidden="true">save</mat-icon>
                  <span>{{ isSavingGrade() ? 'Đang lưu...' : 'Lưu điểm tự luận' }}</span>
                </button>
              </form>
            </div>
          </section>
        }
      }
    </div>
  `,
})
export class TeacherPortal implements OnInit {
  private readonly platformId = inject(PLATFORM_ID);
  private readonly isBrowser = isPlatformBrowser(this.platformId);
  protected readonly firebase = inject(FirebaseService);

  protected readonly assessmentPacks = ASSESSMENT_PACKS;
  protected readonly passcodeConfigured = signal(true);
  // In-memory only (never stored in localStorage/sessionStorage)
  private readonly sessionToken = signal<string | null>(null);
  protected readonly unlocked = computed(() => Boolean(this.sessionToken()));

  protected readonly isCheckingAuth = signal(false);
  protected readonly authError = signal('');

  protected readonly submissions = signal<StudentSubmissionRecord[]>([]);
  protected readonly isLoading = signal(false);
  protected readonly loadError = signal('');
  protected readonly selectedSubmission = signal<StudentSubmissionRecord | null>(
    null,
  );

  protected readonly isSavingGrade = signal(false);
  protected readonly gradeFeedback = signal('');
  protected readonly gradeError = signal(false);

  protected readonly passcodeForm = new FormGroup({
    passcode: new FormControl('', { nonNullable: true }),
  });

  protected readonly gradeForm = new FormGroup({
    teacherEssayScore: new FormControl('', { nonNullable: true }),
    teacherComment: new FormControl('', { nonNullable: true }),
  });

  protected readonly searchControl = new FormControl('', { nonNullable: true });
  protected readonly classFilterControl = new FormControl('all', {
    nonNullable: true,
  });
  protected readonly assessmentFilterControl = new FormControl('all', {
    nonNullable: true,
  });
  protected readonly attemptFilterControl = new FormControl('all', {
    nonNullable: true,
  });

  private readonly filterTick = signal(0);

  protected readonly availableClasses = computed(() => {
    const classes = new Set(
      this.submissions()
        .map((s) => s.className.trim())
        .filter(Boolean),
    );
    return Array.from(classes).sort((a, b) => a.localeCompare(b, 'vi'));
  });

  protected readonly filteredSubmissions = computed(() => {
    void this.filterTick();
    const q = this.searchControl.getRawValue().trim().toLowerCase();
    const cls = this.classFilterControl.getRawValue();
    const aid = this.assessmentFilterControl.getRawValue();
    const att = this.attemptFilterControl.getRawValue();

    return this.submissions().filter((row) => {
      if (q && !row.fullName.toLowerCase().includes(q)) return false;
      if (cls !== 'all' && row.className !== cls) return false;
      if (aid !== 'all' && row.assessmentId !== aid) return false;
      if (att !== 'all' && String(row.attempt) !== att) return false;
      return true;
    });
  });

  protected readonly stats = computed(() =>
    computeSubmissionStats(this.filteredSubmissions()),
  );

  constructor() {
    this.searchControl.valueChanges.subscribe(() =>
      this.filterTick.update((n) => n + 1),
    );
    this.classFilterControl.valueChanges.subscribe(() =>
      this.filterTick.update((n) => n + 1),
    );
    this.assessmentFilterControl.valueChanges.subscribe(() =>
      this.filterTick.update((n) => n + 1),
    );
    this.attemptFilterControl.valueChanges.subscribe(() =>
      this.filterTick.update((n) => n + 1),
    );
  }

  ngOnInit(): void {
    if (this.isBrowser) {
      void this.checkPasscodeConfig();
    }
  }

  private async checkPasscodeConfig(): Promise<void> {
    try {
      const res = await fetch('/api/teacher/auth-status');
      const data = (await res.json()) as { configured?: boolean };
      this.passcodeConfigured.set(Boolean(data.configured));
    } catch {
      this.passcodeConfigured.set(true);
    }
  }

  protected async submitPasscode(): Promise<void> {
    const passcode = this.passcodeForm.getRawValue().passcode.trim();
    if (!passcode) {
      this.authError.set('Vui lòng nhập mật khẩu giáo viên.');
      return;
    }

    this.isCheckingAuth.set(true);
    this.authError.set('');
    try {
      const endpoint = this.passcodeConfigured()
        ? '/api/teacher/unlock'
        : '/api/teacher/claim';
      const res = await fetch(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ passcode }),
      });
      const data = (await res.json()) as { token?: string; error?: string };
      if (!res.ok || !data.token) {
        this.authError.set(
          data.error || 'Chưa thể mở khóa. Vui lòng kiểm tra mật khẩu.',
        );
        return;
      }
      this.passcodeConfigured.set(true);
      this.sessionToken.set(data.token);
      this.passcodeForm.reset({ passcode: '' });

      if (this.firebase.isAuthorizedTeacher()) {
        await this.refreshSubmissions();
      }
    } catch {
      this.authError.set('Không thể kết nối máy chủ xác minh. Vui lòng thử lại.');
    } finally {
      this.isCheckingAuth.set(false);
    }
  }

  protected async lockPortal(): Promise<void> {
    const token = this.sessionToken();
    this.sessionToken.set(null);
    this.selectedSubmission.set(null);
    this.submissions.set([]);
    if (token) {
      try {
        await fetch('/api/teacher/logout', {
          method: 'POST',
          headers: { Authorization: `Bearer ${token}` },
        });
      } catch {
        // Ignore network error on logout
      }
    }
  }

  protected async signInTeacher(): Promise<void> {
    this.loadError.set('');
    try {
      await this.firebase.signInTeacherWithGoogle();
      await this.refreshSubmissions();
    } catch {
      this.loadError.set(
        'Chưa thể đăng nhập Google lúc này. Thầy/cô vui lòng cho phép cửa sổ đăng nhập rồi thử lại.',
      );
    }
  }

  protected async signOutTeacher(): Promise<void> {
    await this.firebase.signOutTeacher();
    this.submissions.set([]);
    this.selectedSubmission.set(null);
  }

  protected async refreshSubmissions(): Promise<void> {
    if (!this.firebase.isAuthorizedTeacher()) return;
    this.isLoading.set(true);
    this.loadError.set('');
    try {
      const list = await this.firebase.listAllSubmissions();
      this.submissions.set(list);
    } catch (err) {
      const msg = err instanceof Error ? err.message : String(err);
      if (/insufficient permissions|permission-denied/i.test(msg)) {
        this.loadError.set(
          'Tài khoản Google này chưa nằm trong danh sách giáo viên được phân quyền đọc dữ liệu Firestore.',
        );
      } else {
        this.loadError.set(
          'Không thể tải danh sách bài nộp từ Firebase. Vui lòng thử lại.',
        );
      }
    } finally {
      this.isLoading.set(false);
    }
  }

  protected selectSubmission(row: StudentSubmissionRecord): void {
    this.selectedSubmission.set(row);
    this.gradeFeedback.set('');
    this.gradeError.set(false);
    this.gradeForm.setValue({
      teacherEssayScore:
        typeof row.teacherEssayScore === 'number'
          ? String(row.teacherEssayScore)
          : '',
      teacherComment: row.teacherComment ?? '',
    });
    setTimeout(() => {
      document
        .getElementById('teacher-detail-panel')
        ?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }, 50);
  }

  protected hasGrade(row: StudentSubmissionRecord): boolean {
    return (
      typeof row.teacherEssayScore === 'number' &&
      Number.isFinite(row.teacherEssayScore)
    );
  }

  protected totalRowScore(row: StudentSubmissionRecord): number {
    const essay = this.hasGrade(row) ? (row.teacherEssayScore ?? 0) : 0;
    return Math.round((row.quizScore + essay) * 100) / 100;
  }

  protected quizDetailList(
    sub: StudentSubmissionRecord,
  ): {
    num: number;
    correct: boolean;
    chosenLetter: string;
    correctLetter: string;
  }[] {
    const letters = ['A', 'B', 'C', 'D'];
    const pack = getAssessmentById(sub.assessmentId);
    return pack.quizQuestions.map((q, idx) => {
      const chosen = sub.quizAnswers[idx] ?? -1;
      return {
        num: idx + 1,
        correct: chosen === q.correctIndex,
        chosenLetter: chosen >= 0 ? (letters[chosen] ?? 'Trống') : 'Bỏ trống',
        correctLetter: letters[q.correctIndex] ?? '',
      };
    });
  }

  protected async saveGrade(sub: StudentSubmissionRecord): Promise<void> {
    this.gradeFeedback.set('');
    this.gradeError.set(false);

    const rawScore = Number(this.gradeForm.getRawValue().teacherEssayScore);
    if (!Number.isFinite(rawScore) || rawScore < 0 || rawScore > 10) {
      this.gradeError.set(true);
      this.gradeFeedback.set('Điểm tự luận phải nằm trong khoảng từ 0 đến 10.');
      return;
    }

    const comment = this.gradeForm.getRawValue().teacherComment.trim();
    this.isSavingGrade.set(true);
    try {
      await this.firebase.saveTeacherGrade(sub.id, rawScore, comment);
      const rounded = Math.round(rawScore * 4) / 4;
      const updatedList = this.submissions().map((r) =>
        r.id === sub.id
          ? { ...r, teacherEssayScore: rounded, teacherComment: comment }
          : r,
      );
      this.submissions.set(updatedList);
      this.selectedSubmission.set({
        ...sub,
        teacherEssayScore: rounded,
        teacherComment: comment,
      });
      this.gradeFeedback.set('Đã lưu điểm tự luận và nhận xét lên Firebase!');
    } catch {
      this.gradeError.set(true);
      this.gradeFeedback.set('Chưa thể lưu điểm lúc này. Vui lòng thử lại.');
    } finally {
      this.isSavingGrade.set(false);
    }
  }

  protected exportExcelCsv(): void {
    if (!this.isBrowser) return;
    const rows = this.filteredSubmissions();
    if (rows.length === 0) return;

    const csv = generateSubmissionsCsvWithBom(rows);
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    const dateStamp = new Date().toISOString().slice(0, 10);
    link.href = url;
    link.download = `bang-diem-ngu-van-9-${dateStamp}.csv`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  }
}
