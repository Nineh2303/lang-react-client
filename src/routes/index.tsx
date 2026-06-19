import { createBrowserRouter, RouterProvider } from 'react-router-dom'
import { lazy, Suspense } from 'react'
import AppLayout from '@/layouts/AppLayout'
import { ProtectedRoute, GuestOnlyRoute } from './ProtectedRoute'

const HomeView = lazy(() => import('@/pages/HomeView'))
const LoginView = lazy(() => import('@/pages/LoginView'))
const RegisterView = lazy(() => import('@/pages/RegisterView'))
const VideosView = lazy(() => import('@/pages/VideosView'))
const ArticlesView = lazy(() => import('@/pages/ArticlesView'))
const ExamListView = lazy(() => import('@/pages/ExamListView'))
const ExamDetailView = lazy(() => import('@/pages/ExamDetailView'))
const ExamTakeView = lazy(() => import('@/pages/ExamTakeView'))
const ExamResultView = lazy(() => import('@/pages/ExamResultView'))

const router = createBrowserRouter([
  {
    element: <AppLayout />,
    children: [
      // ── Public routes ────────────────────────────────────────────────
      { path: '/', element: <HomeView /> },

      // ── Guest only (redirect if already logged in) ───────────────────
      {
        element: <GuestOnlyRoute />,
        children: [
          { path: '/login', element: <LoginView /> },
          { path: '/register', element: <RegisterView /> },
        ]
      },

      // ── Requires authentication ──────────────────────────────────────
      {
        element: <ProtectedRoute />,
        children: [
          { path: '/videos', element: <VideosView /> },
          { path: '/articles', element: <ArticlesView /> },
          { path: '/exams', element: <ExamListView /> },
          { path: '/exams/:id', element: <ExamDetailView /> },
          { path: '/exams/:id/take', element: <ExamTakeView /> },
          { path: '/exams/:id/result/:attemptId', element: <ExamResultView /> },
        ]
      }
    ]
  }
])

export function AppRouter() {
  return (
    <Suspense fallback={
      <div className="fixed inset-0 flex items-center justify-center bg-white dark:bg-slate-950">
        <div className="animate-spin rounded-full size-10 border-2 border-primary border-t-transparent" />
      </div>
    }>
      <RouterProvider router={router} />
    </Suspense>
  )
}
