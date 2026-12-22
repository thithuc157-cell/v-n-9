import { Routes } from '@angular/router';

export const routes: Routes = [
  {
    path: '',
    loadComponent: () => import('./pages/home').then((m) => m.Home),
  },
  {
    path: 'lo-trinh',
    loadComponent: () =>
      import('./pages/curriculum').then((m) => m.Curriculum),
  },
  {
    path: 'doc-hieu',
    loadComponent: () => import('./pages/reading').then((m) => m.Reading),
  },
  {
    path: 'luyen-viet',
    loadComponent: () => import('./pages/writing').then((m) => m.Writing),
  },
  {
    path: 'on-tap',
    loadComponent: () => import('./pages/study-hub').then((m) => m.StudyHub),
  },
  {
    path: 'tao-de',
    loadComponent: () =>
      import('./pages/exam-generator').then((m) => m.ExamGenerator),
  },
  {
    path: 'kiem-tra',
    loadComponent: () =>
      import('./pages/student-exam').then((m) => m.StudentExam),
  },
  {
    path: 'giao-vien',
    loadComponent: () =>
      import('./pages/teacher-portal').then((m) => m.TeacherPortal),
  },
  {
    path: 'tien-do',
    loadComponent: () => import('./pages/progress').then((m) => m.Progress),
  },
  {
    path: '**',
    redirectTo: '',
  },
];
