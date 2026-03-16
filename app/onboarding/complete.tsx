import { SafeAreaView } from 'react-native-safe-area-context'
import React from 'react'
import { StyleSheet, Text, TouchableOpacity, View } from 'react-native'
import { router } from 'expo-router'
import { Ionicons } from '@expo/vector-icons'
import { Colors } from '../../src/constants'
import { useAuth } from '../../src/context/AuthContext'
import { useFarm } from '../../src/context/FarmContext'

export default function CompleteScreen() {
  const { user } = useAuth()
  const { farm } = useFarm()

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.content}>
        <View style={styles.checkCircle}>
          <Ionicons name="checkmark" size={48} color="#FFFFFF" />
        </View>
        <Text style={styles.title}>You're all set!</Text>
        <Text style={styles.subtitle}>
          Welcome, {user?.display_name}.{'\n'}
          {farm?.name} is ready to go.
        </Text>
        <View style={styles.tips}>
          <TipRow icon="add-circle-outline" text="Add birds to your flock" />
          <TipRow icon="heart-outline" text="Create breeding pairings" />
          <TipRow icon="egg-outline" text="Record hatch batches" />
        </View>
        <TouchableOpacity
          style={styles.button}
          onPress={() => router.replace('/(tabs)/flock')}
        >
          <Text style={styles.buttonText}>Go to My Flock</Text>
          <Ionicons name="arrow-forward" size={18} color="#FFF" />
        </TouchableOpacity>
      </View>
    </SafeAreaView>
  )
}

function TipRow({ icon, text }: { icon: keyof typeof Ionicons.glyphMap; text: string }) {
  return (
    <View style={styles.tipRow}>
      <Ionicons name={icon} size={20} color={Colors.accent} />
      <Text style={styles.tipText}>{text}</Text>
    </View>
  )
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.background },
  content: { flex: 1, padding: 32, alignItems: 'center', justifyContent: 'center', gap: 16 },
  checkCircle: {
    width: 96,
    height: 96,
    borderRadius: 48,
    backgroundColor: Colors.success,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 8},
  title: { fontSize: 32, fontWeight: '800', color: Colors.text },
  subtitle: { fontSize: 16, color: Colors.subText, textAlign: 'center', lineHeight: 24 },
  tips: { gap: 12, width: '100%', marginVertical: 16 },
  tipRow: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  tipText: { fontSize: 15, color: Colors.text },
  button: {
    backgroundColor: Colors.accent,
    paddingVertical: 16,
    paddingHorizontal: 32,
    borderRadius: 12,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginTop: 8},
  buttonText: { color: '#FFF', fontSize: 17, fontWeight: '700' }})
