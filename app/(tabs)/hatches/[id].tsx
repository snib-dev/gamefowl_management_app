import { SafeAreaView } from 'react-native-safe-area-context'
import React, { useCallback, useState } from 'react'
import {
  FlatList,
  RefreshControl,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native'
import { router, useFocusEffect, useLocalSearchParams } from 'expo-router'
import { Ionicons } from '@expo/vector-icons'
import { Colors } from '../../../src/constants'
import { Bird, BirdBloodline, HatchBatch, Pairing } from '../../../src/types/database'
import { getHatch } from '../../../src/db/hatchesRepo'
import { getPairing } from '../../../src/db/pairingsRepo'
import { getBird, getBirdsByHatchBatch } from '../../../src/db/birdsRepo'
import { getMultipleBirdBloodlines } from '../../../src/db/bloodlinesRepo'
import { formatDateShort } from '../../../src/utils/date'
import { bpToLabel, getBloodlineColor } from '../../../src/utils/bloodlineFormatter'
import StageTag from '../../../components/StageTag'
import LoadingSpinner from '../../../components/LoadingSpinner'
import EmptyState from '../../../components/EmptyState'

export default function HatchDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>()
  const [batch, setBatch] = useState<HatchBatch | null>(null)
  const [pairing, setPairing] = useState<Pairing | null>(null)
  const [cock, setCock] = useState<Bird | null>(null)
  const [hen, setHen] = useState<Bird | null>(null)
  const [chicks, setChicks] = useState<Bird[]>([])
  const [chickBls, setChickBls] = useState<Record<string, BirdBloodline[]>>({})
  const [isLoading, setIsLoading] = useState(true)
  const [refreshing, setRefreshing] = useState(false)

  useFocusEffect(useCallback(() => { if (id) load() }, [id]))

  async function load() {
    if (!id) return
    setIsLoading(true)
    try {
      const b = await getHatch(id)
      if (b) {
        setBatch(b)
        const p = await getPairing(b.pairing_id)
        setPairing(p)
        if (p) {
          const [c, h] = await Promise.all([getBird(p.broodcock_id), getBird(p.broodhen_id)])
          setCock(c)
          setHen(h)
        }
        const chickList = await getBirdsByHatchBatch(id)
        setChicks(chickList)
        const bls = await getMultipleBirdBloodlines(chickList.map((c) => c.id))
        setChickBls(bls)
      }
    } finally {
      setIsLoading(false)
    }
  }

  if (isLoading) return <LoadingSpinner fullScreen />
  if (!batch) return (
    <SafeAreaView style={styles.container}>
      <TouchableOpacity onPress={() => router.back()} style={{ padding: 16 }}>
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
        <Text style={styles.navTitle}>Hatch Batch</Text>
        <View style={{ width: 24 }} />
      </View>

      <FlatList
        data={chicks}
        keyExtractor={(c) => c.id}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={() => { setRefreshing(true); load().finally(() => setRefreshing(false)) }} />}
        ListHeaderComponent={() => (
          <View style={styles.header}>
            <View style={styles.batchCard}>
              <View style={styles.batchCircle}>
                <Ionicons name="egg" size={28} color={Colors.accent} />
              </View>
              <View style={{ flex: 1 }}>
                <Text style={styles.pairingCode}>{pairing?.pairing_code ?? 'Unknown Pairing'}</Text>
                <Text style={styles.hatchDate}>{formatDateShort(batch.hatch_date)}</Text>
                <View style={styles.parentsRow}>
                  <Ionicons name="male" size={11} color="#3B82F6" />
                  <Text style={styles.parentBand}>{cock?.band_number ?? '?'}</Text>
                  <Text style={styles.parentSep}>×</Text>
                  <Ionicons name="female" size={11} color="#EC4899" />
                  <Text style={styles.parentBand}>{hen?.band_number ?? '?'}</Text>
                </View>
              </View>
              <View style={styles.countBadge}>
                <Text style={styles.countNum}>{batch.hatched_count}</Text>
                <Text style={styles.countLabel}>chicks</Text>
              </View>
            </View>
            {batch.notes && (
              <View style={styles.notesCard}>
                <Text style={styles.notesText}>{batch.notes}</Text>
              </View>
            )}
            {chicks.length > 0 && (
              <Text style={styles.chickListTitle}>Chick Records ({chicks.length})</Text>
            )}
          </View>
        )}
        contentContainerStyle={styles.list}
        ListEmptyComponent={() => (
          <EmptyState icon="egg-outline" title="No chick records" subtitle="No birds were generated for this batch." />
        )}
        renderItem={({ item }) => (
          <TouchableOpacity
            style={styles.chickCard}
            onPress={() => router.push(`/(tabs)/flock/${item.id}`)}
            activeOpacity={0.7}
          >
            <View style={styles.chickIcon}>
              <Ionicons
                name={item.sex === 'cock' ? 'male' : 'female'}
                size={16}
                color={item.sex === 'cock' ? '#3B82F6' : '#EC4899'}
              />
            </View>
            <View style={{ flex: 1 }}>
              <Text style={styles.chickBand}>{item.band_number}</Text>
              <View style={styles.chickBls}>
                {(chickBls[item.id] ?? []).slice(0, 2).map((bl, i) => (
                  <View key={i} style={styles.blPill}>
                    <View style={[styles.blDot, { backgroundColor: getBloodlineColor(bl.bloodline_name) }]} />
                    <Text style={styles.blText}>{bl.bloodline_name} {bpToLabel(bl.percentage_bp)}</Text>
                  </View>
                ))}
              </View>
            </View>
            <StageTag stage={item.stage} small />
            <Ionicons name="chevron-forward" size={14} color={Colors.border} />
          </TouchableOpacity>
        )}
      />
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
  header: { gap: 12, marginBottom: 4 },
  batchCard: {
    flexDirection: 'row', alignItems: 'center', gap: 12,
    backgroundColor: Colors.surface, borderRadius: 12, padding: 16,
    borderWidth: 1, borderColor: Colors.border},
  batchCircle: { width: 52, height: 52, borderRadius: 26, backgroundColor: Colors.accentLight, alignItems: 'center', justifyContent: 'center' },
  pairingCode: { fontSize: 17, fontWeight: '800', color: Colors.text },
  hatchDate: { fontSize: 13, color: Colors.subText },
  parentsRow: { flexDirection: 'row', alignItems: 'center', gap: 4, marginTop: 2 },
  parentBand: { fontSize: 12, fontWeight: '600', color: Colors.text },
  parentSep: { fontSize: 12, color: Colors.subText, marginHorizontal: 2 },
  countBadge: { alignItems: 'center' },
  countNum: { fontSize: 28, fontWeight: '800', color: Colors.accent },
  countLabel: { fontSize: 10, color: Colors.subText },
  notesCard: {
    backgroundColor: Colors.surface, borderRadius: 10, padding: 12,
    borderWidth: 1, borderColor: Colors.border},
  notesText: { fontSize: 14, color: Colors.text, lineHeight: 20 },
  chickListTitle: { fontSize: 15, fontWeight: '700', color: Colors.text, paddingTop: 4 },
  list: { padding: 16, gap: 8 },
  chickCard: {
    flexDirection: 'row', alignItems: 'center', gap: 10,
    backgroundColor: Colors.surface, borderRadius: 10, padding: 12,
    borderWidth: 1, borderColor: Colors.border},
  chickIcon: { width: 32, height: 32, borderRadius: 16, backgroundColor: Colors.background, alignItems: 'center', justifyContent: 'center' },
  chickBand: { fontSize: 14, fontWeight: '700', color: Colors.text },
  chickBls: { flexDirection: 'row', gap: 4, flexWrap: 'wrap', marginTop: 2 },
  blPill: { flexDirection: 'row', alignItems: 'center', gap: 3, backgroundColor: Colors.background, paddingHorizontal: 5, paddingVertical: 2, borderRadius: 4 },
  blDot: { width: 6, height: 6, borderRadius: 3 },
  blText: { fontSize: 10, color: Colors.text, fontWeight: '500' }})
