import { SafeAreaView } from 'react-native-safe-area-context'
import React, { useCallback, useEffect, useState } from 'react'
import {
  FlatList,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native'
import { router, useFocusEffect } from 'expo-router'
import { Ionicons } from '@expo/vector-icons'
import { Colors } from '../../../src/constants'
import { Bird, BirdBloodline, BirdStage, BirdStatus } from '../../../src/types/database'
import { getBirds } from '../../../src/db/birdsRepo'
import { getMultipleBirdBloodlines } from '../../../src/db/bloodlinesRepo'
import { useFarm } from '../../../src/context/FarmContext'
import BirdCard from '../../../components/BirdCard'
import EmptyState from '../../../components/EmptyState'
import LoadingSpinner from '../../../components/LoadingSpinner'

type SexFilter = 'all' | 'cock' | 'hen'

export default function FlockScreen() {
  const { farm } = useFarm()
  const [birds, setBirds] = useState<Bird[]>([])
  const [bloodlines, setBloodlines] = useState<Record<string, BirdBloodline[]>>({})
  const [isLoading, setIsLoading] = useState(true)
  const [search, setSearch] = useState('')
  const [sexFilter, setSexFilter] = useState<SexFilter>('all')

  useFocusEffect(
    useCallback(() => {
      if (farm) loadBirds()
    }, [farm])
  )

  async function loadBirds() {
    if (!farm) return
    setIsLoading(true)
    try {
      const birdList = await getBirds(farm.id)
      setBirds(birdList)
      const bls = await getMultipleBirdBloodlines(birdList.map((b) => b.id))
      setBloodlines(bls)
    } catch (e) {
      console.error('Load birds error:', e)
    } finally {
      setIsLoading(false)
    }
  }

  const filtered = birds.filter((b) => {
    const matchesSex = sexFilter === 'all' || b.sex === sexFilter
    const q = search.toLowerCase()
    const matchesSearch =
      !q ||
      b.band_number.toLowerCase().includes(q) ||
      (b.name?.toLowerCase().includes(q) ?? false)
    return matchesSex && matchesSearch
  })

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <View style={styles.headerTop}>
          <Text style={styles.title}>My Flock</Text>
          <Text style={styles.count}>{birds.length} birds</Text>
        </View>
        <View style={styles.searchRow}>
          <View style={styles.searchBox}>
            <Ionicons name="search" size={16} color={Colors.subText} />
            <TextInput
              style={styles.searchInput}
              placeholder="Search by band or name..."
              placeholderTextColor={Colors.subText}
              value={search}
              onChangeText={setSearch}
            />
            {search.length > 0 && (
              <TouchableOpacity onPress={() => setSearch('')}>
                <Ionicons name="close-circle" size={16} color={Colors.subText} />
              </TouchableOpacity>
            )}
          </View>
        </View>
        <View style={styles.filterRow}>
          {(['all', 'cock', 'hen'] as SexFilter[]).map((f) => (
            <TouchableOpacity
              key={f}
              style={[styles.filterChip, sexFilter === f && styles.filterChipActive]}
              onPress={() => setSexFilter(f)}
            >
              <Text style={[styles.filterChipText, sexFilter === f && styles.filterChipTextActive]}>
                {f === 'all' ? 'All' : f === 'cock' ? 'Cocks' : 'Hens'}
              </Text>
            </TouchableOpacity>
          ))}
        </View>
      </View>

      {isLoading ? (
        <LoadingSpinner />
      ) : filtered.length === 0 ? (
        <EmptyState
          icon="list-outline"
          title={search ? 'No results found' : 'No birds yet'}
          subtitle={search ? 'Try a different search term.' : 'Tap + to add your first bird.'}
        />
      ) : (
        <FlatList
          data={filtered}
          keyExtractor={(b) => b.id}
          contentContainerStyle={styles.list}
          renderItem={({ item }) => (
            <BirdCard
              bird={item}
              bloodlines={bloodlines[item.id] ?? []}
              onPress={() => router.push(`/(tabs)/flock/${item.id}`)}
            />
          )}
        />
      )}

      <TouchableOpacity style={styles.fab} onPress={() => router.push('/(tabs)/flock/new')}>
        <Ionicons name="add" size={28} color="#FFF" />
      </TouchableOpacity>
    </SafeAreaView>
  )
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.background },
  header: {
    padding: 16,
    paddingBottom: 0,
    gap: 10},
  headerTop: {
    flexDirection: 'row',
    alignItems: 'baseline',
    justifyContent: 'space-between'},
  title: { fontSize: 26, fontWeight: '800', color: Colors.text },
  count: { fontSize: 14, color: Colors.subText },
  searchRow: {},
  searchBox: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.surface,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: Colors.border,
    paddingHorizontal: 12,
    paddingVertical: 8,
    gap: 8},
  searchInput: {
    flex: 1,
    fontSize: 15,
    color: Colors.text},
  filterRow: {
    flexDirection: 'row',
    gap: 8,
    paddingBottom: 8},
  filterChip: {
    paddingHorizontal: 14,
    paddingVertical: 6,
    borderRadius: 20,
    backgroundColor: Colors.surface,
    borderWidth: 1,
    borderColor: Colors.border},
  filterChipActive: {
    backgroundColor: Colors.accent,
    borderColor: Colors.accent},
  filterChipText: {
    fontSize: 13,
    fontWeight: '600',
    color: Colors.subText},
  filterChipTextActive: {
    color: '#FFF'},
  list: { padding: 16, paddingTop: 8 },
  fab: {
    position: 'absolute',
    bottom: 24,
    right: 20,
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: Colors.accent,
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.2,
    shadowRadius: 4,
    elevation: 5}})
