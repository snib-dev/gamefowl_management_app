import { SafeAreaView } from 'react-native-safe-area-context'
import React, { useCallback, useState } from 'react'
import {
  Alert,
  Image,
  RefreshControl,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native'
import { router, useFocusEffect, useLocalSearchParams } from 'expo-router'
import { Ionicons } from '@expo/vector-icons'
import { Colors } from '../../../../src/constants'
import { Bird, BirdBloodline } from '../../../../src/types/database'
import { getBird, deleteBird } from '../../../../src/db/birdsRepo'
import { getBirdBloodlines } from '../../../../src/db/bloodlinesRepo'
import { formatDate, calculateAge } from '../../../../src/utils/date'
import BloodlineBar from '../../../../components/BloodlineBar'
import StageTag from '../../../../components/StageTag'
import StatusTag from '../../../../components/StatusTag'
import LoadingSpinner from '../../../../components/LoadingSpinner'

export default function BirdProfileScreen() {
  const { id } = useLocalSearchParams<{ id: string }>()
  const [bird, setBird] = useState<Bird | null>(null)
  const [bloodlines, setBloodlines] = useState<BirdBloodline[]>([])
  const [sireBird, setSireBird] = useState<Bird | null>(null)
  const [damBird, setDamBird] = useState<Bird | null>(null)
  const [isLoading, setIsLoading] = useState(true)
  const [refreshing, setRefreshing] = useState(false)

  useFocusEffect(
    useCallback(() => {
      if (id) load()
    }, [id])
  )

  async function load() {
    if (!id) return
    setIsLoading(true)
    try {
      const b = await getBird(id)
      setBird(b)
      if (b) {
        const bls = await getBirdBloodlines(id)
        setBloodlines(bls)
        if (b.sire_id) setSireBird(await getBird(b.sire_id))
        if (b.dam_id) setDamBird(await getBird(b.dam_id))
      }
    } catch (e) {
      console.error(e)
    } finally {
      setIsLoading(false)
    }
  }

  async function handleDelete() {
    if (!bird) return
    Alert.alert(
      'Delete Bird',
      `Are you sure you want to delete ${bird.band_number}? This cannot be undone.`,
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete',
          style: 'destructive',
          onPress: async () => {
            await deleteBird(bird.id)
            router.back()
          }},
      ]
    )
  }

  if (isLoading) return <LoadingSpinner fullScreen />
  if (!bird) return (
    <SafeAreaView style={styles.container}>
      <View style={styles.center}>
        <Text style={styles.notFound}>Bird not found</Text>
        <TouchableOpacity onPress={() => router.back()}><Text style={styles.back}>Go back</Text></TouchableOpacity>
      </View>
    </SafeAreaView>
  )

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.navBar}>
        <TouchableOpacity onPress={() => router.back()}>
          <Ionicons name="arrow-back" size={24} color={Colors.text} />
        </TouchableOpacity>
        <Text style={styles.navTitle} numberOfLines={1}>{bird.band_number}</Text>
        <TouchableOpacity onPress={() => router.push(`/(tabs)/flock/${id}/edit`)}>
          <Ionicons name="create-outline" size={24} color={Colors.accent} />
        </TouchableOpacity>
      </View>

      <ScrollView
        contentContainerStyle={styles.scroll}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={() => { setRefreshing(true); load().finally(() => setRefreshing(false)) }} />}
      >
        {/* Hero */}
        <View style={styles.hero}>
          {bird.photo_local_uri ? (
            <Image source={{ uri: bird.photo_local_uri }} style={styles.photo} />
          ) : (
            <View style={styles.photoPlaceholder}>
              <Ionicons
                name={bird.sex === 'cock' ? 'male' : 'female'}
                size={48}
                color={bird.sex === 'cock' ? '#3B82F6' : '#EC4899'}
              />
            </View>
          )}
          <Text style={styles.bandNumber}>{bird.band_number}</Text>
          {bird.name && <Text style={styles.name}>{bird.name}</Text>}
          <View style={styles.tagRow}>
            <StageTag stage={bird.stage} />
            <StatusTag status={bird.status} />
            <View style={styles.sexBadge}>
              <Ionicons
                name={bird.sex === 'cock' ? 'male' : 'female'}
                size={12}
                color={bird.sex === 'cock' ? '#3B82F6' : '#EC4899'}
              />
              <Text style={styles.sexText}>{bird.sex === 'cock' ? 'Cock' : 'Hen'}</Text>
            </View>
          </View>
        </View>

        {/* Bloodline */}
        <View style={styles.card}>
          <Text style={styles.cardTitle}>Bloodline</Text>
          <BloodlineBar bloodlines={bloodlines} height={24} showLabels />
        </View>

        {/* Details */}
        <View style={styles.card}>
          <Text style={styles.cardTitle}>Details</Text>
          <DetailRow label="Band #" value={bird.band_number} />
          <DetailRow label="Birth Date" value={formatDate(bird.birth_date)} />
          <DetailRow label="Age" value={calculateAge(bird.birth_date)} />
          <DetailRow label="Leg Color" value={bird.leg_color ?? '—'} />
          <DetailRow label="Origin" value={bird.origin_type === 'bred' ? 'Bred' : 'Acquired'} />
        </View>

        {/* Parents */}
        {(sireBird || damBird) && (
          <View style={styles.card}>
            <Text style={styles.cardTitle}>Parents</Text>
            {sireBird && (
              <TouchableOpacity
                style={styles.parentRow}
                onPress={() => router.push(`/(tabs)/flock/${sireBird.id}`)}
              >
                <View style={styles.parentLabel}>
                  <Ionicons name="male" size={12} color="#3B82F6" />
                  <Text style={styles.parentRole}>Sire</Text>
                </View>
                <Text style={styles.parentBand}>{sireBird.band_number}</Text>
                {sireBird.name && <Text style={styles.parentName}>{sireBird.name}</Text>}
                <Ionicons name="chevron-forward" size={14} color={Colors.border} />
              </TouchableOpacity>
            )}
            {damBird && (
              <TouchableOpacity
                style={styles.parentRow}
                onPress={() => router.push(`/(tabs)/flock/${damBird.id}`)}
              >
                <View style={styles.parentLabel}>
                  <Ionicons name="female" size={12} color="#EC4899" />
                  <Text style={styles.parentRole}>Dam</Text>
                </View>
                <Text style={styles.parentBand}>{damBird.band_number}</Text>
                {damBird.name && <Text style={styles.parentName}>{damBird.name}</Text>}
                <Ionicons name="chevron-forward" size={14} color={Colors.border} />
              </TouchableOpacity>
            )}
          </View>
        )}

        {/* Origin Details */}
        {(bird.breeder_name || bird.source_farm || bird.acquisition_date ||
          bird.acquisition_method || bird.breeder_contact || bird.purchase_price || bird.origin_notes) && (
          <View style={styles.card}>
            <Text style={styles.cardTitle}>Origin Details</Text>
            {bird.breeder_name && <DetailRow label="Breeder" value={bird.breeder_name} />}
            {bird.breeder_contact && <DetailRow label="Contact" value={bird.breeder_contact} />}
            {bird.source_farm && <DetailRow label="Source Farm" value={bird.source_farm} />}
            {bird.acquisition_date && <DetailRow label="Acquired On" value={formatDate(bird.acquisition_date)} />}
            {bird.acquisition_method && <DetailRow label="Method" value={bird.acquisition_method} />}
            {bird.purchase_price && <DetailRow label="Price" value={bird.purchase_price} />}
            {bird.origin_notes && (
              <View style={detailStyles.noteRow}>
                <Text style={detailStyles.label}>Notes</Text>
                <Text style={detailStyles.noteValue}>{bird.origin_notes}</Text>
              </View>
            )}
          </View>
        )}

        {/* Notes */}
        {bird.notes && (
          <View style={styles.card}>
            <Text style={styles.cardTitle}>Notes</Text>
            <Text style={styles.notes}>{bird.notes}</Text>
          </View>
        )}

        {/* Actions */}
        <View style={styles.actions}>
          <TouchableOpacity
            style={styles.actionButton}
            onPress={() => router.push(`/(tabs)/flock/${id}/pedigree`)}
          >
            <Ionicons name="git-network-outline" size={18} color={Colors.text} />
            <Text style={styles.actionText}>View Pedigree</Text>
          </TouchableOpacity>
          <TouchableOpacity style={[styles.actionButton, styles.dangerButton]} onPress={handleDelete}>
            <Ionicons name="trash-outline" size={18} color={Colors.danger} />
            <Text style={[styles.actionText, styles.dangerText]}>Delete Bird</Text>
          </TouchableOpacity>
        </View>
      </ScrollView>
    </SafeAreaView>
  )
}

