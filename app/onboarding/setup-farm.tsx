import { SafeAreaView } from 'react-native-safe-area-context'
import React, { useState } from 'react'
import {
  Alert,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native'
import { router } from 'expo-router'
import { Ionicons } from '@expo/vector-icons'
import { Colors } from '../../src/constants'
import { useAuth } from '../../src/context/AuthContext'
import { useFarm } from '../../src/context/FarmContext'
import { createFarm } from '../../src/db/farmsRepo'

export default function SetupFarmScreen() {
  const { user } = useAuth()
  const { refreshFarm } = useFarm()
  const [farmName, setFarmName] = useState('')
  const [location, setLocation] = useState('')
  const [description, setDescription] = useState('')
  const [isLoading, setIsLoading] = useState(false)
  const [errors, setErrors] = useState<{ farmName?: string }>({})

  function validate() {
    const errs: typeof errors = {}
    if (!farmName.trim()) errs.farmName = 'Farm name is required'
    setErrors(errs)
    return Object.keys(errs).length === 0
  }

  async function handleSave() {
    if (!validate() || !user) return
    setIsLoading(true)
    try {
      await createFarm({
        user_id: user.id,
        name: farmName.trim(),
        location: location.trim() || null,
        description: description.trim() || null})
      await refreshFarm()
      router.replace('/onboarding/complete')
    } catch (e: any) {
      Alert.alert('Error', e?.message ?? 'Could not save farm. Please try again.')
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <SafeAreaView style={styles.container}>
      <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : 'height'} style={styles.kav}>
        <ScrollView contentContainerStyle={styles.scroll} keyboardShouldPersistTaps="handled">
          <View style={styles.header}>
            <View style={styles.iconCircle}>
              <Ionicons name="home" size={32} color={Colors.accent} />
            </View>
            <Text style={styles.title}>Set Up Your Farm</Text>
            <Text style={styles.subtitle}>Tell us about your gamefowl farm</Text>
          </View>

          <View style={styles.form}>
            <View style={styles.field}>
              <Text style={styles.label}>Farm Name *</Text>
              <TextInput
                style={[styles.input, errors.farmName && styles.inputError]}
                placeholder="e.g. Dela Cruz Gamefarm"
                placeholderTextColor={Colors.subText}
                value={farmName}
                onChangeText={setFarmName}
                autoCapitalize="words"
                returnKeyType="next"
              />
              {errors.farmName && <Text style={styles.errorText}>{errors.farmName}</Text>}
            </View>

            <View style={styles.field}>
              <Text style={styles.label}>Location</Text>
              <TextInput
                style={styles.input}
                placeholder="e.g. Batangas, Philippines"
                placeholderTextColor={Colors.subText}
                value={location}
                onChangeText={setLocation}
                autoCapitalize="words"
                returnKeyType="next"
              />
            </View>

            <View style={styles.field}>
              <Text style={styles.label}>Description</Text>
              <TextInput
                style={[styles.input, styles.textArea]}
                placeholder="Brief description of your farm..."
                placeholderTextColor={Colors.subText}
                value={description}
                onChangeText={setDescription}
                multiline
                numberOfLines={3}
                textAlignVertical="top"
              />
            </View>

            <TouchableOpacity
              style={[styles.primaryButton, isLoading && styles.buttonDisabled]}
              onPress={handleSave}
              disabled={isLoading}
            >
              <Text style={styles.primaryButtonText}>
                {isLoading ? 'Saving...' : 'Create Farm'}
              </Text>
            </TouchableOpacity>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  )
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.background },
  kav: { flex: 1 },
  scroll: { padding: 24, paddingTop: 40 },
  header: { alignItems: 'center', gap: 8, marginBottom: 40 },
  iconCircle: {
    width: 72,
    height: 72,
    borderRadius: 36,
    backgroundColor: Colors.accentLight,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 8},
  title: { fontSize: 28, fontWeight: '800', color: Colors.text },
  subtitle: { fontSize: 16, color: Colors.subText, textAlign: 'center' },
  form: { gap: 20 },
  field: { gap: 6 },
  label: { fontSize: 14, fontWeight: '600', color: Colors.text },
  input: {
    backgroundColor: Colors.surface,
    borderWidth: 1,
    borderColor: Colors.border,
    borderRadius: 10,
    paddingHorizontal: 14,
    paddingVertical: 12,
    fontSize: 16,
    color: Colors.text},
  textArea: { minHeight: 80 },
  inputError: { borderColor: Colors.danger },
  errorText: { fontSize: 12, color: Colors.danger },
  primaryButton: {
    backgroundColor: Colors.accent,
    paddingVertical: 16,
    borderRadius: 12,
    alignItems: 'center',
    marginTop: 8},
  buttonDisabled: { opacity: 0.6 },
  primaryButtonText: { color: '#FFF', fontSize: 17, fontWeight: '700' }})
