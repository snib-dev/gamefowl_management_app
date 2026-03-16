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
import { router } from 'expo-router'
import { Ionicons } from '@expo/vector-icons'
import { Colors } from '../../../src/constants'
import { Bird, BirdBloodline } from '../../../src/types/database'
import { getBirdsBySex } from '../../../src/db/birdsRepo'
import { getBirdBloodlines } from '../../../src/db/bloodlinesRepo'
import { createPairing, getNextPairingCode } from '../../../src/db/pairingsRepo'
import { calculateOffspringBloodlines } from '../../../src/utils/bloodlineCalculator'
import { bpToLabel, getBloodlineColor } from '../../../src/utils/bloodlineFormatter'
import { useAuth } from '../../../src/context/AuthContext'
import { useFarm } from '../../../src/context/FarmContext'
import { todayISO } from '../../../src/utils/date'
import DatePickerField from '../../../components/DatePickerField'
import BloodlineBar from '../../../components/BloodlineBar'

export default function NewPairingScreen() {
  const { user } = useAuth()
  const { farm } = useFarm()
  const [cocks, setCocks] = useState<Bird[]>([])
  const [hens, setHens] = useState<Bird[]>([])
  const [selectedCock, setSelectedCock] = useState<Bird | null>(null)
  const [selectedHen, setSelectedHen] = useState<Bird | null>(null)
  const [cockBloodlines, setCockBloodlines] = useState<BirdBloodline[]>([])
  const [henBloodlines, setHenBloodlines] = useState<BirdBloodline[]>([])
  const [pairingDate, setPairingDate] = useState(todayISO())
  const [notes, setNotes] = useState('')
  const [pairingCode, setPairingCode] = useState('')
  const [showCockPicker, setShowCockPicker] = useState(false)
  const [showHenPicker, setShowHenPicker] = useState(false)
  const [isLoading, setIsLoading] = useState(false)

  useEffect(() => {
    if (farm) loadBirds()
  }, [farm])

  useEffect(() => {
    if (farm) loadCode()
  }, [farm])

  async function loadBirds() {
    if (!farm) return
    const [c, h] = await Promise.all([
      getBirdsBySex(farm.id, 'cock'),
      getBirdsBySex(farm.id, 'hen'),
    ])
    setCocks(c)
    setHens(h)
  }

  async function loadCode() {
    if (!farm) return
    const code = await getNextPairingCode(farm.id)
    setPairingCode(code)
  }

  async function selectCock(bird: Bird) {
    setSelectedCock(bird)
    const bls = await getBirdBloodlines(bird.id)
    setCockBloodlines(bls)
    setShowCockPicker(false)
  }

  async function selectHen(bird: Bird) {
    setSelectedHen(bird)
    const bls = await getBirdBloodlines(bird.id)
    setHenBloodlines(bls)
    setShowHenPicker(false)
  }

  const offspringBloodlines = selectedCock && selectedHen
    ? calculateOffspringBloodlines(cockBloodlines, henBloodlines)
    : []

  async function handleSave() {
    if (!selectedCock || !selectedHen) {
      Alert.alert('Missing Birds', 'Please select both a broodcock and broodhen.')
      return
    }
    if (!pairingCode.trim()) {
      Alert.alert('Missing Code', 'Please enter a pairing code.')
      return
    }
    if (!user || !farm) return
    setIsLoading(true)
    try {
      const pairing = await createPairing({
        user_id: user.id,
        farm_id: farm.id,
        broodcock_id: selectedCock.id,
        broodhen_id: selectedHen.id,
        pairing_code: pairingCode,
        pairing_date: pairingDate || todayISO(),
        status: 'active',
        notes: notes.trim() || null})
      router.replace(`/(tabs)/pairings/${pairing.id}`)
    } catch (e: any) {
      Alert.alert('Error', e?.message ?? 'Could not create pairing.')
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.navBar}>
        <TouchableOpacity onPress={() => router.back()}>
          <Ionicons name="arrow-back" size={24} color={Colors.text} />
        </TouchableOpacity>
        <Text style={styles.navTitle}>New Pairing</Text>
        <TouchableOpacity onPress={handleSave} disabled={isLoading}>
          <Text style={[styles.saveText, isLoading && { opacity: 0.5 }]}>
            {isLoading ? 'Saving...' : 'Save'}
          </Text>
        </TouchableOpacity>
      </View>

      <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : 'height'} style={{ flex: 1 }}>
        <ScrollView contentContainerStyle={styles.scroll} keyboardShouldPersistTaps="handled">
          <View style={styles.card}>
            <Text style={styles.sectionTitle}>Pairing Code</Text>
            <TextInput
              style={styles.input}
              value={pairingCode}
              onChangeText={setPairingCode}
              autoCapitalize="characters"
            />
          </View>

          <View style={styles.card}>
            <Text style={styles.sectionTitle}>Select Birds</Text>
            <TouchableOpacity style={styles.birdPicker} onPress={() => setShowCockPicker(true)}>
              <View style={styles.birdPickerLabel}>
                <Ionicons name="male" size={16} color="#3B82F6" />
                <Text style={styles.birdPickerRole}>Broodcock</Text>
              </View>
              {selectedCock ? (
                <View style={styles.birdPickerSelected}>
                  <Text style={styles.birdPickerBand}>{selectedCock.band_number}</Text>
                  {selectedCock.name && <Text style={styles.birdPickerName}>{selectedCock.name}</Text>}
                </View>
              ) : (
                <Text style={styles.birdPickerPlaceholder}>Tap to select...</Text>
              )}
              <Ionicons name="chevron-forward" size={16} color={Colors.border} />
            </TouchableOpacity>

            <TouchableOpacity style={styles.birdPicker} onPress={() => setShowHenPicker(true)}>
              <View style={styles.birdPickerLabel}>
                <Ionicons name="female" size={16} color="#EC4899" />
                <Text style={styles.birdPickerRole}>Broodhen</Text>
              </View>
              {selectedHen ? (
                <View style={styles.birdPickerSelected}>
                  <Text style={styles.birdPickerBand}>{selectedHen.band_number}</Text>
                  {selectedHen.name && <Text style={styles.birdPickerName}>{selectedHen.name}</Text>}
                </View>
              ) : (
                <Text style={styles.birdPickerPlaceholder}>Tap to select...</Text>
              )}
              <Ionicons name="chevron-forward" size={16} color={Colors.border} />
            </TouchableOpacity>
          </View>

          {offspringBloodlines.length > 0 && (
            <View style={styles.card}>
              <Text style={styles.sectionTitle}>Expected Offspring Bloodline</Text>
              <BloodlineBar
                bloodlines={offspringBloodlines.map((b, i) => ({
                  id: `preview-${i}`,
                  bird_id: 'preview',
                  bloodline_name: b.bloodline_name,
                  percentage_bp: b.percentage_bp}))}
                height={20}
                showLabels
              />
            </View>
          )}

          <View style={styles.card}>
            <Text style={styles.sectionTitle}>Date & Notes</Text>
            <DatePickerField
              label="Pairing Date"
              value={pairingDate}
              onChange={setPairingDate}
            />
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
        </ScrollView>
      </KeyboardAvoidingView>

      <BirdPickerModal
        visible={showCockPicker}
        birds={cocks}
        title="Select Broodcock"
        onSelect={selectCock}
        onClose={() => setShowCockPicker(false)}
      />
      <BirdPickerModal
        visible={showHenPicker}
        birds={hens}
        title="Select Broodhen"
        onSelect={selectHen}
        onClose={() => setShowHenPicker(false)}
      />
    </SafeAreaView>
  )
}

