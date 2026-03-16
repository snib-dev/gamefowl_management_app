import { SafeAreaView } from 'react-native-safe-area-context'
import React, { useCallback, useState } from 'react'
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
import { router, useFocusEffect, useLocalSearchParams } from 'expo-router'
import { Ionicons } from '@expo/vector-icons'
import * as ImagePicker from 'expo-image-picker'
import { Colors, STAGE_LABELS, STATUS_LABELS } from '../../../../src/constants'
import DatePickerField from '../../../../components/DatePickerField'
import { Bird, BirdBloodline, BirdStage, BirdStatus } from '../../../../src/types/database'
import { getBird, updateBird } from '../../../../src/db/birdsRepo'
import { getBirdBloodlines, setBirdBloodlines } from '../../../../src/db/bloodlinesRepo'
import { getBpFromLabel } from '../../../../src/utils/bloodlineFormatter'
import LoadingSpinner from '../../../../components/LoadingSpinner'

const FRACTION_OPTIONS = ['Pureline', '3/4', '5/8', '1/2', '3/8', '1/4', '1/8', '1/16']

interface BloodlineEntry {
  name: string
  fraction: string
}

function bpToFraction(bp: number): string {
  const map: Record<number, string> = {
    10000: 'Pureline', 7500: '3/4', 6250: '5/8', 5000: '1/2',
    3750: '3/8', 2500: '1/4', 1250: '1/8', 625: '1/16'}
  return map[bp] ?? '1/2'
}

