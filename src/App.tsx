import { lazy } from 'react';
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { AppShell } from './layouts/AppShell';
import { TeacherShell } from './layouts/TeacherShell';

const HomePage = lazy(() => import('./pages/HomePage').then((m) => ({ default: m.HomePage })));
const IctLabPage = lazy(() => import('./pages/IctLabPage').then((m) => ({ default: m.IctLabPage })));
const GrammarPage = lazy(() => import('./pages/GrammarPage').then((m) => ({ default: m.GrammarPage })));
const MathPage = lazy(() => import('./pages/MathPage').then((m) => ({ default: m.MathPage })));
const ExamsPage = lazy(() => import('./pages/ExamsPage').then((m) => ({ default: m.ExamsPage })));
const ProfileSyncPage = lazy(() =>
  import('./pages/ProfileSyncPage').then((m) => ({ default: m.ProfileSyncPage }))
);
const TeacherDashboardPage = lazy(() =>
  import('./pages/TeacherDashboardPage').then((m) => ({ default: m.TeacherDashboardPage }))
);

export function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route element={<AppShell />}>
          <Route index element={<HomePage />} />
          <Route path="ict" element={<IctLabPage />} />
          <Route path="grammar" element={<GrammarPage />} />
          <Route path="math" element={<MathPage />} />
          <Route path="exams" element={<ExamsPage />} />
          <Route path="profile" element={<ProfileSyncPage />} />
        </Route>

        <Route path="teacher" element={<TeacherShell />}>
          <Route index element={<TeacherDashboardPage />} />
        </Route>

        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </BrowserRouter>
  );
}