function BirdPickerModal({
  visible, birds, title, onSelect, onClose}: {
  visible: boolean
  birds: Bird[]
  title: string
  onSelect: (bird: Bird) => void
  onClose: () => void
}) {
  const [search, setSearch] = useState('')
  const filtered = birds.filter((b) =>
    !search || b.band_number.toLowerCase().includes(search.toLowerCase()) ||
    (b.name?.toLowerCase().includes(search.toLowerCase()) ?? false)
  )
  return (
    <Modal visible={visible} animationType="slide" presentationStyle="pageSheet">
      <SafeAreaView style={styles.modalContainer}>
        <View style={styles.modalHeader}>
          <Text style={styles.modalTitle}>{title}</Text>
          <TouchableOpacity onPress={onClose}>
            <Ionicons name="close" size={24} color={Colors.text} />
          </TouchableOpacity>
        </View>
        <View style={styles.searchBox}>
          <Ionicons name="search" size={16} color={Colors.subText} />
          <TextInput
            style={styles.searchInput}
            placeholder="Search..."
            placeholderTextColor={Colors.subText}
            value={search}
            onChangeText={setSearch}
          />
        </View>
        <FlatList
          data={filtered}
          keyExtractor={(b) => b.id}
          contentContainerStyle={{ padding: 16 }}
          ListEmptyComponent={<Text style={styles.emptyText}>No birds found</Text>}
          renderItem={({ item }) => (
            <TouchableOpacity style={styles.birdItem} onPress={() => { setSearch(''); onSelect(item) }}>
              <Ionicons
                name={item.sex === 'cock' ? 'male' : 'female'}
                size={14}
                color={item.sex === 'cock' ? '#3B82F6' : '#EC4899'}
              />
              <Text style={styles.birdItemBand}>{item.band_number}</Text>
              {item.name && <Text style={styles.birdItemName}>{item.name}</Text>}
              <Text style={styles.birdItemStage}>{item.stage}</Text>
            </TouchableOpacity>
          )}
        />
      </SafeAreaView>
    </Modal>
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
  scroll: { padding: 16, gap: 12 },
  card: {
    backgroundColor: Colors.surface, borderRadius: 12, padding: 16,
    gap: 12, borderWidth: 1, borderColor: Colors.border},
  sectionTitle: { fontSize: 15, fontWeight: '700', color: Colors.text },
  birdPicker: {
    flexDirection: 'row', alignItems: 'center', gap: 10,
    backgroundColor: Colors.background, borderRadius: 8, padding: 12,
    borderWidth: 1, borderColor: Colors.border},
  birdPickerLabel: { flexDirection: 'row', alignItems: 'center', gap: 4, width: 90 },
  birdPickerRole: { fontSize: 13, fontWeight: '600', color: Colors.subText },
  birdPickerSelected: { flex: 1, flexDirection: 'row', alignItems: 'center', gap: 6 },
  birdPickerBand: { fontSize: 14, fontWeight: '700', color: Colors.text },
  birdPickerName: { fontSize: 12, color: Colors.subText },
  birdPickerPlaceholder: { flex: 1, fontSize: 14, color: Colors.subText, fontStyle: 'italic' },
  field: { gap: 6 },
  label: { fontSize: 13, fontWeight: '600', color: Colors.text },
  input: {
    backgroundColor: Colors.background, borderWidth: 1, borderColor: Colors.border,
    borderRadius: 8, paddingHorizontal: 12, paddingVertical: 10, fontSize: 15, color: Colors.text},
  textArea: { minHeight: 80 },
  modalContainer: { flex: 1, backgroundColor: Colors.background },
  modalHeader: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between',
    padding: 16, borderBottomWidth: 1, borderBottomColor: Colors.border},
  modalTitle: { fontSize: 18, fontWeight: '700', color: Colors.text },
  searchBox: {
    flexDirection: 'row', alignItems: 'center', gap: 8,
    margin: 16, backgroundColor: Colors.surface,
    borderRadius: 10, borderWidth: 1, borderColor: Colors.border,
    paddingHorizontal: 12, paddingVertical: 8},
  searchInput: { flex: 1, fontSize: 15, color: Colors.text },
  birdItem: {
    flexDirection: 'row', alignItems: 'center', gap: 8,
    paddingVertical: 12, borderBottomWidth: 1, borderBottomColor: Colors.border},
  birdItemBand: { fontSize: 15, fontWeight: '700', color: Colors.text, flex: 1 },
  birdItemName: { fontSize: 13, color: Colors.subText },
  birdItemStage: {
    fontSize: 11, color: Colors.subText,
    backgroundColor: Colors.background, paddingHorizontal: 6, paddingVertical: 2, borderRadius: 4},
  emptyText: { textAlign: 'center', color: Colors.subText, padding: 32 }})
