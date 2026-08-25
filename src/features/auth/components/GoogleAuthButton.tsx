import React, { useEffect, useState } from 'react'
import { authService } from '../services/authService'
import { Language, ScreenType } from '../../../shared/types'

declare global { interface Window { google?: any } }

const clientId = import.meta.env.VITE_GOOGLE_CLIENT_ID || '1030932013806-r8o28op04hr8i5t16qktdf5t8u1glr16.apps.googleusercontent.com'

export const GoogleAuthButton: React.FC<{ language: Language; onNavigate: (screen: ScreenType) => void }> = ({ language, onNavigate }) => {
  const [ready, setReady] = useState(false)
  const [error, setError] = useState('')
  const isVi = language === 'vi'

  useEffect(() => {
    let alive = true
    const initialize = () => {
      if (!alive || !window.google?.accounts?.id) return
      window.google.accounts.id.initialize({
        client_id: clientId,
        callback: async (response: { credential?: string }) => {
          if (!response.credential) return
          try {
            await authService.googleLogin({ idToken: response.credential })
            onNavigate('dashboard')
          } catch (err: any) {
            setError(err?.response?.data?.message || (isVi ? 'Không thể đăng nhập bằng Google.' : 'Google sign-in failed.'))
          }
        },
        cancel_on_tap_outside: true,
      })
      setReady(true)
    }

    const existing = document.querySelector<HTMLScriptElement>('script[data-aurora-google]')
    if (existing) {
      existing.addEventListener('load', initialize)
      initialize()
    } else {
      const script = document.createElement('script')
      script.src = 'https://accounts.google.com/gsi/client'
      script.async = true
      script.dataset.auroraGoogle = 'true'
      script.onload = initialize
      document.head.appendChild(script)
    }
    return () => { alive = false; existing?.removeEventListener('load', initialize) }
  }, [isVi, onNavigate])

  const signInWithGoogle = () => {
    setError('')
    if (!window.google?.accounts?.id) {
      setError(isVi ? 'Dịch vụ Google chưa sẵn sàng. Vui lòng thử lại.' : 'Google sign-in is not ready. Please try again.')
      return
    }
    window.google.accounts.id.prompt()
  }

  return <div className="space-y-2">
    <div className="relative mb-4 mt-5 flex items-center"><span className="w-full border-t border-[#e2e5ef]" /><span className="absolute left-1/2 -translate-x-1/2 bg-white px-3 text-[10px] font-medium uppercase tracking-wider text-[#737685]">{isVi ? 'hoặc' : 'or'}</span></div>
    <button type="button" onClick={signInWithGoogle} disabled={!ready} className="flex min-h-12 w-full items-center justify-center gap-3 rounded-xl border border-[#c3c6d6] bg-white px-4 py-2.5 text-sm font-semibold text-[#243654] transition hover:border-[#0052cc] hover:bg-[#f7f9ff] disabled:cursor-wait disabled:opacity-60">
      <svg viewBox="0 0 24 24" className="h-5 w-5" aria-hidden="true"><path fill="#4285F4" d="M21.35 12.27c0-.79-.07-1.55-.21-2.27H12v4.3h5.22a4.46 4.46 0 0 1-1.94 2.93v2.79h3.14c1.84-1.7 2.93-4.2 2.93-7.75Z"/><path fill="#34A853" d="M12 21.75c2.62 0 4.82-.87 6.42-2.35l-3.14-2.79c-.87.58-1.99.92-3.28.92-2.52 0-4.66-1.7-5.42-3.99H3.33v2.88A9.7 9.7 0 0 0 12 21.75Z"/><path fill="#FBBC05" d="M6.58 13.54a5.84 5.84 0 0 1 0-3.08V7.58H3.33a9.75 9.75 0 0 0 0 8.84l3.25-2.88Z"/><path fill="#EA4335" d="M12 6.47c1.42 0 2.7.49 3.7 1.45l2.77-2.77C16.81 3.6 14.62 2.25 12 2.25a9.7 9.7 0 0 0-8.67 5.33l3.25 2.88C7.34 8.17 9.48 6.47 12 6.47Z"/></svg>
      {isVi ? 'Tiếp tục với Google' : 'Continue with Google'}
    </button>
    {error && <p className="text-center text-xs text-red-700">{error}</p>}
  </div>
}