export default function EditBirdScreen() {
  const { id } = useLocalSearchParams<{ id: string }>()
  const [bird, setBird] = useState<Bird | null>(null)
  const [bandNumber, setBandNumber] = useState('')
  const [name, setName] = useState('')
  const [sex, setSex] = useState<'cock' | 'hen'>('cock')
  const [stage, setStage] = useState<BirdStage>('stag')
  const [status, setStatus] = useState<BirdStatus>('active')
  const [birthDate, setBirthDate] = useState('')
  const [legColor, setLegColor] = useState('')
  const [notes, setNotes] = useState('')
  const [photoUri, setPhotoUri] = useState<string | null>(null)
  const [bloodlines, setBloodlines] = useState<BloodlineEntry[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [isSaving, setIsSaving] = useState(false)
  const [errors, setErrors] = useState<Record<string, string>>({})
  const [showOrigin, setShowOrigin] = useState(false)
  const [breederName, setBreederName] = useState('')
  const [breederContact, setBreederContact] = useState('')
  const [sourceFarm, setSourceFarm] = useState('')
  const [acquisitionDate, setAcquisitionDate] = useState('')
  const [acquisitionMethod, setAcquisitionMethod] = useState('')
  const [purchasePrice, setPurchasePrice] = useState('')
  const [originNotes, setOriginNotes] = useState('')

  useFocusEffect(
    useCallback(() => {
      if (id) load()
    }, [id])
  )

  async function load() {
    if (!id) return
    try {
      const b = await getBird(id)
      if (b) {
        setBird(b)
        setBandNumber(b.band_number)
        setName(b.name ?? '')
        setSex(b.sex)
        setStage(b.stage)
        setStatus(b.status)
        setBirthDate(b.birth_date ?? '')
        setLegColor(b.leg_color ?? '')
        setNotes(b.notes ?? '')
        setPhotoUri(b.photo_local_uri)
        const bls = await getBirdBloodlines(id)
        setBloodlines(bls.map((bl) => ({ name: bl.bloodline_name, fraction: bpToFraction(bl.percentage_bp) })))
        setBreederName(b.breeder_name ?? '')
        setBreederContact(b.breeder_contact ?? '')
        setSourceFarm(b.source_farm ?? '')
        setAcquisitionDate(b.acquisition_date ?? '')
        setAcquisitionMethod(b.acquisition_method ?? '')
        setPurchasePrice(b.purchase_price ?? '')
        setOriginNotes(b.origin_notes ?? '')
        if (b.breeder_name || b.source_farm || b.acquisition_date || b.acquisition_method) {
          setShowOrigin(true)
        }
      }
    } finally {
      setIsLoading(false)
    }
  }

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
    if (!perm.granted) return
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
    if (!validate() || !id) return
    setIsSaving(true)
    try {
      await updateBird(id, {
        band_number: bandNumber.trim(),
        name: name.trim() || null,
        sex,
        stage,
        status,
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
      })
      const validBls = bloodlines.filter((b) => b.name.trim() && getBpFromLabel(b.fraction))
      await setBirdBloodlines(id, validBls.map((b) => ({
        bloodline_name: b.name.trim(),
        percentage_bp: getBpFromLabel(b.fraction) ?? 0})))
      router.back()
    } catch (e: any) {
      Alert.alert('Error', e?.message ?? 'Could not save changes.')
    } finally {
      setIsSaving(false)
    }
  }

  const stages: BirdStage[] = sex === 'cock'
    ? ['chick', 'stag', 'broodstag', 'broodcock', 'battlecock']
    : ['chick', 'pullet', 'broodpullet', 'broodhen']

  if (isLoading) return <LoadingSpinner fullScreen />

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.navBar}>
        <TouchableOpacity onPress={() => router.back()}>
          <Ionicons name="arrow-back" size={24} color={Colors.text} />
        </TouchableOpacity>
        <Text style={styles.navTitle}>Edit Bird</Text>
        <TouchableOpacity onPress={handleSave} disabled={isSaving}>
          <Text style={[styles.saveText, isSaving && { opacity: 0.5 }]}>{isSaving ? 'Saving...' : 'Save'}</Text>
        </TouchableOpacity>
      </View>
      <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : 'height'} style={{ flex: 1 }}>
        <ScrollView contentContainerStyle={styles.scroll} keyboardShouldPersistTaps="handled">
          <TouchableOpacity style={styles.photoPicker} onPress={pickPhoto}>
            {photoUri ? (
              <Image source={{ uri: photoUri }} style={styles.photoPreview} />
            ) : (
              <View style={styles.photoPlaceholder}>
                <Ionicons name="camera" size={28} color={Colors.subText} />
                <Text style={styles.photoPlaceholderText}>Change Photo</Text>
              </View>
            )}
          </TouchableOpacity>

          <View style={styles.field}>
            <Text style={styles.label}>Band Number *</Text>
            <TextInput
              style={[styles.input, errors.bandNumber && styles.inputError]}
              value={bandNumber}
              onChangeText={setBandNumber}
              autoCapitalize="characters"
            />
            {errors.bandNumber && <Text style={styles.errorText}>{errors.bandNumber}</Text>}
          </View>

          <View style={styles.field}>
            <Text style={styles.label}>Name</Text>
            <TextInput style={styles.input} value={name} onChangeText={setName} autoCapitalize="words" />
          </View>

          <View style={styles.field}>
            <Text style={styles.label}>Sex</Text>
            <View style={styles.segmentRow}>
              {(['cock', 'hen'] as const).map((s) => (
                <TouchableOpacity
                  key={s}
                  style={[styles.segment, sex === s && styles.segmentActive]}
                  onPress={() => { setSex(s); setStage(s === 'cock' ? 'stag' : 'pullet') }}
                >
                  <Ionicons name={s === 'cock' ? 'male' : 'female'} size={14} color={sex === s ? '#FFF' : Colors.subText} />
                  <Text style={[styles.segmentText, sex === s && styles.segmentTextActive]}>{s === 'cock' ? 'Cock' : 'Hen'}</Text>
                </TouchableOpacity>
              ))}
            </View>
          </View>

          <View style={styles.field}>
            <Text style={styles.label}>Stage</Text>
            <ScrollView horizontal showsHorizontalScrollIndicator={false}>
              <View style={styles.chipRow}>
                {stages.map((st) => (
                  <TouchableOpacity key={st} style={[styles.chip, stage === st && styles.chipActive]} onPress={() => setStage(st)}>
                    <Text style={[styles.chipText, stage === st && styles.chipTextActive]}>{STAGE_LABELS[st]}</Text>
                  </TouchableOpacity>
                ))}
              </View>
            </ScrollView>
          </View>

          <View style={styles.field}>
            <Text style={styles.label}>Status</Text>
            <ScrollView horizontal showsHorizontalScrollIndicator={false}>
              <View style={styles.chipRow}>
                {(Object.keys(STATUS_LABELS) as BirdStatus[]).map((st) => (
                  <TouchableOpacity key={st} style={[styles.chip, status === st && styles.chipActive]} onPress={() => setStatus(st)}>
                    <Text style={[styles.chipText, status === st && styles.chipTextActive]}>{STATUS_LABELS[st]}</Text>
                  </TouchableOpacity>
                ))}
              </View>
            </ScrollView>
          </View>

          <View style={styles.field}>
            <Text style={styles.label}>Birth Date</Text>
            <TextInput style={styles.input} placeholder="YYYY-MM-DD" placeholderTextColor={Colors.subText} value={birthDate} onChangeText={setBirthDate} />
          </View>

          <View style={styles.field}>
            <Text style={styles.label}>Leg Color</Text>
            <TextInput style={styles.input} value={legColor} onChangeText={setLegColor} autoCapitalize="words" />
          </View>

          <View style={styles.field}>
            <Text style={styles.label}>Bloodlines</Text>
            {bloodlines.map((bl, i) => (
              <View key={i} style={styles.bloodlineRow}>
                <TextInput
                  style={[styles.input, { flex: 1 }]}
                  value={bl.name}
                  onChangeText={(v) => setBloodlines((prev) => prev.map((b, idx) => idx === i ? { ...b, name: v } : b))}
                  placeholder="Bloodline"
                  placeholderTextColor={Colors.subText}
                />
                <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ flex: 1 }}>
                  <View style={styles.chipRow}>
                    {FRACTION_OPTIONS.map((f) => (
                      <TouchableOpacity
                        key={f}
                        style={[styles.chip, styles.chipSmall, bl.fraction === f && styles.chipActive]}
                        onPress={() => setBloodlines((prev) => prev.map((b, idx) => idx === i ? { ...b, fraction: f } : b))}
                      >
                        <Text style={[styles.chipText, styles.chipTextSmall, bl.fraction === f && styles.chipTextActive]}>{f}</Text>
                      </TouchableOpacity>
                    ))}
                  </View>
                </ScrollView>
                <TouchableOpacity onPress={() => setBloodlines((prev) => prev.filter((_, idx) => idx !== i))}>
                  <Ionicons name="trash-outline" size={16} color={Colors.danger} />
                </TouchableOpacity>
              </View>
            ))}
            {errors.bloodlines && <Text style={styles.errorText}>{errors.bloodlines}</Text>}
            <TouchableOpacity style={styles.addRowBtn} onPress={() => setBloodlines((prev) => [...prev, { name: '', fraction: '1/2' }])}>
              <Ionicons name="add" size={16} color={Colors.accent} />
              <Text style={styles.addRowText}>Add Bloodline</Text>
            </TouchableOpacity>
          </View>

          <View style={styles.field}>
            <Text style={styles.label}>Notes</Text>
            <TextInput
              style={[styles.input, styles.textArea]}
              value={notes}
              onChangeText={setNotes}
              multiline
              numberOfLines={3}
              textAlignVertical="top"
            />
          </View>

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
                <View style={styles.field}>
                  <Text style={styles.label}>Breeder Name</Text>
                  <TextInput style={styles.input} value={breederName} onChangeText={setBreederName} placeholder="e.g. John Doe" placeholderTextColor={Colors.subText} autoCapitalize="words" />
                </View>
                <View style={styles.field}>
                  <Text style={styles.label}>Breeder Contact</Text>
                  <TextInput style={styles.input} value={breederContact} onChangeText={setBreederContact} placeholder="Phone, email, or social" placeholderTextColor={Colors.subText} autoCapitalize="none" />
                </View>
                <View style={styles.field}>
                  <Text style={styles.label}>Source Farm</Text>
                  <TextInput style={styles.input} value={sourceFarm} onChangeText={setSourceFarm} placeholder="e.g. Doe Farms" placeholderTextColor={Colors.subText} autoCapitalize="words" />
                </View>
                <DatePickerField
                  label="Acquisition Date"
                  value={acquisitionDate}
                  onChange={setAcquisitionDate}
                  optional
                  disableFuture
                />
                <View style={styles.field}>
                  <Text style={styles.label}>Acquisition Method</Text>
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
                </View>
                <View style={styles.field}>
                  <Text style={styles.label}>Purchase Price</Text>
                  <TextInput style={styles.input} value={purchasePrice} onChangeText={setPurchasePrice} placeholder="e.g. $1,500" placeholderTextColor={Colors.subText} />
                </View>
                <View style={styles.field}>
                  <Text style={styles.label}>Origin Notes</Text>
                  <TextInput style={[styles.input, styles.textArea]} value={originNotes} onChangeText={setOriginNotes} placeholder="Transportation, condition on arrival, etc." placeholderTextColor={Colors.subText} multiline numberOfLines={3} textAlignVertical="top" />
                </View>
              </View>
            )}
          </View>

          <View style={{ height: 40 }} />
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  )
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.background },
  navBar: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between',
    paddingHorizontal: 16, paddingVertical: 12,
    borderBottomWidth: 1, borderBottomColor: Colors.border, backgroundColor: Colors.surface},
  navTitle: { fontSize: 17, fontWeight: '700', color: Colors.text },
  saveText: { fontSize: 16, fontWeight: '700', color: Colors.accent },
  scroll: { padding: 16, gap: 16 },
  photoPicker: { alignSelf: 'center', marginBottom: 8 },
  photoPreview: { width: 80, height: 80, borderRadius: 40 },
  photoPlaceholder: {
    width: 80, height: 80, borderRadius: 40,
    backgroundColor: Colors.surface,
    borderWidth: 2, borderColor: Colors.border, borderStyle: 'dashed',
    alignItems: 'center', justifyContent: 'center', gap: 4},
  photoPlaceholderText: { fontSize: 10, color: Colors.subText },
  field: { gap: 6 },
  label: { fontSize: 13, fontWeight: '600', color: Colors.text },
  input: {
    backgroundColor: Colors.surface, borderWidth: 1, borderColor: Colors.border,
    borderRadius: 8, paddingHorizontal: 12, paddingVertical: 10, fontSize: 15, color: Colors.text},
  inputError: { borderColor: Colors.danger },
  textArea: { minHeight: 80 },
  errorText: { fontSize: 12, color: Colors.danger },
  segmentRow: { flexDirection: 'row', gap: 8 },
  segment: {
    flex: 1, flexDirection: 'row', alignItems: 'center', justifyContent: 'center',
    gap: 6, paddingVertical: 10, borderRadius: 8, borderWidth: 1,
    borderColor: Colors.border, backgroundColor: Colors.surface},
  segmentActive: { backgroundColor: Colors.accent, borderColor: Colors.accent },
  segmentText: { fontSize: 14, fontWeight: '600', color: Colors.subText },
  segmentTextActive: { color: '#FFF' },
  chipRow: { flexDirection: 'row', gap: 6, paddingRight: 8 },
  chip: {
    paddingHorizontal: 12, paddingVertical: 6, borderRadius: 16,
    backgroundColor: Colors.surface, borderWidth: 1, borderColor: Colors.border},
  chipSmall: { paddingHorizontal: 8, paddingVertical: 4 },
  chipActive: { backgroundColor: Colors.accent, borderColor: Colors.accent },
  chipText: { fontSize: 13, color: Colors.subText, fontWeight: '500' },
  chipTextSmall: { fontSize: 11 },
  chipTextActive: { color: '#FFF' },
  bloodlineRow: { flexDirection: 'row', alignItems: 'center', gap: 8, marginBottom: 8 },
  addRowBtn: { flexDirection: 'row', alignItems: 'center', gap: 6, paddingVertical: 8 },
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
