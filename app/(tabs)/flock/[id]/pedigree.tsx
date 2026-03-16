import { SafeAreaView } from 'react-native-safe-area-context'
import React, { useCallback, useState } from 'react'
import { StyleSheet, Text, TouchableOpacity, View } from 'react-native'
import { router, useFocusEffect, useLocalSearchParams } from 'expo-router'
import { Ionicons } from '@expo/vector-icons'
import { Colors } from '../../../../src/constants'
import { Bird, BirdBloodline, PedigreeNodeData } from '../../../../src/types/database'
import { getBird } from '../../../../src/db/birdsRepo'
import { getBirdBloodlines } from '../../../../src/db/bloodlinesRepo'
import PedigreeChart from '../../../../components/PedigreeChart'
import LoadingSpinner from '../../../../components/LoadingSpinner'
import EmptyState from '../../../../components/EmptyState'

async function loadPedigree(birdId: string, depth = 4): Promise<PedigreeNodeData | null> {
  const bird = await getBird(birdId)
  if (!bird) return null
  const bloodlines = await getBirdBloodlines(birdId)
  const node: PedigreeNodeData = { bird, bloodlines }
  if (depth > 0) {
    if (bird.sire_id) {
      const sire = await loadPedigree(bird.sire_id, depth - 1)
      if (sire) node.sire = sire
    }
    if (bird.dam_id) {
      const dam = await loadPedigree(bird.dam_id, depth - 1)
      if (dam) node.dam = dam
    }
  }
  return node
}

export default function PedigreeScreen() {
  const { id } = useLocalSearchParams<{ id: string }>()
  const [pedigree, setPedigree] = useState<PedigreeNodeData | null>(null)
  const [isLoading, setIsLoading] = useState(true)

  useFocusEffect(
    useCallback(() => {
      if (id) load()
    }, [id])
  )

  async function load() {
    setIsLoading(true)
    try {
      const data = await loadPedigree(id)
      setPedigree(data)
    } catch (e) {
      console.error(e)
    } finally {
      setIsLoading(false)
    }
  }

  function handleNodePress(birdId: string) {
    if (birdId !== id) {
      router.push(`/(tabs)/flock/${birdId}`)
    }
  }

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.navBar}>
        <TouchableOpacity onPress={() => router.back()}>
          <Ionicons name="arrow-back" size={24} color={Colors.text} />
        </TouchableOpacity>
        <Text style={styles.navTitle}>Pedigree</Text>
        <View style={{ width: 24 }} />
      </View>

      {isLoading ? (
        <LoadingSpinner />
      ) : !pedigree ? (
        <EmptyState title="Bird not found" />
      ) : !pedigree.sire && !pedigree.dam ? (
        <EmptyState
          icon="git-network-outline"
          title="No ancestry recorded"
          subtitle="Assign sire and dam to this bird to build its pedigree."
        >
          <TouchableOpacity
            style={styles.editButton}
            onPress={() => router.push(`/(tabs)/flock/${id}/edit`)}
          >
            <Text style={styles.editButtonText}>Edit Bird</Text>
          </TouchableOpacity>
        </EmptyState>
      ) : (
        <View style={styles.chartWrapper}>
          <Text style={styles.hint}>Subject at top · Sire (Father) left · Dam (Mother) right · Tap any bird to view its profile</Text>
          <PedigreeChart root={pedigree} onNodePress={handleNodePress} />
        </View>
      )}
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
  chartWrapper: { flex: 1 },
  hint: { fontSize: 12, color: Colors.subText, textAlign: 'center', paddingVertical: 8 },
  editButton: {
    backgroundColor: Colors.accent,
    paddingHorizontal: 20,
    paddingVertical: 10,
    borderRadius: 8,
    marginTop: 8},
  editButtonText: { color: '#FFF', fontWeight: '700', fontSize: 14 }})
