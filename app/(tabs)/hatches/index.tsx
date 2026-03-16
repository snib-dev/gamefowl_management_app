import { SafeAreaView } from 'react-native-safe-area-context'
import React, { useCallback, useState } from 'react'
import {
  FlatList,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native'
import { router, useFocusEffect } from 'expo-router'
import { Ionicons } from '@expo/vector-icons'
import { Colors } from '../../../src/constants'
import { Bird, BirdBloodline, HatchBatch, Pairing } from '../../../src/types/database'
import { getHatches } from '../../../src/db/hatchesRepo'
import { getPairing } from '../../../src/db/pairingsRepo'
import { getBird } from '../../../src/db/birdsRepo'
import { getBirdBloodlines } from '../../../src/db/bloodlinesRepo'
import { bpToLabel, getBloodlineColor } from '../../../src/utils/bloodlineFormatter'
import { useFarm } from '../../../src/context/FarmContext'
import { formatDateShort } from '../../../src/utils/date'
import EmptyState from '../../../components/EmptyState'
import LoadingSpinner from '../../../components/LoadingSpinner'

interface HatchWithDetails {
  batch: HatchBatch
  pairing: Pairing | null
  cock: Bird | null
  hen: Bird | null
  cockBls: BirdBloodline[]
  henBls: BirdBloodline[]
}

export default function HatchesScreen() {
  const { farm } = useFarm()
  const [hatches, setHatches] = useState<HatchWithDetails[]>([])
  const [isLoading, setIsLoading] = useState(true)

  useFocusEffect(useCallback(() => { if (farm) load() }, [farm]))

  async function load() {
    if (!farm) return
    setIsLoading(true)
    try {
      const list = await getHatches(farm.id)
      const withDetails = await Promise.all(
        list.map(async (b) => {
          const pairing = await getPairing(b.pairing_id)
          const cock = pairing?.broodcock_id ? await getBird(pairing.broodcock_id) : null
          const hen = pairing?.broodhen_id ? await getBird(pairing.broodhen_id) : null
          const [cockBls, henBls] = await Promise.all([
            cock ? getBirdBloodlines(cock.id) : Promise.resolve([]),
            hen ? getBirdBloodlines(hen.id) : Promise.resolve([]),
          ])
          return { batch: b, pairing, cock, hen, cockBls, henBls }
        })
      )
      setHatches(withDetails)
    } finally {
      setIsLoading(false)
    }
  }

  const totalChicks = hatches.reduce((s, h) => s + h.batch.hatched_count, 0)

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <View style={styles.headerTop}>
          <Text style={styles.title}>Hatches</Text>
          <Text style={styles.count}>{totalChicks} chicks total</Text>
        </View>
      </View>

      {isLoading ? (
        <LoadingSpinner />
      ) : hatches.length === 0 ? (
        <EmptyState
          icon="egg-outline"
          title="No hatch batches yet"
          subtitle="Record your first hatch batch to track chick production."
        />
      ) : (
        <FlatList
          data={hatches}
          keyExtractor={(h) => h.batch.id}
          contentContainerStyle={styles.list}
          renderItem={({ item }) => (
            <HatchCard
              item={item}
              onPress={() => router.push(`/(tabs)/hatches/${item.batch.id}`)}
            />
          )}
        />
      )}

      <TouchableOpacity style={styles.fab} onPress={() => router.push('/(tabs)/hatches/new')}>
        <Ionicons name="add" size={28} color="#FFF" />
      </TouchableOpacity>
    </SafeAreaView>
  )
}

function BloodlinePills({ bloodlines }: { bloodlines: BirdBloodline[] }) {
  const sorted = [...bloodlines].sort((a, b) => b.percentage_bp - a.percentage_bp).slice(0, 2)
  const overflow = bloodlines.length - sorted.length
  if (sorted.length === 0) return null
  return (
    <View style={styles.pillRow}>
      {sorted.map((bl) => (
        <View key={bl.bloodline_name} style={styles.pill}>
          <View style={[styles.pillDot, { backgroundColor: getBloodlineColor(bl.bloodline_name) }]} />
          <Text style={styles.pillText} numberOfLines={1}>
            {bl.bloodline_name} {bpToLabel(bl.percentage_bp)}
          </Text>
        </View>
      ))}
      {overflow > 0 && (
        <View style={styles.pillOverflow}>
          <Text style={styles.pillOverflowText}>+{overflow}</Text>
        </View>
      )}
    </View>
  )
}

