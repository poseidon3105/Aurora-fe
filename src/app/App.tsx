import { useState } from 'react'
import { BrowserRouter, Navigate, Route, Routes, useNavigate, useParams } from 'react-router-dom'
import { tokenStore } from '../lib/axios'
import { ProjectflowWorkspace } from '../features/workspace/ProjectflowWorkspace'
import { AcceptInviteForm, ForgotPasswordForm, OtpVerificationForm, ResetPasswordForm, SignInForm, SignUpForm } from '../features/auth'
import type { Language, ScreenType } from '../shared/types'
import { AuroraLogo } from '../shared/components/common/AuroraLogo'

const paths: Record<ScreenType, string> = {
  dashboard: '/dashboard', 'project-picker': '/projects', kanban: '/kanban', checklists: '/checklists', 'issue-detail': '/issues/:id', 'project-members': '/members', notifications: '/notifications', profile: '/profile',
  'sign-in': '/auth/login', 'sign-up': '/auth/register', 'forgot-password': '/auth/forgot-password', 'otp-verification': '/auth/verify-otp', 'reset-password': '/auth/reset-password', 'accept-invite': '/invitations/accept',
}

function PublicOnly({ children }: { children: React.ReactNode }) {
  return tokenStore.hasSession() ? <Navigate to="/workspace" replace /> : <>{children}</>
}

function Protected({ children }: { children: React.ReactNode }) {
  return tokenStore.hasSession() ? <>{children}</> : <Navigate to="/auth/login" replace />
}

function LegacyInvitationRedirect() {
  const { token } = useParams()
  return <Navigate to={`/invitations/accept?token=${encodeURIComponent(token || '')}`} replace />
}

function AuthFrame({ children, language, onToggleLanguage }: { children: React.ReactNode; language: Language; onToggleLanguage: () => void }) {
  const isVi = language === 'vi'
  return <main className="relative min-h-screen overflow-hidden bg-white">
    <button type="button" onClick={onToggleLanguage} className="absolute right-5 top-5 z-30 rounded-full border border-[#c3c6d6] bg-white px-3 py-1.5 text-xs font-bold text-[#26354d] shadow-sm transition hover:border-[#0052cc] hover:text-[#0052cc]" aria-label={isVi ? 'Switch to English' : 'Chuyển sang tiếng Việt'}>
      {isVi ? 'VN' : 'EN'}
    </button>
    <section className="grid min-h-screen w-full grid-cols-1 lg:grid-cols-[minmax(420px,0.9fr)_minmax(560px,1.1fr)]">
      <aside className="relative hidden min-h-screen overflow-hidden bg-[#0b2f6b] lg:block">
        <img src="/images/aurora-auth-hero-v1.png" alt="Aurora workspace illustration" className="absolute inset-0 h-full w-full object-cover" />
        <div className="absolute inset-0 bg-gradient-to-t from-[#061c45]/95 via-[#0b3474]/35 to-[#e8f0ff]/10" />
        <div className="absolute left-10 top-9"><AuroraLogo tone="hero" className="text-base" markClassName="h-9 w-9 rounded-xl" /></div>
        <div className="absolute inset-x-10 bottom-16 text-center text-white">
          <h2 className="text-3xl font-black leading-tight">{isVi ? 'Làm việc rõ ràng hơn.' : 'Work with clarity.'}</h2>
          <p className="mx-auto mt-3 max-w-sm text-sm leading-relaxed text-blue-100">{isVi ? 'Theo dõi dự án và phối hợp cùng đội ngũ trong một không gian chung.' : 'Keep projects and teamwork in one shared space.'}</p>
        </div>
      </aside>
      <div className="flex min-h-screen items-center justify-center bg-white px-6 py-12 sm:px-12 lg:px-16">{children}</div>
    </section>
  </main>
}function AppRoutes() {
  const navigate = useNavigate()
  const [pendingEmail, setPendingEmail] = useState('')
  const [otpFlow, setOtpFlow] = useState<'register' | 'forgot_password'>('register')
  const [authLanguage, setAuthLanguage] = useState<Language>(() => window.localStorage.getItem('aurora.auth-language') === 'en' ? 'en' : 'vi')
  const go = (screen: ScreenType) => navigate(paths[screen])
  const continueAfterAuthentication = () => {
    const invitationToken = window.sessionStorage.getItem('aurora.invitation-token')
    navigate(invitationToken ? `/invitations/accept?token=${encodeURIComponent(invitationToken)}` : '/workspace')
  }
  const toggleAuthLanguage = () => setAuthLanguage((current) => {
    const next: Language = current === 'vi' ? 'en' : 'vi'
    window.localStorage.setItem('aurora.auth-language', next)
    return next
  })
  const authFrame = (children: React.ReactNode) => <AuthFrame language={authLanguage} onToggleLanguage={toggleAuthLanguage}>{children}</AuthFrame>
  const workspace = <Protected><ProjectflowWorkspace /></Protected>

  return <Routes>
    <Route path="/workspace" element={workspace} />
    <Route path="/dashboard" element={workspace} /><Route path="/projects" element={workspace} /><Route path="/kanban" element={workspace} /><Route path="/checklists" element={workspace} /><Route path="/issues/:id" element={workspace} /><Route path="/members" element={workspace} /><Route path="/notifications" element={workspace} /><Route path="/profile" element={workspace} />
    <Route path="/auth/login" element={<PublicOnly>{authFrame(<SignInForm language={authLanguage} onNavigate={go} onLoginSuccess={continueAfterAuthentication} />)}</PublicOnly>} />
    <Route path="/auth/register" element={<PublicOnly>{authFrame(<SignUpForm language={authLanguage} onNavigate={go} onSignUpSuccess={(_, email) => { setPendingEmail(email); setOtpFlow('register'); go('otp-verification') }} />)}</PublicOnly>} />
    <Route path="/auth/forgot-password" element={<PublicOnly>{authFrame(<ForgotPasswordForm language={authLanguage} onNavigate={go} onSendCode={(email) => { setPendingEmail(email); setOtpFlow('forgot_password'); go('otp-verification') }} />)}</PublicOnly>} />
    <Route path="/auth/verify-otp" element={authFrame(<OtpVerificationForm language={authLanguage} email={pendingEmail} flowType={otpFlow} onNavigate={go} onVerifySuccess={() => otpFlow === 'register' ? continueAfterAuthentication() : go('reset-password')} />)} />
    <Route path="/auth/reset-password" element={<PublicOnly>{authFrame(<ResetPasswordForm language={authLanguage} email={pendingEmail} onNavigate={go} onResetSuccess={() => go('sign-in')} />)}</PublicOnly>} />
    <Route path="/invite/:token" element={<LegacyInvitationRedirect />} />
    <Route path="/invitations/accept" element={authFrame(<AcceptInviteForm language={authLanguage} onNavigate={go} onAcceptSuccess={() => { window.sessionStorage.removeItem('aurora.invitation-token'); navigate('/workspace') }} onDeclineSuccess={() => { window.sessionStorage.removeItem('aurora.invitation-token'); navigate('/workspace') }} />)} />
    <Route path="/" element={<Navigate to="/workspace" replace />} /><Route path="*" element={<Navigate to="/workspace" replace />} />
  </Routes>
}

export default function App() {
  return <BrowserRouter><AppRoutes /></BrowserRouter>
}