import { SafeAreaView } from 'react-native-safe-area-context'
import React, { useCallback, useState } from 'react'
import {
  Alert,
  RefreshControl,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native'
import { router, useFocusEffect, useLocalSearchParams } from 'expo-router'
import { Ionicons } from '@expo/vector-icons'
import { Colors } from '../../../src/constants'
import { Bird, BirdBloodline, HatchBatch, Pairing } from '../../../src/types/database'
import { getPairing, updatePairing } from '../../../src/db/pairingsRepo'
import { getBird } from '../../../src/db/birdsRepo'
import { getBirdBloodlines } from '../../../src/db/bloodlinesRepo'
import { getHatchesByPairing } from '../../../src/db/hatchesRepo'
import { calculateOffspringBloodlines } from '../../../src/utils/bloodlineCalculator'
import { formatDateShort } from '../../../src/utils/date'
import BloodlineBar from '../../../components/BloodlineBar'
import LoadingSpinner from '../../../components/LoadingSpinner'

export default function PairingDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>()
  const [pairing, setPairing] = useState<Pairing | null>(null)
  const [cock, setCock] = useState<Bird | null>(null)
  const [hen, setHen] = useState<Bird | null>(null)
  const [cockBls, setCockBls] = useState<BirdBloodline[]>([])
  const [henBls, setHenBls] = useState<BirdBloodline[]>([])
  const [hatches, setHatches] = useState<HatchBatch[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [refreshing, setRefreshing] = useState(false)

  useFocusEffect(useCallback(() => { if (id) load() }, [id]))

  async function load() {
    if (!id) return
    setIsLoading(true)
    try {
      const p = await getPairing(id)
      if (p) {
        setPairing(p)
        const [c, h] = await Promise.all([getBird(p.broodcock_id), getBird(p.broodhen_id)])
        setCock(c)
        setHen(h)
        const [cBls, hBls, hBatches] = await Promise.all([
          c ? getBirdBloodlines(c.id) : Promise.resolve([]),
          h ? getBirdBloodlines(h.id) : Promise.resolve([]),
          getHatchesByPairing(id),
        ])
        setCockBls(cBls)
        setHenBls(hBls)
        setHatches(hBatches)
      }
    } finally {
      setIsLoading(false)
    }
  }

  async function toggleStatus() {
    if (!pairing) return
    const newStatus = pairing.status === 'active' ? 'closed' : 'active'
    await updatePairing(pairing.id, { status: newStatus })
    await load()
  }

  const offspringBls = calculateOffspringBloodlines(cockBls, henBls)
  const totalHatched = hatches.reduce((s, h) => s + h.hatched_count, 0)

  if (isLoading) return <LoadingSpinner fullScreen />
  if (!pairing) return (
    <SafeAreaView style={styles.container}>
      <TouchableOpacity onPress={() => router.back()} style={styles.backBtn}>
        <Ionicons name="arrow-back" size={24} color={Colors.text} />
      </TouchableOpacity>
    </SafeAreaView>
  )

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.navBar}>
        <TouchableOpacity onPress={() => router.back()}>
          <Ionicons name="arrow-back" size={24} color={Colors.text} />
        </TouchableOpacity>
        <Text style={styles.navTitle}>{pairing.pairing_code}</Text>
        <TouchableOpacity onPress={toggleStatus}>
          <Text style={styles.toggleText}>
            {pairing.status === 'active' ? 'Close' : 'Reopen'}
          </Text>
        </TouchableOpacity>
      </View>

      <ScrollView
        contentContainerStyle={styles.scroll}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={() => { setRefreshing(true); load().finally(() => setRefreshing(false)) }} />}
      >
        <View style={styles.card}>
          <View style={styles.pairHeader}>
            <Text style={styles.pairingCode}>{pairing.pairing_code}</Text>
            <View style={[styles.statusBadge, pairing.status === 'active' ? styles.activeBadge : styles.closedBadge]}>
              <Text style={[styles.statusText, pairing.status === 'active' ? styles.activeText : styles.closedText]}>
                {pairing.status === 'active' ? 'Active' : 'Closed'}
              </Text>
            </View>
          </View>
          <View style={styles.birdsSection}>
            <BirdInfoRow bird={cock} role="Broodcock" sex="cock" />
            <View style={styles.vsRow}><Text style={styles.vs}>×</Text></View>
            <BirdInfoRow bird={hen} role="Broodhen" sex="hen" />
          </View>
          <View style={styles.infoRow}>
            <Ionicons name="calendar-outline" size={14} color={Colors.subText} />
            <Text style={styles.infoText}>Paired {formatDateShort(pairing.pairing_date)}</Text>
          </View>
        </View>

        <View style={styles.card}>
          <Text style={styles.cardTitle}>Sire Bloodline</Text>
          <BloodlineBar bloodlines={cockBls} height={16} showLabels />
        </View>
        <View style={styles.card}>
          <Text style={styles.cardTitle}>Dam Bloodline</Text>
          <BloodlineBar bloodlines={henBls} height={16} showLabels />
        </View>
        {offspringBls.length > 0 && (
          <View style={[styles.card, styles.offspringCard]}>
            <View style={styles.offspringHeader}>
              <Ionicons name="egg" size={16} color={Colors.accent} />
              <Text style={styles.cardTitle}>Expected Offspring Bloodline</Text>
            </View>
            <BloodlineBar
              bloodlines={offspringBls.map((b, i) => ({ id: `o-${i}`, bird_id: '', bloodline_name: b.bloodline_name, percentage_bp: b.percentage_bp }))}
              height={20}
              showLabels
            />
          </View>
        )}

        <View style={styles.card}>
          <View style={styles.hatchHeader}>
            <Text style={styles.cardTitle}>Hatch Batches ({hatches.length})</Text>
            <Text style={styles.totalHatched}>{totalHatched} chicks total</Text>
          </View>
          {hatches.map((h) => (
            <TouchableOpacity
              key={h.id}
              style={styles.hatchRow}
              onPress={() => router.push(`/(tabs)/hatches/${h.id}`)}
            >
              <View style={styles.hatchIcon}>
                <Ionicons name="egg" size={16} color={Colors.accent} />
              </View>
              <View style={{ flex: 1 }}>
                <Text style={styles.hatchDate}>{formatDateShort(h.hatch_date)}</Text>
                <Text style={styles.hatchCount}>{h.hatched_count} chick{h.hatched_count !== 1 ? 's' : ''}</Text>
              </View>
              <Ionicons name="chevron-forward" size={14} color={Colors.border} />
            </TouchableOpacity>
          ))}
          {hatches.length === 0 && (
            <Text style={styles.noHatches}>No hatch batches recorded yet</Text>
          )}
          <TouchableOpacity
            style={styles.addHatchBtn}
            onPress={() => router.push({ pathname: '/(tabs)/hatches/new', params: { pairingId: pairing.id } })}
          >
            <Ionicons name="add" size={16} color={Colors.accent} />
            <Text style={styles.addHatchText}>Record Hatch</Text>
          </TouchableOpacity>
        </View>

        {pairing.notes && (
          <View style={styles.card}>
            <Text style={styles.cardTitle}>Notes</Text>
            <Text style={styles.notes}>{pairing.notes}</Text>
          </View>
        )}
      </ScrollView>
    </SafeAreaView>
  )
}

