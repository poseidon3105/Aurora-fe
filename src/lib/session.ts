import type { TokenPair } from '@/types/models'

const TOKEN_KEY = 'aurora.tokens'

export const session = {
  get(): TokenPair | null {
    const value = localStorage.getItem(TOKEN_KEY)
    if (!value) return null

    try {
      return JSON.parse(value) as TokenPair
    } catch {
      localStorage.removeItem(TOKEN_KEY)
      return null
    }
  },
  set(tokens: TokenPair) {
    localStorage.setItem(TOKEN_KEY, JSON.stringify(tokens))
  },
  clear() {
    localStorage.removeItem(TOKEN_KEY)
  },
}
