import { create } from 'zustand'
import { type User } from '@supabase/supabase-js'
import { queryClient } from '../../../shared/lib/queryClient'

interface AuthState {
  user: User | null
  isLoading: boolean
  setSession: (user: User | null) => void
  setLoading: (isLoading: boolean) => void
  logout: () => Promise<void>
}

export const useAuthStore = create<AuthState>((set) => ({
  user: null,
  isLoading: true,
  setSession: (user) => set({ user, isLoading: false }),
  setLoading: (isLoading) => set({ isLoading }),
  logout: async () => {
    const { supabase } = await import('../../../shared/lib/supabase')
    try {
      await supabase.auth.signOut()
    } finally {
      queryClient.clear()
      set({ user: null, isLoading: false })
    }
  },
}))
