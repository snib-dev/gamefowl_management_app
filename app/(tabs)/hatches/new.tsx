import { SafeAreaView } from 'react-native-safe-area-context'
import React, { useEffect, useState } from 'react'
import {
  Alert,
  FlatList,
  KeyboardAvoidingView,
  Modal,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native'
import { router, useLocalSearchParams } from 'expo-router'
import { Ionicons } from '@expo/vector-icons'
import { Colors } from '../../../src/constants'
import { Bird, BirdBloodline, Pairing } from '../../../src/types/database'
import { getPairings } from '../../../src/db/pairingsRepo'
import { getBird, createBird } from '../../../src/db/birdsRepo'
import { getBirdBloodlines, setBirdBloodlines } from '../../../src/db/bloodlinesRepo'
import { createHatchBatch } from '../../../src/db/hatchesRepo'
import { calculateOffspringBloodlines } from '../../../src/utils/bloodlineCalculator'
import { useAuth } from '../../../src/context/AuthContext'
import { useFarm } from '../../../src/context/FarmContext'
import { todayISO } from '../../../src/utils/date'
import DatePickerField from '../../../components/DatePickerField'
import BloodlineBar from '../../../components/BloodlineBar'
import LoadingSpinner from '../../../components/LoadingSpinner'

export default function NewHatchScreen() {
  const { user } = useAuth()
  const { farm } = useFarm()
  const params = useLocalSearchParams<{ pairingId?: string }>()

  const [pairings, setPairings] = useState<Pairing[]>([])
  const [selectedPairing, setSelectedPairing] = useState<Pairing | null>(null)
  const [cock, setCock] = useState<Bird | null>(null)
  const [hen, setHen] = useState<Bird | null>(null)
  const [cockBls, setCockBls] = useState<BirdBloodline[]>([])
  const [henBls, setHenBls] = useState<BirdBloodline[]>([])
  const [hatchDate, setHatchDate] = useState(todayISO())
  const [count, setCount] = useState('1')
  const [notes, setNotes] = useState('')
  const [showPairingPicker, setShowPairingPicker] = useState(false)
  const [isLoading, setIsLoading] = useState(false)
  const [isGenerating, setIsGenerating] = useState(false)

  useEffect(() => {
    if (farm) loadPairings()
  }, [farm])

  async function loadPairings() {
    if (!farm) return
    const list = await getPairings(farm.id)
    const active = list.filter((p) => p.status === 'active')
    setPairings(active)
    if (params.pairingId) {
      const found = list.find((p) => p.id === params.pairingId)
      if (found) await selectPairing(found)
    }
  }

  async function selectPairing(p: Pairing) {
    setSelectedPairing(p)
    setShowPairingPicker(false)
    const [c, h] = await Promise.all([getBird(p.broodcock_id), getBird(p.broodhen_id)])
    setCock(c)
    setHen(h)
    const [cBls, hBls] = await Promise.all([
      c ? getBirdBloodlines(c.id) : Promise.resolve([]),
      h ? getBirdBloodlines(h.id) : Promise.resolve([]),
    ])
    setCockBls(cBls)
    setHenBls(hBls)
  }

  const offspringBls = selectedPairing ? calculateOffspringBloodlines(cockBls, henBls) : []

  async function handleGenerate() {
    if (!selectedPairing) {
      Alert.alert('Missing Pairing', 'Please select a pairing first.')
      return
    }
    const n = parseInt(count, 10)
    if (isNaN(n) || n < 1 || n > 100) {
      Alert.alert('Invalid Count', 'Please enter a number between 1 and 100.')
      return
    }
    if (!user || !farm) return

    setIsGenerating(true)
    try {
      const batch = await createHatchBatch({
        user_id: user.id,
        farm_id: farm.id,
        pairing_id: selectedPairing.id,
        hatch_date: hatchDate || todayISO(),
        hatched_count: n,
        notes: notes.trim() || null})

      // Create chick records
      for (let i = 1; i <= n; i++) {
        const bandNum = `${selectedPairing.pairing_code}-C${String(i).padStart(2, '0')}`
        const chick = await createBird({
          user_id: user.id,
          farm_id: farm.id,
          band_number: bandNum,
          name: null,
          sex: i % 2 === 0 ? 'hen' : 'cock', // alternate; user can edit
          stage: 'chick',
          status: 'active',
          origin_type: 'bred',
          birth_date: hatchDate || todayISO(),
          leg_color: null,
          photo_local_uri: null,
          notes: null,
          sire_id: cock?.id ?? null,
          dam_id: hen?.id ?? null,
          hatch_batch_id: batch.id,
          breeder_name: null,
          breeder_contact: null,
          source_farm: null,
          acquisition_date: null,
          acquisition_method: null,
          purchase_price: null,
          origin_notes: null,
        })
        if (offspringBls.length > 0) {
          await setBirdBloodlines(chick.id, offspringBls)
        }
      }

      Alert.alert(
        'Hatch Recorded!',
        `${n} chick record${n > 1 ? 's' : ''} created for pairing ${selectedPairing.pairing_code}.`,
        [{ text: 'View Batch', onPress: () => router.replace(`/(tabs)/hatches/${batch.id}`) }]
      )
    } catch (e: any) {
      Alert.alert('Error', e?.message ?? 'Could not create hatch batch.')
    } finally {
      setIsGenerating(false)
    }
  }

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.navBar}>
        <TouchableOpacity onPress={() => router.back()}>
          <Ionicons name="arrow-back" size={24} color={Colors.text} />
        </TouchableOpacity>
        <Text style={styles.navTitle}>Record Hatch</Text>
        <View style={{ width: 40 }} />
      </View>

      <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : 'height'} style={{ flex: 1 }}>
        <ScrollView contentContainerStyle={styles.scroll} keyboardShouldPersistTaps="handled">

          <View style={styles.card}>
            <Text style={styles.sectionTitle}>Select Pairing</Text>
            <TouchableOpacity style={styles.picker} onPress={() => setShowPairingPicker(true)}>
              {selectedPairing ? (
                <View style={styles.pickerSelected}>
                  <Text style={styles.pickerCode}>{selectedPairing.pairing_code}</Text>
                  <Text style={styles.pickerSub}>
                    {cock?.band_number ?? '?'} × {hen?.band_number ?? '?'}
                  </Text>
                </View>
              ) : (
                <Text style={styles.pickerPlaceholder}>Tap to select a pairing...</Text>
              )}
              <Ionicons name="chevron-forward" size={16} color={Colors.border} />
            </TouchableOpacity>
          </View>

          {selectedPairing && offspringBls.length > 0 && (
            <View style={styles.card}>
              <Text style={styles.sectionTitle}>Offspring Bloodline</Text>
              <BloodlineBar
                bloodlines={offspringBls.map((b, i) => ({ id: `o-${i}`, bird_id: '', bloodline_name: b.bloodline_name, percentage_bp: b.percentage_bp }))}
                height={20}
                showLabels
              />
            </View>
          )}

          <View style={styles.card}>
            <Text style={styles.sectionTitle}>Hatch Details</Text>
            <DatePickerField
              label="Hatch Date"
              value={hatchDate}
              onChange={setHatchDate}
            />
            <View style={styles.field}>
              <Text style={styles.label}>Number of Chicks</Text>
              <TextInput
                style={styles.input}
                value={count}
                onChangeText={setCount}
                keyboardType="number-pad"
                placeholder="1"
                placeholderTextColor={Colors.subText}
              />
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
                placeholder="Optional notes..."
                placeholderTextColor={Colors.subText}
              />
            </View>
          </View>

          {selectedPairing && (
            <View style={styles.infoBox}>
              <Ionicons name="information-circle-outline" size={16} color={Colors.info} />
              <Text style={styles.infoText}>
                This will create {count || '0'} chick records with band numbers like{' '}
                {selectedPairing.pairing_code}-C01, -C02, etc. You can edit each bird individually.
              </Text>
            </View>
          )}

          <TouchableOpacity
            style={[styles.generateBtn, (!selectedPairing || isGenerating) && styles.btnDisabled]}
            onPress={handleGenerate}
            disabled={!selectedPairing || isGenerating}
          >
            <Ionicons name="egg" size={20} color="#FFF" />
            <Text style={styles.generateText}>
              {isGenerating ? 'Generating...' : `Generate ${count || '0'} Chick Records`}
            </Text>
          </TouchableOpacity>
        </ScrollView>
      </KeyboardAvoidingView>

      <Modal visible={showPairingPicker} animationType="slide" presentationStyle="pageSheet">
        <SafeAreaView style={styles.modalContainer}>
          <View style={styles.modalHeader}>
            <Text style={styles.modalTitle}>Select Pairing</Text>
            <TouchableOpacity onPress={() => setShowPairingPicker(false)}>
              <Ionicons name="close" size={24} color={Colors.text} />
            </TouchableOpacity>
          </View>
          <FlatList
            data={pairings}
            keyExtractor={(p) => p.id}
            contentContainerStyle={{ padding: 16 }}
            ListEmptyComponent={<Text style={styles.emptyText}>No active pairings. Create one first.</Text>}
            renderItem={({ item }) => (
              <TouchableOpacity style={styles.pairingItem} onPress={() => selectPairing(item)}>
                <Text style={styles.pairingItemCode}>{item.pairing_code}</Text>
                <Text style={styles.pairingItemDate}>{item.pairing_date}</Text>
              </TouchableOpacity>
            )}
          />
        </SafeAreaView>
      </Modal>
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
  scroll: { padding: 16, gap: 12 },
  card: {
    backgroundColor: Colors.surface, borderRadius: 12, padding: 16,
    gap: 12, borderWidth: 1, borderColor: Colors.border},
  sectionTitle: { fontSize: 15, fontWeight: '700', color: Colors.text },
  picker: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between',
    backgroundColor: Colors.background, borderRadius: 8, padding: 12,
    borderWidth: 1, borderColor: Colors.border},
  pickerSelected: { flex: 1 },
  pickerCode: { fontSize: 16, fontWeight: '700', color: Colors.text },
  pickerSub: { fontSize: 13, color: Colors.subText },
  pickerPlaceholder: { flex: 1, fontSize: 14, color: Colors.subText, fontStyle: 'italic' },
  field: { gap: 6 },
  label: { fontSize: 13, fontWeight: '600', color: Colors.text },
  input: {
    backgroundColor: Colors.background, borderWidth: 1, borderColor: Colors.border,
    borderRadius: 8, paddingHorizontal: 12, paddingVertical: 10, fontSize: 15, color: Colors.text},
  textArea: { minHeight: 80 },
  infoBox: {
    flexDirection: 'row', gap: 8, alignItems: 'flex-start',
    backgroundColor: '#EFF6FF', borderRadius: 8, padding: 12,
    borderWidth: 1, borderColor: '#BFDBFE'},
  infoText: { flex: 1, fontSize: 13, color: '#1E40AF', lineHeight: 18 },
  generateBtn: {
    backgroundColor: Colors.accent, paddingVertical: 16, borderRadius: 12,
    flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8},
  btnDisabled: { opacity: 0.5 },
  generateText: { color: '#FFF', fontSize: 16, fontWeight: '700' },
  modalContainer: { flex: 1, backgroundColor: Colors.background },
  modalHeader: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between',
    padding: 16, borderBottomWidth: 1, borderBottomColor: Colors.border},
  modalTitle: { fontSize: 18, fontWeight: '700', color: Colors.text },
  pairingItem: {
    paddingVertical: 14, borderBottomWidth: 1, borderBottomColor: Colors.border, gap: 2},
  pairingItemCode: { fontSize: 16, fontWeight: '700', color: Colors.text },
  pairingItemDate: { fontSize: 13, color: Colors.subText },
  emptyText: { textAlign: 'center', color: Colors.subText, padding: 32 }})
