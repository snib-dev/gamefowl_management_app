import React, { createContext, useContext, useEffect, useState } from 'react'
import * as SecureStore from 'expo-secure-store'
import { UserProfile } from '../types/database'
import { runMigrations } from '../db/migrations'
import { createProfile, getProfile, deleteProfile } from '../db/profileRepo'

const SESSION_KEY = 'gf_session_active'

interface AuthContextType {
  user: UserProfile | null
  isLoading: boolean
  register: (displayName: string, email: string) => Promise<void>
  login: (email: string) => Promise<boolean>
  logout: () => Promise<void>
  refreshUser: () => Promise<void>
}

const AuthContext = createContext<AuthContextType | null>(null)

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<UserProfile | null>(null)
  const [isLoading, setIsLoading] = useState(true)

  useEffect(() => {
    initializeApp()
  }, [])

  async function initializeApp() {
    try {
      await runMigrations()
      const sessionActive = await SecureStore.getItemAsync(SESSION_KEY)
      if (sessionActive === 'true') {
        const profile = await getProfile()
        if (profile) setUser(profile)
      }
    } catch (e) {
      console.error('Init error:', e)
    } finally {
      setIsLoading(false)
    }
  }

  async function register(displayName: string, email: string): Promise<void> {
    // If a profile already exists with this email, restore the session
    const existing = await getProfile()
    if (existing && existing.email.toLowerCase() === email.toLowerCase()) {
      await SecureStore.setItemAsync(SESSION_KEY, 'true')
      setUser(existing)
      return
    }
    if (existing) {
      throw new Error('An account already exists on this device. Please sign in instead.')
    }
    const profile = await createProfile({
      display_name: displayName,
      email,
      subscription_tier: 'free',
    })
    await SecureStore.setItemAsync(SESSION_KEY, 'true')
    setUser(profile)
  }

  async function login(email: string): Promise<boolean> {
    const profile = await getProfile()
    if (profile && profile.email.toLowerCase() === email.toLowerCase()) {
      await SecureStore.setItemAsync(SESSION_KEY, 'true')
      setUser(profile)
      return true
    }
    return false
  }

  // Logout clears the session — profile and all farm data are preserved.
  // The user can sign back in with their email at any time.
  async function logout(): Promise<void> {
    await SecureStore.deleteItemAsync(SESSION_KEY)
    setUser(null)
  }

  async function refreshUser(): Promise<void> {
    const profile = await getProfile()
    setUser(profile)
  }

  return (
    <AuthContext.Provider value={{ user, isLoading, register, login, logout, refreshUser }}>
      {children}
    </AuthContext.Provider>
  )
}

export function useAuth(): AuthContextType {
  const ctx = useContext(AuthContext)
  if (!ctx) throw new Error('useAuth must be used within AuthProvider')
  return ctx
}
