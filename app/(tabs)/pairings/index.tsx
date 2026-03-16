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
import { Bird, BirdBloodline, Pairing } from '../../../src/types/database'
import { getPairings } from '../../../src/db/pairingsRepo'
import { getBird } from '../../../src/db/birdsRepo'
import { getBirdBloodlines } from '../../../src/db/bloodlinesRepo'
import { bpToLabel, getBloodlineColor } from '../../../src/utils/bloodlineFormatter'
import { useFarm } from '../../../src/context/FarmContext'
import { formatDateShort } from '../../../src/utils/date'
import EmptyState from '../../../components/EmptyState'
import LoadingSpinner from '../../../components/LoadingSpinner'

interface PairingWithBirds {
  pairing: Pairing
  cock: Bird | null
  hen: Bird | null
  cockBls: BirdBloodline[]
  henBls: BirdBloodline[]
}

export default function PairingsScreen() {
  const { farm } = useFarm()
  const [pairings, setPairings] = useState<PairingWithBirds[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [activeFilter, setActiveFilter] = useState<'all' | 'active' | 'closed'>('all')

  useFocusEffect(useCallback(() => { if (farm) load() }, [farm]))

  async function load() {
    if (!farm) return
    setIsLoading(true)
    try {
      const list = await getPairings(farm.id)
      const withBirds = await Promise.all(
        list.map(async (p) => {
          const cock = p.broodcock_id ? await getBird(p.broodcock_id) : null
          const hen = p.broodhen_id ? await getBird(p.broodhen_id) : null
          const [cockBls, henBls] = await Promise.all([
            cock ? getBirdBloodlines(cock.id) : Promise.resolve([]),
            hen ? getBirdBloodlines(hen.id) : Promise.resolve([]),
          ])
          return { pairing: p, cock, hen, cockBls, henBls }
        })
      )
      setPairings(withBirds)
    } finally {
      setIsLoading(false)
    }
  }

  const filtered = pairings.filter((p) =>
    activeFilter === 'all' || p.pairing.status === activeFilter
  )

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <View style={styles.headerTop}>
          <Text style={styles.title}>Pairings</Text>
          <Text style={styles.count}>{pairings.length} total</Text>
        </View>
        <View style={styles.filterRow}>
          {(['all', 'active', 'closed'] as const).map((f) => (
            <TouchableOpacity
              key={f}
              style={[styles.filterChip, activeFilter === f && styles.filterChipActive]}
              onPress={() => setActiveFilter(f)}
            >
              <Text style={[styles.filterChipText, activeFilter === f && styles.filterChipTextActive]}>
                {f.charAt(0).toUpperCase() + f.slice(1)}
              </Text>
            </TouchableOpacity>
          ))}
        </View>
      </View>

      {isLoading ? (
        <LoadingSpinner />
      ) : filtered.length === 0 ? (
        <EmptyState
          icon="heart-outline"
          title="No pairings yet"
          subtitle="Tap + to create your first breeding pairing."
        />
      ) : (
        <FlatList
          data={filtered}
          keyExtractor={(item) => item.pairing.id}
          contentContainerStyle={styles.list}
          renderItem={({ item }) => (
            <PairingCard
              item={item}
              onPress={() => router.push(`/(tabs)/pairings/${item.pairing.id}`)}
            />
          )}
        />
      )}

      <TouchableOpacity style={styles.fab} onPress={() => router.push('/(tabs)/pairings/new')}>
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

function PairingCard({ item, onPress }: { item: PairingWithBirds; onPress: () => void }) {
  const { pairing, cock, hen, cockBls, henBls } = item
  const isActive = pairing.status === 'active'
  return (
    <TouchableOpacity style={styles.card} onPress={onPress} activeOpacity={0.7}>
      {/* Header: code + status + chevron */}
      <View style={styles.cardHeader}>
        <Text style={styles.pairingCode}>{pairing.pairing_code}</Text>
        <View style={styles.cardHeaderRight}>
          <View style={[styles.statusBadge, isActive ? styles.activeBadge : styles.closedBadge]}>
            <Text style={[styles.statusText, isActive ? styles.activeText : styles.closedText]}>
              {isActive ? 'Active' : 'Closed'}
            </Text>
          </View>
          <Ionicons name="chevron-forward" size={14} color={Colors.border} />
        </View>
      </View>

      {/* Birds: sire left, dam right */}
      <View style={styles.birdsRow}>
        <BirdSlot bird={cock} bloodlines={cockBls} sex="cock" />
        <Text style={styles.timesSign}>×</Text>
        <BirdSlot bird={hen} bloodlines={henBls} sex="hen" />
      </View>

      {/* Footer: date */}
      <View style={styles.cardFooter}>
        <Ionicons name="calendar-outline" size={12} color={Colors.subText} />
        <Text style={styles.dateText}>{formatDateShort(pairing.pairing_date)}</Text>
      </View>
    </TouchableOpacity>
  )
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.background },
  header: { padding: 16, paddingBottom: 0, gap: 10 },
  headerTop: { flexDirection: 'row', alignItems: 'baseline', justifyContent: 'space-between' },
  title: { fontSize: 26, fontWeight: '800', color: Colors.text },
  count: { fontSize: 14, color: Colors.subText },
  filterRow: { flexDirection: 'row', gap: 8, paddingBottom: 8 },
  filterChip: {
    paddingHorizontal: 14, paddingVertical: 6,
    borderRadius: 20, backgroundColor: Colors.surface,
    borderWidth: 1, borderColor: Colors.border,
  },
  filterChipActive: { backgroundColor: Colors.accent, borderColor: Colors.accent },
  filterChipText: { fontSize: 13, fontWeight: '600', color: Colors.subText },
  filterChipTextActive: { color: '#FFF' },
  list: { padding: 16, paddingTop: 8 },

  card: {
    backgroundColor: Colors.surface, borderRadius: 10, padding: 14,
    marginBottom: 8, borderWidth: 1, borderColor: Colors.border, gap: 10,
  },
  cardHeader: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  pairingCode: { fontSize: 16, fontWeight: '700', color: Colors.text },
  cardHeaderRight: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  statusBadge: { paddingHorizontal: 8, paddingVertical: 3, borderRadius: 4 },
  activeBadge: { backgroundColor: '#DCFCE7' },
  closedBadge: { backgroundColor: '#F3F4F6' },
  statusText: { fontSize: 11, fontWeight: '600' },
  activeText: { color: Colors.success },
  closedText: { color: Colors.subText },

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

  cardFooter: { flexDirection: 'row', alignItems: 'center', gap: 4 },
  dateText: { fontSize: 12, color: Colors.subText },

  fab: {
    position: 'absolute', bottom: 24, right: 20,
    width: 56, height: 56, borderRadius: 28,
    backgroundColor: Colors.accent, alignItems: 'center', justifyContent: 'center',
    shadowColor: '#000', shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.2, shadowRadius: 4, elevation: 5,
  },
})
