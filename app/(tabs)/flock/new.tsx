import { SafeAreaView } from 'react-native-safe-area-context'
import React, { useState } from 'react'
import {
  Alert,
  Image,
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
import * as ImagePicker from 'expo-image-picker'
import { Colors, KNOWN_BLOODLINES, STAGE_LABELS, STATUS_LABELS } from '../../../src/constants'
import { BirdStage, BirdStatus } from '../../../src/types/database'
import { createBird } from '../../../src/db/birdsRepo'
import { setBirdBloodlines } from '../../../src/db/bloodlinesRepo'
import { useAuth } from '../../../src/context/AuthContext'
import { useFarm } from '../../../src/context/FarmContext'
import { todayISO } from '../../../src/utils/date'
import { getBpFromLabel } from '../../../src/utils/bloodlineFormatter'
import DatePickerField from '../../../components/DatePickerField'
import BloodlineNameInput from '../../../components/BloodlineNameInput'

const FRACTION_OPTIONS = ['Pureline', '3/4', '5/8', '1/2', '3/8', '1/4', '1/8', '1/16']

interface BloodlineEntry {
  name: string
  fraction: string
}

export default function NewBirdScreen() {
  const { user } = useAuth()
  const { farm } = useFarm()

  const [bandNumber, setBandNumber] = useState('')
  const [name, setName] = useState('')
  const [sex, setSex] = useState<'cock' | 'hen'>('cock')
  const [stage, setStage] = useState<BirdStage>('stag')
  const [status, setStatus] = useState<BirdStatus>('active')
  const [birthDate, setBirthDate] = useState(todayISO())
  const [legColor, setLegColor] = useState('')
  const [notes, setNotes] = useState('')
  const [photoUri, setPhotoUri] = useState<string | null>(null)
  const [bloodlines, setBloodlines] = useState<BloodlineEntry[]>([
    { name: '', fraction: '1/2' },
  ])
  const [isLoading, setIsLoading] = useState(false)
  const [errors, setErrors] = useState<Record<string, string>>({})

  // Origin details (all optional)
  const [showOrigin, setShowOrigin] = useState(false)
  const [breederName, setBreederName] = useState('')
  const [breederContact, setBreederContact] = useState('')
  const [sourceFarm, setSourceFarm] = useState('')
  const [acquisitionDate, setAcquisitionDate] = useState('')
  const [acquisitionMethod, setAcquisitionMethod] = useState('')
  const [purchasePrice, setPurchasePrice] = useState('')
  const [originNotes, setOriginNotes] = useState('')

  function validate() {
    const errs: Record<string, string> = {}
    if (!bandNumber.trim()) errs.bandNumber = 'Band number is required'
    const validBls = bloodlines.filter((b) => b.name.trim())
    const total = validBls.reduce((s, b) => s + (getBpFromLabel(b.fraction) ?? 0), 0)
    if (validBls.length > 0 && total !== 10000) {
      errs.bloodlines = `Bloodlines must total 100% (currently ${(total / 100).toFixed(1)}%)`
    }
    setErrors(errs)
    return Object.keys(errs).length === 0
  }

  async function pickPhoto() {
    const perm = await ImagePicker.requestMediaLibraryPermissionsAsync()
    if (!perm.granted) {
      Alert.alert('Permission needed', 'Please allow photo access to add bird photos.')
      return
    }
    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ['images'],
      quality: 0.7,
      allowsEditing: true,
      aspect: [1, 1]})
    if (!result.canceled && result.assets[0]) {
      setPhotoUri(result.assets[0].uri)
    }
  }

  async function handleSave() {
    if (!validate() || !user || !farm) return
    setIsLoading(true)
    try {
      const bird = await createBird({
        user_id: user.id,
        farm_id: farm.id,
        band_number: bandNumber.trim(),
        name: name.trim() || null,
        sex,
        stage,
        status,
        origin_type: 'acquired',
        birth_date: birthDate || null,
        leg_color: legColor.trim() || null,
        photo_local_uri: photoUri,
        notes: notes.trim() || null,
        breeder_name: breederName.trim() || null,
        breeder_contact: breederContact.trim() || null,
        source_farm: sourceFarm.trim() || null,
        acquisition_date: acquisitionDate || null,
        acquisition_method: acquisitionMethod || null,
        purchase_price: purchasePrice.trim() || null,
        origin_notes: originNotes.trim() || null,
        sire_id: null,
        dam_id: null,
        hatch_batch_id: null})

      const validBls = bloodlines.filter((b) => b.name.trim() && getBpFromLabel(b.fraction))
      if (validBls.length > 0) {
        await setBirdBloodlines(
          bird.id,
          validBls.map((b) => ({
            bloodline_name: b.name.trim(),
            percentage_bp: getBpFromLabel(b.fraction) ?? 0}))
        )
      }

      router.back()
    } catch (e: any) {
      Alert.alert('Error', e?.message ?? 'Could not save bird.')
    } finally {
      setIsLoading(false)
    }
  }

  function addBloodlineRow() {
    setBloodlines((prev) => [...prev, { name: '', fraction: '1/2' }])
  }

  function removeBloodlineRow(i: number) {
    setBloodlines((prev) => prev.filter((_, idx) => idx !== i))
  }

  function updateBloodline(i: number, field: 'name' | 'fraction', value: string) {
    setBloodlines((prev) => prev.map((b, idx) => idx === i ? { ...b, [field]: value } : b))
  }

  const stages: BirdStage[] = sex === 'cock'
    ? ['chick', 'stag', 'broodstag', 'broodcock', 'battlecock']
    : ['chick', 'pullet', 'broodpullet', 'broodhen']

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.navBar}>
        <TouchableOpacity onPress={() => router.back()}>
          <Ionicons name="arrow-back" size={24} color={Colors.text} />
        </TouchableOpacity>
        <Text style={styles.navTitle}>Add Bird</Text>
        <TouchableOpacity onPress={handleSave} disabled={isLoading}>
          <Text style={[styles.saveText, isLoading && { opacity: 0.5 }]}>
            {isLoading ? 'Saving...' : 'Save'}
          </Text>
        </TouchableOpacity>
      </View>

      <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : 'height'} style={{ flex: 1 }}>
        <ScrollView contentContainerStyle={styles.scroll} keyboardShouldPersistTaps="handled">

          {/* Photo */}
          <TouchableOpacity style={styles.photoPicker} onPress={pickPhoto}>
            {photoUri ? (
              <Image source={{ uri: photoUri }} style={styles.photoPreview} />
            ) : (
              <View style={styles.photoPlaceholder}>
                <Ionicons name="camera" size={28} color={Colors.subText} />
                <Text style={styles.photoPlaceholderText}>Add Photo</Text>
              </View>
            )}
          </TouchableOpacity>

          <Section title="Basic Info">
            <Field label="Band Number *" error={errors.bandNumber}>
              <TextInput
                style={[styles.input, errors.bandNumber && styles.inputError]}
                placeholder="e.g. A-001"
                placeholderTextColor={Colors.subText}
                value={bandNumber}
                onChangeText={setBandNumber}
                autoCapitalize="characters"
              />
            </Field>
            <Field label="Name (optional)">
              <TextInput
                style={styles.input}
                placeholder="e.g. Thunder"
                placeholderTextColor={Colors.subText}
                value={name}
                onChangeText={setName}
                autoCapitalize="words"
              />
            </Field>
            <Field label="Sex">
              <View style={styles.segmentRow}>
                {(['cock', 'hen'] as const).map((s) => (
                  <TouchableOpacity
                    key={s}
                    style={[styles.segment, sex === s && styles.segmentActive]}
                    onPress={() => {
                      setSex(s)
                      setStage(s === 'cock' ? 'stag' : 'pullet')
                    }}
                  >
                    <Ionicons
                      name={s === 'cock' ? 'male' : 'female'}
                      size={14}
                      color={sex === s ? '#FFF' : Colors.subText}
                    />
                    <Text style={[styles.segmentText, sex === s && styles.segmentTextActive]}>
                      {s === 'cock' ? 'Cock' : 'Hen'}
                    </Text>
                  </TouchableOpacity>
                ))}
              </View>
            </Field>
            <Field label="Stage">
              <ScrollView horizontal showsHorizontalScrollIndicator={false}>
                <View style={styles.chipRow}>
                  {stages.map((st) => (
                    <TouchableOpacity
                      key={st}
                      style={[styles.chip, stage === st && styles.chipActive]}
                      onPress={() => setStage(st)}
                    >
                      <Text style={[styles.chipText, stage === st && styles.chipTextActive]}>
                        {STAGE_LABELS[st]}
                      </Text>
                    </TouchableOpacity>
                  ))}
                </View>
              </ScrollView>
            </Field>
            <Field label="Status">
              <ScrollView horizontal showsHorizontalScrollIndicator={false}>
                <View style={styles.chipRow}>
                  {(Object.keys(STATUS_LABELS) as BirdStatus[]).map((st) => (
                    <TouchableOpacity
                      key={st}
                      style={[styles.chip, status === st && styles.chipActive]}
                      onPress={() => setStatus(st)}
                    >
                      <Text style={[styles.chipText, status === st && styles.chipTextActive]}>
                        {STATUS_LABELS[st]}
                      </Text>
                    </TouchableOpacity>
                  ))}
                </View>
              </ScrollView>
            </Field>
            <DatePickerField
              label="Birth Date"
              value={birthDate}
              onChange={setBirthDate}
              optional
              disableFuture
            />
            <Field label="Leg Color">
              <TextInput
                style={styles.input}
                placeholder="e.g. Yellow, Green"
                placeholderTextColor={Colors.subText}
                value={legColor}
                onChangeText={setLegColor}
                autoCapitalize="words"
              />
            </Field>
          </Section>

          <Section title="Bloodlines" subtitle="Should total 100%">
            {bloodlines.map((bl, i) => (
              <View key={i} style={styles.bloodlineRow}>
                <View style={[styles.bloodlineNameWrap, { zIndex: 1000 - i }]}>
                  <BloodlineNameInput
                    value={bl.name}
                    onChange={(v) => updateBloodline(i, 'name', v)}
                  />
                </View>
                <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.fractionScroll}>
                  <View style={styles.chipRow}>
                    {FRACTION_OPTIONS.map((f) => (
                      <TouchableOpacity
                        key={f}
                        style={[styles.chip, styles.chipSmall, bl.fraction === f && styles.chipActive]}
                        onPress={() => updateBloodline(i, 'fraction', f)}
                      >
                        <Text style={[styles.chipText, styles.chipTextSmall, bl.fraction === f && styles.chipTextActive]}>
                          {f}
                        </Text>
                      </TouchableOpacity>
                    ))}
                  </View>
                </ScrollView>
                <TouchableOpacity onPress={() => removeBloodlineRow(i)} style={styles.removeBtn}>
                  <Ionicons name="trash-outline" size={16} color={Colors.danger} />
                </TouchableOpacity>
              </View>
            ))}
            {errors.bloodlines && <Text style={styles.errorText}>{errors.bloodlines}</Text>}
            <TouchableOpacity style={styles.addRowBtn} onPress={addBloodlineRow}>
              <Ionicons name="add" size={16} color={Colors.accent} />
              <Text style={styles.addRowText}>Add Bloodline</Text>
            </TouchableOpacity>
          </Section>

          {/* Origin Details — collapsible */}
          <View style={originStyles.container}>
            <TouchableOpacity
              style={originStyles.header}
              onPress={() => setShowOrigin((v) => !v)}
              activeOpacity={0.7}
            >
              <View>
                <Text style={originStyles.title}>Origin Details</Text>
                <Text style={originStyles.subtitle}>Optional — provenance & acquisition info</Text>
              </View>
              <Ionicons
                name={showOrigin ? 'chevron-up' : 'chevron-down'}
                size={18}
                color={Colors.subText}
              />
            </TouchableOpacity>

            {showOrigin && (
              <View style={originStyles.body}>
                <Field label="Breeder Name">
                  <TextInput
                    style={styles.input}
                    placeholder="e.g. John Doe"
                    placeholderTextColor={Colors.subText}
                    value={breederName}
                    onChangeText={setBreederName}
                    autoCapitalize="words"
                  />
                </Field>
                <Field label="Breeder Contact">
                  <TextInput
                    style={styles.input}
                    placeholder="Phone, email, or social"
                    placeholderTextColor={Colors.subText}
                    value={breederContact}
                    onChangeText={setBreederContact}
                    autoCapitalize="none"
                    keyboardType="email-address"
                  />
                </Field>
                <Field label="Source Farm">
                  <TextInput
                    style={styles.input}
                    placeholder="e.g. Doe Farms"
                    placeholderTextColor={Colors.subText}
                    value={sourceFarm}
                    onChangeText={setSourceFarm}
                    autoCapitalize="words"
                  />
                </Field>
                <DatePickerField
                  label="Acquisition Date"
                  value={acquisitionDate}
                  onChange={setAcquisitionDate}
                  optional
                  disableFuture
                />
                <Field label="Acquisition Method">
                  <ScrollView horizontal showsHorizontalScrollIndicator={false}>
                    <View style={styles.chipRow}>
                      {(['Purchased', 'Gifted', 'Traded', 'Born Elsewhere', 'Other'] as const).map((m) => (
                        <TouchableOpacity
                          key={m}
                          style={[styles.chip, acquisitionMethod === m && styles.chipActive]}
                          onPress={() => setAcquisitionMethod(acquisitionMethod === m ? '' : m)}
                        >
                          <Text style={[styles.chipText, acquisitionMethod === m && styles.chipTextActive]}>{m}</Text>
                        </TouchableOpacity>
                      ))}
                    </View>
                  </ScrollView>
                </Field>
                <Field label="Purchase Price">
                  <TextInput
                    style={styles.input}
                    placeholder="e.g. $1,500"
                    placeholderTextColor={Colors.subText}
                    value={purchasePrice}
                    onChangeText={setPurchasePrice}
                    keyboardType="default"
                  />
                </Field>
                <Field label="Origin Notes">
                  <TextInput
                    style={[styles.input, styles.textArea]}
                    placeholder="Transportation, condition on arrival, etc."
                    placeholderTextColor={Colors.subText}
                    value={originNotes}
                    onChangeText={setOriginNotes}
                    multiline
                    numberOfLines={3}
                    textAlignVertical="top"
                  />
                </Field>
              </View>
            )}
          </View>

          <Section title="Notes">
            <TextInput
              style={[styles.input, styles.textArea]}
              placeholder="Any additional notes..."
              placeholderTextColor={Colors.subText}
              value={notes}
              onChangeText={setNotes}
              multiline
              numberOfLines={3}
              textAlignVertical="top"
            />
          </Section>

          <View style={{ height: 40 }} />
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  )
}

