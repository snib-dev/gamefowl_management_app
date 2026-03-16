import React from 'react'
import { Redirect } from 'expo-router'
import { useAuth } from '../src/context/AuthContext'
import { useFarm } from '../src/context/FarmContext'
import AppSplashScreen from '../components/AppSplashScreen'

export default function IndexPage() {
  const { user, isLoading: authLoading } = useAuth()
  const { farm, isLoading: farmLoading } = useFarm()

  if (authLoading || farmLoading) {
    return <AppSplashScreen />
  }

  if (!user) {
    return <Redirect href="/onboarding/welcome" />
  }

  if (!farm) {
    return <Redirect href="/onboarding/setup-farm" />
  }

  return <Redirect href="/(tabs)/flock" />
}
