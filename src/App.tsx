import { SearchProvider } from '@/components/SearchProvider';
import { Routes, Route, useLocation, Navigate } from 'react-router';
import { Suspense, lazy, useEffect, useSyncExternalStore } from 'react';
import type { ReactNode } from 'react';
import { Loader2 } from 'lucide-react';
import { Toaster } from '@/components/ui/sonner';
import { ProgressProvider } from '@/lib/progress';
import { AuthProvider, useAuth } from '@/lib/auth';
import { AuthGate } from '@/components/AuthGate';
import { ThemeProvider, useTheme } from '@/lib/theme';
import { getCatalogVersion, subscribeCatalog } from '@/data/catalog-events';

// Маршруты грузятся лениво: тяжёлые экраны (урок с песочницами, редактор,
// заметки) не попадают в стартовый бандл.
const Home = lazy(() => import('./pages/Home'));
const NotFoundPage = lazy(() => import('./pages/NotFoundPage'));
const CoursePage = lazy(() => import('./pages/CoursePage'));
const LessonPage = lazy(() => import('./pages/LessonPage'));
const ReviewPage = lazy(() => import('./pages/ReviewPage'));
const LearningPage = lazy(() => import('./pages/LearningPage'));
const EditorPage = lazy(() => import('./pages/EditorPage'));
const TrackPage = lazy(() => import('./pages/TrackPage'));
const ExamPage = lazy(() => import('@/pages/ExamPage'));
const BookmarksPage = lazy(() => import('@/pages/BookmarksPage'));
const NotesPage = lazy(() => import('./pages/NotesPage'));
const AdminPage = lazy(() => import('./pages/AdminPage'));

function RequireAdmin({ children }: { children: ReactNode }) {
  const { user, mode } = useAuth();
  if (mode === 'offline') return <Navigate to="/" replace />;
  return user?.role === 'admin' ? <>{children}</> : <Navigate to="/" replace />;
}

function RequireEditor({ children }: { children: ReactNode }) {
  const { user, mode } = useAuth();
  if (mode === 'offline') return <>{children}</>;
  return user?.role === 'admin' ? <>{children}</> : <Navigate to="/" replace />;
}

function RouteFallback() {
  return (
    <div className="relative flex min-h-dvh items-center justify-center overflow-hidden bg-background p-6">
      <div aria-hidden="true" className="absolute h-72 w-72 rounded-full bg-primary/10 blur-[100px]" />
      <div className="relative flex items-center gap-3 rounded-2xl border border-border/70 bg-card/80 px-5 py-4 text-sm text-muted-foreground shadow-xl backdrop-blur-xl" role="status">
        <span className="grid h-9 w-9 place-items-center rounded-xl bg-primary/10 text-primary"><Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" /></span>
        Загружаем раздел…
      </div>
    </div>
  );
}

function ScrollToTop() {
  const { pathname, search } = useLocation();
  useEffect(() => {
    window.scrollTo(0, 0);
  }, [pathname, search]);
  return null;
}

function AppContent() {
  const { theme } = useTheme();
  // Редактор курсов обновляет каталог на лету — перерисовываем маршруты,
  // чтобы новый/изменённый курс сразу появился в Home/CoursePage/поиске.
  useSyncExternalStore(subscribeCatalog, getCatalogVersion);
  return (
    <>
      <ScrollToTop />
      <Suspense fallback={<RouteFallback />}>
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/course/:slug" element={<CoursePage />} />
          <Route path="/course/:slug/lesson/:lessonId" element={<LessonPage />} />
          <Route path="*" element={<NotFoundPage />} />
          <Route path="/review" element={<ReviewPage />} />
          <Route path="/learning" element={<LearningPage />} />
          <Route path="/editor" element={<RequireEditor><EditorPage /></RequireEditor>} />
          <Route path="/admin" element={<RequireAdmin><AdminPage /></RequireAdmin>} />
          <Route path="/track/:slug" element={<TrackPage />} />
          <Route path="/course/:slug/exam" element={<ExamPage />} />
          <Route path="/bookmarks" element={<BookmarksPage />} />
          <Route path="/notes" element={<NotesPage />} />
        </Routes>
      </Suspense>
      <Toaster theme={theme} position="top-center" richColors closeButton />
    </>
  );
}

export default function App() {
  return (
    <ThemeProvider>
      <AuthProvider>
        <AuthGate>
          <ProgressProvider>
            <SearchProvider>
              <AppContent />
            </SearchProvider>
          </ProgressProvider>
        </AuthGate>
      </AuthProvider>
    </ThemeProvider>
  );
}