function Section({ title, subtitle, children }: { title: string; subtitle?: string; children: React.ReactNode }) {
  return (
    <View style={sectionStyles.container}>
      <View style={sectionStyles.header}>
        <Text style={sectionStyles.title}>{title}</Text>
        {subtitle && <Text style={sectionStyles.subtitle}>{subtitle}</Text>}
      </View>
      <View style={sectionStyles.body}>{children}</View>
    </View>
  )
}

function Field({ label, error, children }: { label: string; error?: string; children: React.ReactNode }) {
  return (
    <View style={fieldStyles.container}>
      <Text style={fieldStyles.label}>{label}</Text>
      {children}
      {error && <Text style={fieldStyles.error}>{error}</Text>}
    </View>
  )
}

const sectionStyles = StyleSheet.create({
  container: { marginBottom: 8 },
  header: { flexDirection: 'row', alignItems: 'baseline', justifyContent: 'space-between', marginBottom: 12 },
  title: { fontSize: 16, fontWeight: '700', color: Colors.text },
  subtitle: { fontSize: 12, color: Colors.subText },
  body: { gap: 12 }})

const fieldStyles = StyleSheet.create({
  container: { gap: 6 },
  label: { fontSize: 13, fontWeight: '600', color: Colors.text },
  error: { fontSize: 12, color: Colors.danger }})

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.background },
  navBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: Colors.border,
    backgroundColor: Colors.surface},
  navTitle: { fontSize: 17, fontWeight: '700', color: Colors.text },
  saveText: { fontSize: 16, fontWeight: '700', color: Colors.accent },
  scroll: { padding: 16, gap: 20 },
  photoPicker: { alignSelf: 'center', marginBottom: 8 },
  photoPreview: { width: 96, height: 96, borderRadius: 48 },
  photoPlaceholder: {
    width: 96,
    height: 96,
    borderRadius: 48,
    backgroundColor: Colors.surface,
    borderWidth: 2,
    borderColor: Colors.border,
    borderStyle: 'dashed',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 4},
  photoPlaceholderText: { fontSize: 11, color: Colors.subText },
  input: {
    backgroundColor: Colors.surface,
    borderWidth: 1,
    borderColor: Colors.border,
    borderRadius: 8,
    paddingHorizontal: 12,
    paddingVertical: 10,
    fontSize: 15,
    color: Colors.text},
  inputError: { borderColor: Colors.danger },
  textArea: { minHeight: 80 },
  segmentRow: {
    flexDirection: 'row',
    gap: 8},
  segment: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    paddingVertical: 10,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: Colors.border,
    backgroundColor: Colors.surface},
  segmentActive: { backgroundColor: Colors.accent, borderColor: Colors.accent },
  segmentText: { fontSize: 14, fontWeight: '600', color: Colors.subText },
  segmentTextActive: { color: '#FFF' },
  chipRow: { flexDirection: 'row', gap: 6, paddingRight: 8 },
  chip: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 16,
    backgroundColor: Colors.surface,
    borderWidth: 1,
    borderColor: Colors.border},
  chipSmall: { paddingHorizontal: 8, paddingVertical: 4 },
  chipActive: { backgroundColor: Colors.accent, borderColor: Colors.accent },
  chipText: { fontSize: 13, color: Colors.subText, fontWeight: '500' },
  chipTextSmall: { fontSize: 11 },
  chipTextActive: { color: '#FFF' },
  bloodlineRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: Colors.surface,
    padding: 8,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: Colors.border},
  bloodlineNameWrap: { width: 120 },
  bloodlineNameInput: {
    fontSize: 14,
    color: Colors.text,
    borderBottomWidth: 1,
    borderBottomColor: Colors.border,
    paddingVertical: 2},
  fractionScroll: { flex: 1 },
  removeBtn: { padding: 4 },
  errorText: { fontSize: 12, color: Colors.danger },
  addRowBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingVertical: 10},
  addRowText: { fontSize: 14, color: Colors.accent, fontWeight: '600' }})

const originStyles = StyleSheet.create({
  container: {
    backgroundColor: Colors.surface,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: Colors.border,
    overflow: 'hidden',
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: 14,
  },
  title: { fontSize: 15, fontWeight: '700', color: Colors.text },
  subtitle: { fontSize: 12, color: Colors.subText, marginTop: 1 },
  body: {
    borderTopWidth: 1,
    borderTopColor: Colors.border,
    padding: 14,
    gap: 12,
  },
})