function BirdSlot({ bird, bloodlines, sex }: { bird: Bird | null; bloodlines: BirdBloodline[]; sex: 'cock' | 'hen' }) {
  const sexColor = sex === 'cock' ? '#3B82F6' : '#EC4899'
  const iconName = sex === 'cock' ? 'male' : 'female'
  return (
    <View style={styles.birdSlot}>
      <View style={styles.birdIdRow}>
        <Ionicons name={iconName} size={12} color={sexColor} />
        <Text style={styles.birdBand}>{bird?.band_number ?? '—'}</Text>
        {bird?.name ? <Text style={styles.birdName}>{bird.name}</Text> : null}
      </View>
      <BloodlinePills bloodlines={bloodlines} />
    </View>
  )
}

function HatchCard({ item, onPress }: { item: HatchWithDetails; onPress: () => void }) {
  const { batch, pairing, cock, hen, cockBls, henBls } = item
  return (
    <TouchableOpacity style={styles.card} onPress={onPress} activeOpacity={0.7}>
      {/* Header: pairing code + chevron */}
      <View style={styles.cardHeader}>
        <View style={styles.pairingCodeRow}>
          <Ionicons name="egg" size={14} color={Colors.accent} />
          <Text style={styles.pairingCode}>{pairing?.pairing_code ?? 'Unknown Pairing'}</Text>
        </View>
        <Ionicons name="chevron-forward" size={14} color={Colors.border} />
      </View>

      {/* Birds: sire left, dam right */}
      <View style={styles.birdsRow}>
        <BirdSlot bird={cock} bloodlines={cockBls} sex="cock" />
        <Text style={styles.timesSign}>×</Text>
        <BirdSlot bird={hen} bloodlines={henBls} sex="hen" />
      </View>

      {/* Footer: date + chick count + notes */}
      <View style={styles.cardFooter}>
        <View style={styles.footerLeft}>
          <Ionicons name="calendar-outline" size={12} color={Colors.subText} />
          <Text style={styles.dateText}>{formatDateShort(batch.hatch_date)}</Text>
          {batch.notes ? (
            <Text style={styles.notesText} numberOfLines={1}>{batch.notes}</Text>
          ) : null}
        </View>
        <View style={styles.countBadge}>
          <Text style={styles.countNumber}>{batch.hatched_count}</Text>
          <Text style={styles.countLabel}>chicks</Text>
        </View>
      </View>
    </TouchableOpacity>
  )
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.background },
  header: { padding: 16, paddingBottom: 8 },
  headerTop: { flexDirection: 'row', alignItems: 'baseline', justifyContent: 'space-between' },
  title: { fontSize: 26, fontWeight: '800', color: Colors.text },
  count: { fontSize: 14, color: Colors.subText },
  list: { padding: 16, paddingTop: 8 },

  card: {
    backgroundColor: Colors.surface, borderRadius: 10, padding: 14,
    marginBottom: 8, borderWidth: 1, borderColor: Colors.border, gap: 10,
  },
  cardHeader: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  pairingCodeRow: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  pairingCode: { fontSize: 15, fontWeight: '700', color: Colors.text },

  birdsRow: { flexDirection: 'row', alignItems: 'flex-start', gap: 8 },
  timesSign: { fontSize: 15, color: Colors.subText, marginTop: 2 },

  birdSlot: { flex: 1, gap: 4 },
  birdIdRow: { flexDirection: 'row', alignItems: 'center', gap: 4, flexWrap: 'wrap' },
  birdBand: { fontSize: 14, fontWeight: '700', color: Colors.text },
  birdName: { fontSize: 12, color: Colors.subText },

  pillRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 4 },
  pill: {
    flexDirection: 'row', alignItems: 'center', gap: 3,
    backgroundColor: Colors.background,
    paddingHorizontal: 6, paddingVertical: 2,
    borderRadius: 4, maxWidth: 120,
  },
  pillDot: { width: 6, height: 6, borderRadius: 3 },
  pillText: { fontSize: 11, color: Colors.text, fontWeight: '500' },
  pillOverflow: {
    paddingHorizontal: 6, paddingVertical: 2,
    borderRadius: 4, backgroundColor: Colors.border,
  },
  pillOverflowText: { fontSize: 11, color: Colors.subText, fontWeight: '600' },

  cardFooter: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  footerLeft: { flexDirection: 'row', alignItems: 'center', gap: 4, flex: 1 },
  dateText: { fontSize: 12, color: Colors.subText },
  notesText: { fontSize: 12, color: Colors.subText, fontStyle: 'italic', flex: 1 },

  countBadge: { alignItems: 'center', minWidth: 44 },
  countNumber: { fontSize: 22, fontWeight: '800', color: Colors.accent },
  countLabel: { fontSize: 10, color: Colors.subText },

  fab: {
    position: 'absolute', bottom: 24, right: 20,
    width: 56, height: 56, borderRadius: 28,
    backgroundColor: Colors.accent, alignItems: 'center', justifyContent: 'center',
    shadowColor: '#000', shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.2, shadowRadius: 4, elevation: 5,
  },
})
