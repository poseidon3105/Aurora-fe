import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from 'react'
import { api } from '@/lib/api'
import { session } from '@/lib/session'
import type { Profile, TokenPair } from '@/types/models'

interface AuthContextValue {
  profile: Profile | null
  isLoading: boolean
  signIn: (tokens: TokenPair) => Promise<void>
  signOut: () => Promise<void>
  refreshProfile: () => Promise<void>
}

const AuthContext = createContext<AuthContextValue | null>(null)

export function AuthProvider({ children }: { children: ReactNode }) {
  const [profile, setProfile] = useState<Profile | null>(null)
  const [isLoading, setIsLoading] = useState(true)

  const refreshProfile = useCallback(async () => {
    if (!session.get()) { setProfile(null); return }
    const current = await api.profile.get()
    setProfile(current)
  }, [])

  useEffect(() => {
    refreshProfile().catch(() => session.clear()).finally(() => setIsLoading(false))
    const reset = () => setProfile(null)
    window.addEventListener('aurora:unauthenticated', reset)
    return () => window.removeEventListener('aurora:unauthenticated', reset)
  }, [refreshProfile])

  const signIn = useCallback(async (tokens: TokenPair) => { session.set(tokens); await refreshProfile() }, [refreshProfile])
  const signOut = useCallback(async () => {
    try { await api.auth.logout() } catch { /* Clear the local session even if the server's Redis-backed logout is unavailable. */ }
    session.clear(); setProfile(null)
  }, [])
  const value = useMemo(() => ({ profile, isLoading, signIn, signOut, refreshProfile }), [profile, isLoading, signIn, signOut, refreshProfile])
  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

export function useAuth() {
  const context = useContext(AuthContext)
  if (!context) throw new Error('useAuth must be used inside AuthProvider')
  return context
}