function DetailRow({ label, value }: { label: string; value: string }) {
  return (
    <View style={detailStyles.row}>
      <Text style={detailStyles.label}>{label}</Text>
      <Text style={detailStyles.value}>{value}</Text>
    </View>
  )
}

const detailStyles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 8,
    borderBottomWidth: 1,
    borderBottomColor: Colors.border},
  label: { fontSize: 14, color: Colors.subText },
  value: { fontSize: 14, fontWeight: '600', color: Colors.text },
  noteRow: {
    paddingVertical: 8,
    borderBottomWidth: 1,
    borderBottomColor: Colors.border,
    gap: 4,
  },
  noteValue: { fontSize: 14, color: Colors.text, lineHeight: 20 },
})

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.background },
  center: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: 12 },
  notFound: { fontSize: 18, color: Colors.subText },
  back: { fontSize: 15, color: Colors.accent, fontWeight: '600' },
  navBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: Colors.border,
    backgroundColor: Colors.surface},
  navTitle: { fontSize: 17, fontWeight: '700', color: Colors.text, flex: 1, textAlign: 'center', marginHorizontal: 8 },
  scroll: { padding: 16, gap: 12 },
  hero: {
    alignItems: 'center',
    backgroundColor: Colors.surface,
    borderRadius: 12,
    padding: 20,
    gap: 8,
    borderWidth: 1,
    borderColor: Colors.border},
  photo: { width: 96, height: 96, borderRadius: 48, marginBottom: 4 },
  photoPlaceholder: {
    width: 96,
    height: 96,
    borderRadius: 48,
    backgroundColor: Colors.background,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 4},
  bandNumber: { fontSize: 24, fontWeight: '800', color: Colors.text },
  name: { fontSize: 16, color: Colors.subText },
  tagRow: { flexDirection: 'row', gap: 8, alignItems: 'center', flexWrap: 'wrap', justifyContent: 'center' },
  sexBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 3,
    backgroundColor: Colors.background,
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 4},
  sexText: { fontSize: 12, fontWeight: '600', color: Colors.text },
  card: {
    backgroundColor: Colors.surface,
    borderRadius: 12,
    padding: 16,
    gap: 12,
    borderWidth: 1,
    borderColor: Colors.border},
  cardTitle: { fontSize: 15, fontWeight: '700', color: Colors.text },
  parentRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    paddingVertical: 8,
    borderBottomWidth: 1,
    borderBottomColor: Colors.border},
  parentLabel: { flexDirection: 'row', alignItems: 'center', gap: 3, width: 44 },
  parentRole: { fontSize: 12, color: Colors.subText },
  parentBand: { flex: 1, fontSize: 14, fontWeight: '600', color: Colors.text },
  parentName: { fontSize: 13, color: Colors.subText },
  notes: { fontSize: 14, color: Colors.text, lineHeight: 20 },
  actions: { gap: 8 },
  actionButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    backgroundColor: Colors.surface,
    borderRadius: 10,
    padding: 14,
    borderWidth: 1,
    borderColor: Colors.border},
  dangerButton: { borderColor: '#FCA5A5' },
  actionText: { fontSize: 15, fontWeight: '600', color: Colors.text },
  dangerText: { color: Colors.danger }})
