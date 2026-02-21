'use client'

import { createContext, useContext, useEffect, useState } from 'react'
import { User } from '@/types'
import { supabase } from '@/lib/supabase'
import { Session } from '@supabase/supabase-js'

interface AuthContextType {
  user: User | null
  loading: boolean
  signOut: () => Promise<void>
  refreshUser: () => Promise<void>
}

const AuthContext = createContext<AuthContextType | undefined>(undefined)

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null)
  const [loading, setLoading] = useState(true)

  const refreshUser = async (session: Session | null = null) => {
    try {
      if (!session?.user) {
        setUser(null)
        return
      }

      const { data: profile } = await supabase
        .from('users')
        .select('*')
        .eq('id', session.user.id)
        .single()
      
      if (profile) {
        setUser(profile)
      } else {
        // Create user profile if it doesn't exist
        const { data: newProfile } = await supabase
          .from('users')
          .upsert({
            id: session.user.id,
            email: session.user.email!,
            name: session.user.user_metadata?.name || session.user.email?.split('@')[0],
          })
          .select()
          .single()
        
        setUser(newProfile)
      }
    } catch (error) {
      console.error('Error fetching user:', error)
      setUser(null)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
  // Get initial session
  const getInitialSession = async () => {
    const { data: { session } } = await supabase.auth.getSession()
    await refreshUser(session)
  }

  getInitialSession()

  // Listen for auth changes
  const { data: { subscription } } = supabase.auth.onAuthStateChange(
    async (event, session) => {
      console.log('Auth state changed:', event, session) // Debug
      if (event === 'SIGNED_IN' && session) {
        await refreshUser(session)
      } else if (event === 'SIGNED_OUT') {
        setUser(null)
      }
    }
  )

  return () => subscription.unsubscribe()
}, [])

  const handleSignOut = async () => {
    await supabase.auth.signOut()
    setUser(null)
  }

  return (
    <AuthContext.Provider value={{ user, loading, signOut: handleSignOut, refreshUser: () => refreshUser() }}>
      {children}
    </AuthContext.Provider>
  )
}

export function useAuth() {
  const context = useContext(AuthContext)
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider')
  }
  return context
}