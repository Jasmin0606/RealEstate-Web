import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import type { UserDto } from '@/types'

interface AuthState {
  user: UserDto | null
  token: string | null
  isAuthenticated: boolean
  setAuth: (user: UserDto, token: string) => void
  logout: () => void
  isSeller: () => boolean
  isBuyer: () => boolean
}

export const useAuthStore = create<AuthState>()(
  persist(
    (set, get) => ({
      user:            null,
      token:           null,
      isAuthenticated: false,

      setAuth: (user, token) =>
        set({ user, token, isAuthenticated: true }),

      logout: () =>
        set({ user: null, token: null, isAuthenticated: false }),

      isSeller: () => {
        const role = get().user?.role
        return role === 'Seller' || role === 'Both'
      },

      isBuyer: () => {
        const role = get().user?.role
        return role === 'Buyer' || role === 'Both'
      },
    }),
    {
      name: 'realestate-auth',
      partialize: (state) => ({ user: state.user, token: state.token, isAuthenticated: state.isAuthenticated }),
    }
  )
)
