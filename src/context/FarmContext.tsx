import React, { createContext, useContext, useEffect, useState } from 'react'
import { Farm } from '../types/database'
import { getFarm } from '../db/farmsRepo'
import { useAuth } from './AuthContext'

interface FarmContextType {
  farm: Farm | null
  isLoading: boolean
  refreshFarm: () => Promise<void>
}

const FarmContext = createContext<FarmContextType | null>(null)

export function FarmProvider({ children }: { children: React.ReactNode }) {
  const { user } = useAuth()
  const [farm, setFarm] = useState<Farm | null>(null)
  const [isLoading, setIsLoading] = useState(true)

  useEffect(() => {
    if (user) {
      loadFarm()
    } else {
      setFarm(null)
      setIsLoading(false)
    }
  }, [user])

  async function loadFarm() {
    if (!user) return
    setIsLoading(true)
    try {
      const f = await getFarm(user.id)
      setFarm(f)
    } catch (e) {
      console.error('Load farm error:', e)
    } finally {
      setIsLoading(false)
    }
  }

  async function refreshFarm() {
    await loadFarm()
  }

  return (
    <FarmContext.Provider value={{ farm, isLoading, refreshFarm }}>
      {children}
    </FarmContext.Provider>
  )
}

export function useFarm(): FarmContextType {
  const ctx = useContext(FarmContext)
  if (!ctx) throw new Error('useFarm must be used within FarmProvider')
  return ctx
}