function BirdInfoRow({ bird, role, sex }: { bird: Bird | null; role: string; sex: 'cock' | 'hen' }) {
  return (
    <View style={birdRowStyles.container}>
      <View style={birdRowStyles.roleRow}>
        <Ionicons name={sex === 'cock' ? 'male' : 'female'} size={12} color={sex === 'cock' ? '#3B82F6' : '#EC4899'} />
        <Text style={birdRowStyles.role}>{role}</Text>
      </View>
      {bird ? (
        <TouchableOpacity onPress={() => router.push(`/(tabs)/flock/${bird.id}`)}>
          <Text style={birdRowStyles.band}>{bird.band_number}</Text>
          {bird.name && <Text style={birdRowStyles.name}>{bird.name}</Text>}
        </TouchableOpacity>
      ) : (
        <Text style={birdRowStyles.missing}>Unknown</Text>
      )}
    </View>
  )
}

const birdRowStyles = StyleSheet.create({
  container: { flex: 1 },
  roleRow: { flexDirection: 'row', alignItems: 'center', gap: 4, marginBottom: 2 },
  role: { fontSize: 11, color: Colors.subText, fontWeight: '600' },
  band: { fontSize: 16, fontWeight: '700', color: Colors.text },
  name: { fontSize: 12, color: Colors.subText },
  missing: { fontSize: 14, color: Colors.subText, fontStyle: 'italic' }})

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.background },
  backBtn: { padding: 16 },
  navBar: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between',
    paddingHorizontal: 16, paddingVertical: 12,
    borderBottomWidth: 1, borderBottomColor: Colors.border, backgroundColor: Colors.surface},
  navTitle: { fontSize: 17, fontWeight: '700', color: Colors.text },
  toggleText: { fontSize: 14, fontWeight: '600', color: Colors.accent },
  scroll: { padding: 16, gap: 12 },
  card: {
    backgroundColor: Colors.surface, borderRadius: 12, padding: 16,
    gap: 12, borderWidth: 1, borderColor: Colors.border},
  offspringCard: { borderColor: Colors.accent + '40', backgroundColor: Colors.accentLight },
  pairHeader: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  pairingCode: { fontSize: 20, fontWeight: '800', color: Colors.text },
  statusBadge: { paddingHorizontal: 8, paddingVertical: 3, borderRadius: 4 },
  activeBadge: { backgroundColor: '#DCFCE7' },
  closedBadge: { backgroundColor: '#F3F4F6' },
  statusText: { fontSize: 11, fontWeight: '600' },
  activeText: { color: Colors.success },
  closedText: { color: Colors.subText },
  birdsSection: { flexDirection: 'row', alignItems: 'center' },
  vsRow: { paddingHorizontal: 12 },
  vs: { fontSize: 20, fontWeight: '800', color: Colors.subText },
  infoRow: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  infoText: { fontSize: 13, color: Colors.subText },
  cardTitle: { fontSize: 15, fontWeight: '700', color: Colors.text },
  offspringHeader: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  hatchHeader: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  totalHatched: { fontSize: 13, color: Colors.subText },
  hatchRow: {
    flexDirection: 'row', alignItems: 'center', gap: 10,
    paddingVertical: 10, borderTopWidth: 1, borderTopColor: Colors.border},
  hatchIcon: { width: 32, height: 32, borderRadius: 8, backgroundColor: Colors.accentLight, alignItems: 'center', justifyContent: 'center' },
  hatchDate: { fontSize: 14, fontWeight: '600', color: Colors.text },
  hatchCount: { fontSize: 12, color: Colors.subText },
  noHatches: { fontSize: 14, color: Colors.subText, fontStyle: 'italic', textAlign: 'center', paddingVertical: 8 },
  addHatchBtn: { flexDirection: 'row', alignItems: 'center', gap: 6, paddingTop: 8 },
  addHatchText: { fontSize: 14, color: Colors.accent, fontWeight: '600' },
  notes: { fontSize: 14, color: Colors.text, lineHeight: 20 }})
