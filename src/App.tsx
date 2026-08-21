import { GoogleOAuthProvider } from '@react-oauth/google'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { Navigate, Route, Routes } from 'react-router-dom'
import { BrowserRouter } from 'react-router-dom'
import { Toaster } from 'sonner'
import { AppShell } from '@/components/AppShell'
import { AccountSettingsPage } from '@/pages/AccountSettingsPage'
import { AuthProvider, useAuth } from '@/lib/auth'
import { AuthPage } from '@/pages/AuthPage'
import { DashboardPage } from '@/pages/DashboardPage'
import { InvitationPage } from '@/pages/InvitationPage'
import { NotificationsPage } from '@/pages/NotificationsPage'
import { ProfilePage } from '@/pages/ProfilePage'
import { ProjectPage } from '@/pages/ProjectPage'
import { LoadingBlock } from '@/components/ui'
import { env } from '@/lib/env'

const queryClient = new QueryClient({ defaultOptions: { queries: { staleTime: 30_000, retry: 1, refetchOnWindowFocus: false } } })

function ProtectedLayout() {
  const { profile, isLoading } = useAuth()
  if (isLoading) return <main className="mx-auto max-w-md p-6 pt-28"><LoadingBlock label="Đang khởi tạo Aurora…" /></main>
  if (!profile) return <Navigate to="/login" replace />
  return <AppShell />
}

function PublicOnly({ children }: { children: React.ReactNode }) {
  const { profile, isLoading } = useAuth()
  if (isLoading) return <main className="mx-auto max-w-md p-6 pt-28"><LoadingBlock label="Đang tải…" /></main>
  if (profile) return <Navigate to="/" replace />
  return <>{children}</>
}

export function App() {
  return <GoogleOAuthProvider clientId={env.googleClientId}><QueryClientProvider client={queryClient}><AuthProvider><BrowserRouter><Routes>
    <Route path="/login" element={<PublicOnly><AuthPage mode="login" /></PublicOnly>} />
    <Route path="/register" element={<PublicOnly><AuthPage mode="register" /></PublicOnly>} />
    <Route path="/verify-email" element={<PublicOnly><AuthPage mode="verify" /></PublicOnly>} />
    <Route path="/forgot-password" element={<PublicOnly><AuthPage mode="forgot" /></PublicOnly>} />
    <Route path="/invitations/accept" element={<InvitationPage />} />
    <Route element={<ProtectedLayout />}>
      <Route path="/" element={<DashboardPage />} />
      <Route path="/projects/:projectId" element={<ProjectPage />} />
      <Route path="/notifications" element={<NotificationsPage />} />
<Route path="/profile" element={<ProfilePage />} />
      <Route path="/account-settings" element={<AccountSettingsPage />} />
    </Route>
    <Route path="*" element={<Navigate to="/" replace />} />
  </Routes><Toaster richColors position="top-right" closeButton /></BrowserRouter></AuthProvider></QueryClientProvider></GoogleOAuthProvider>
}
