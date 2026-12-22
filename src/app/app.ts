import { ChangeDetectionStrategy, Component, inject, signal } from '@angular/core';
import { MatIconModule } from '@angular/material/icon';
import { RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';
import { ProgressStore } from './core/progress-store';

@Component({
  selector: 'app-root',
  imports: [RouterOutlet, RouterLink, RouterLinkActive, MatIconModule],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="frame-shell min-h-screen px-2.5 py-2.5 sm:px-4 sm:py-4 lg:px-6 lg:py-5">
      <div
        class="mx-auto flex min-h-[calc(100vh-1.25rem)] max-w-[1360px] flex-col overflow-x-clip rounded-2xl border-2 border-[#3b72ba]/45 bg-[#f4f8fe] shadow-lg sm:min-h-[calc(100vh-2rem)]"
      >
        <!-- Deep Blue Top Navigation Bar (Strict 3-Zone Contract) -->
        <header
          class="sticky top-0 z-30 flex items-center justify-between gap-3 rounded-t-[14px] border-b-2 border-[#082145] bg-[#0b2e5e] px-3.5 py-3 text-white sm:gap-5 sm:px-6 lg:px-7"
        >
          <!-- Zone 1: Brand Wordmark (single line) -->
          <a
            routerLink="/"
            class="flex shrink-0 items-center gap-2 whitespace-nowrap text-base font-bold tracking-tight text-white transition-opacity hover:opacity-90 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-sky-300 sm:text-lg"
          >
            <mat-icon class="!h-6 !w-6 !text-[24px] text-sky-300" aria-hidden="true">menu_book</mat-icon>
            <span>Văn 9 Kết Nối</span>
          </a>

          <!-- Zone 2: Concise single-line nav links -->
          <nav
            aria-label="Điều hướng chính"
            class="hidden items-center gap-4 text-[13px] font-medium text-sky-100/90 lg:flex xl:gap-5 xl:text-sm"
          >
            <a
              routerLink="/"
              routerLinkActive="text-white border-b-2 border-amber-300 pb-0.5"
              [routerLinkActiveOptions]="{ exact: true }"
              class="shrink-0 whitespace-nowrap transition-colors hover:text-white focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-sky-300"
            >
              Trang chủ
            </a>
            <a
              routerLink="/lo-trinh"
              routerLinkActive="text-white border-b-2 border-amber-300 pb-0.5"
              class="shrink-0 whitespace-nowrap transition-colors hover:text-white focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-sky-300"
            >
              Lộ trình
            </a>
            <a
              routerLink="/doc-hieu"
              routerLinkActive="text-white border-b-2 border-amber-300 pb-0.5"
              class="shrink-0 whitespace-nowrap transition-colors hover:text-white focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-sky-300"
            >
              Đọc hiểu
            </a>
            <a
              routerLink="/luyen-viet"
              routerLinkActive="text-white border-b-2 border-amber-300 pb-0.5"
              class="shrink-0 whitespace-nowrap transition-colors hover:text-white focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-sky-300"
            >
              Luyện viết
            </a>
            <a
              routerLink="/on-tap"
              routerLinkActive="text-white border-b-2 border-amber-300 pb-0.5"
              class="shrink-0 whitespace-nowrap transition-colors hover:text-white focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-sky-300"
            >
              Ôn tập
            </a>
            <a
              routerLink="/tao-de"
              routerLinkActive="text-white border-b-2 border-amber-300 pb-0.5"
              class="shrink-0 whitespace-nowrap transition-colors hover:text-white focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-sky-300"
            >
              Tạo đề
            </a>
            <a
              routerLink="/kiem-tra"
              routerLinkActive="text-white border-b-2 border-amber-300 pb-0.5"
              class="shrink-0 whitespace-nowrap transition-colors hover:text-white focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-sky-300"
            >
              Kiểm tra
            </a>
          </nav>

          <!-- Zone 3: Top-right Teacher Portal + Progress XP + mobile trigger -->
          <div class="flex shrink-0 items-center gap-2">
            <a
              routerLink="/giao-vien"
              aria-label="Mục Giáo viên"
              class="inline-flex shrink-0 items-center gap-1.5 whitespace-nowrap rounded-lg border border-sky-200/40 bg-[#123f7d] px-2.5 py-2 text-xs font-semibold text-white transition-colors hover:bg-[#1a529c] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sky-300 sm:px-3"
            >
              <mat-icon class="!h-4 !w-4 !text-[16px] text-amber-300" aria-hidden="true">lock</mat-icon>
              <span class="hidden sm:inline">Mục Giáo viên</span>
              <span class="sm:hidden">GV</span>
            </a>
            <a
              routerLink="/tien-do"
              class="hidden shrink-0 items-center gap-1.5 whitespace-nowrap rounded-lg bg-amber-300 px-3 py-2 text-xs font-bold text-[#0b2e5e] transition-colors hover:bg-amber-200 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white sm:inline-flex"
            >
              <mat-icon class="!h-4 !w-4 !text-[16px]" aria-hidden="true">emoji_events</mat-icon>
              <span>{{ progress.state().xp }} XP</span>
            </a>
            <button
              type="button"
              (click)="toggleMobileMenu()"
              [attr.aria-expanded]="mobileMenuOpen()"
              aria-label="Mở menu điều hướng"
              class="inline-flex h-10 w-10 items-center justify-center rounded-lg border border-sky-200/30 text-white transition-colors hover:bg-white/10 focus-visible:outline-2 focus-visible:outline-sky-300 lg:hidden"
            >
              <mat-icon aria-hidden="true">{{ mobileMenuOpen() ? 'close' : 'menu' }}</mat-icon>
            </button>
          </div>
        </header>

        <!-- Mobile Dropdown Navigation -->
        @if (mobileMenuOpen()) {
          <nav
            aria-label="Menu di động"
            class="flex flex-col gap-1 border-b border-[#0b2e5e]/20 bg-[#113c77] px-4 py-3 text-sm font-medium text-white lg:hidden"
          >
            <a routerLink="/" (click)="closeMobileMenu()" class="flex items-center gap-2 rounded-lg px-3 py-2.5 hover:bg-white/10">
              <mat-icon class="!h-5 !w-5 !text-[20px] text-sky-300" aria-hidden="true">home</mat-icon>
              <span>Trang chủ</span>
            </a>
            <a routerLink="/lo-trinh" (click)="closeMobileMenu()" class="flex items-center gap-2 rounded-lg px-3 py-2.5 hover:bg-white/10">
              <mat-icon class="!h-5 !w-5 !text-[20px] text-sky-300" aria-hidden="true">map</mat-icon>
              <span>Lộ trình học</span>
            </a>
            <a routerLink="/doc-hieu" (click)="closeMobileMenu()" class="flex items-center gap-2 rounded-lg px-3 py-2.5 hover:bg-white/10">
              <mat-icon class="!h-5 !w-5 !text-[20px] text-sky-300" aria-hidden="true">auto_stories</mat-icon>
              <span>Đọc hiểu (6.0đ)</span>
            </a>
            <a routerLink="/luyen-viet" (click)="closeMobileMenu()" class="flex items-center gap-2 rounded-lg px-3 py-2.5 hover:bg-white/10">
              <mat-icon class="!h-5 !w-5 !text-[20px] text-sky-300" aria-hidden="true">edit_note</mat-icon>
              <span>Luyện viết (4.0đ)</span>
            </a>
            <a routerLink="/on-tap" (click)="closeMobileMenu()" class="flex items-center gap-2 rounded-lg px-3 py-2.5 hover:bg-white/10">
              <mat-icon class="!h-5 !w-5 !text-[20px] text-sky-300" aria-hidden="true">style</mat-icon>
              <span>Ôn tập (Flashcard · Quiz · Podcast)</span>
            </a>
            <a routerLink="/tao-de" (click)="closeMobileMenu()" class="flex items-center gap-2 rounded-lg px-3 py-2.5 hover:bg-white/10">
              <mat-icon class="!h-5 !w-5 !text-[20px] text-sky-300" aria-hidden="true">assignment_add</mat-icon>
              <span>Tạo đề &amp; Rubric (4 cấp độ)</span>
            </a>
            <a routerLink="/kiem-tra" (click)="closeMobileMenu()" class="flex items-center gap-2 rounded-lg px-3 py-2.5 hover:bg-white/10">
              <mat-icon class="!h-5 !w-5 !text-[20px] text-amber-300" aria-hidden="true">fact_check</mat-icon>
              <span>Kiểm tra &amp; nộp bài (2 lần)</span>
            </a>
            <a routerLink="/giao-vien" (click)="closeMobileMenu()" class="flex items-center gap-2 rounded-lg border border-sky-200/30 bg-[#0b2e5e] px-3 py-2.5 font-semibold hover:bg-white/10">
              <mat-icon class="!h-5 !w-5 !text-[20px] text-amber-300" aria-hidden="true">lock</mat-icon>
              <span>Mục Giáo viên</span>
            </a>
            <a routerLink="/tien-do" (click)="closeMobileMenu()" class="mt-1 flex items-center justify-center gap-2 rounded-lg bg-amber-300 px-3 py-2.5 font-bold text-[#0b2e5e]">
              <mat-icon class="!h-5 !w-5 !text-[20px]" aria-hidden="true">emoji_events</mat-icon>
              <span>Tiến độ &amp; Huy hiệu ({{ progress.state().xp }} XP)</span>
            </a>
          </nav>
        }

        <!-- Main Workspace Content -->
        <main class="flex-1 px-4 py-6 sm:px-7 sm:py-8 lg:px-10">
          <router-outlet />
        </main>

        <!-- Clean Grounded Deep Blue Footer -->
        <footer
          class="flex flex-col items-start justify-between gap-3 rounded-b-[14px] border-t-2 border-[#082145] bg-[#0b2e5e] px-5 py-4 text-xs text-sky-100/85 sm:flex-row sm:items-center sm:px-7"
        >
          <div>
            <span class="font-semibold text-white">Văn 9 Kết Nối</span>
            <span class="mx-2 text-sky-300/60" aria-hidden="true">·</span>
            <span>Bám sát bộ sách Ngữ văn 9 – Kết nối tri thức với cuộc sống</span>
          </div>
          <div class="flex flex-wrap items-center gap-4">
            <a routerLink="/lo-trinh" class="hover:text-white">Khung chương trình</a>
            <a routerLink="/doc-hieu" class="hover:text-white">Ngữ liệu ngoài SGK</a>
            <a routerLink="/tien-do" class="hover:text-white">Theo dõi tiến độ</a>
          </div>
        </footer>
      </div>
    </div>
  `,
})
export class App {
  protected readonly progress = inject(ProgressStore);
  protected readonly mobileMenuOpen = signal(false);

  protected toggleMobileMenu(): void {
    this.mobileMenuOpen.update((v) => !v);
  }

  protected closeMobileMenu(): void {
    this.mobileMenuOpen.set(false);
  }
}
