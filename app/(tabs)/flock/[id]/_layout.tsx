import { Stack } from 'expo-router'

export default function BirdLayout() {
  return (
    <Stack screenOptions={{ headerShown: false }}>
      <Stack.Screen name="edit" />
      <Stack.Screen name="pedigree" />
    </Stack>
  )
}
