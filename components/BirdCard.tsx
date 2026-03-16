import React from 'react'
import { Image, StyleSheet, Text, TouchableOpacity, View } from 'react-native'
import { Ionicons } from '@expo/vector-icons'
import { Bird, BirdBloodline } from '../src/types/database'
import { Colors } from '../src/constants'
import { bpToLabel, getBloodlineColor } from '../src/utils/bloodlineFormatter'
import { calculateAge } from '../src/utils/date'
import StageTag from './StageTag'

interface Props {
  bird: Bird
  bloodlines: BirdBloodline[]
  onPress: () => void
}

export default function BirdCard({ bird, bloodlines, onPress }: Props) {
  const sorted = [...bloodlines].sort((a, b) => b.percentage_bp - a.percentage_bp)
  const visible = sorted.slice(0, 3)
  const overflow = sorted.length - visible.length

  return (
    <TouchableOpacity style={styles.card} onPress={onPress} activeOpacity={0.7}>
      <View style={styles.photoContainer}>
        {bird.photo_local_uri ? (
          <Image source={{ uri: bird.photo_local_uri }} style={styles.photo} />
        ) : (
          <View style={styles.photoPlaceholder}>
            <Ionicons
              name={bird.sex === 'cock' ? 'male' : 'female'}
              size={24}
              color={bird.sex === 'cock' ? '#3B82F6' : '#EC4899'}
            />
          </View>
        )}
      </View>
      <View style={styles.info}>
        <View style={styles.headerRow}>
          <Text style={styles.bandNumber}>{bird.band_number}</Text>
          <StageTag stage={bird.stage} small />
        </View>
        {bird.name ? <Text style={styles.name}>{bird.name}</Text> : null}
        <View style={styles.bloodlineBar}>
          {visible.map((bl) => (
            <View key={bl.bloodline_name} style={styles.bloodlinePill}>
              <View style={[styles.blDot, { backgroundColor: getBloodlineColor(bl.bloodline_name) }]} />
              <Text style={styles.blText} numberOfLines={1} ellipsizeMode="tail">{bl.bloodline_name} {bpToLabel(bl.percentage_bp)}</Text>
            </View>
          ))}
          {overflow > 0 && (
            <View style={styles.overflowPill}>
              <Text style={styles.overflowText}>+{overflow}</Text>
            </View>
          )}
          {bloodlines.length === 0 && (
            <Text style={styles.noBloodline}>No bloodline</Text>
          )}
        </View>
        <View style={styles.footer}>
          <Ionicons
            name={bird.sex === 'cock' ? 'male' : 'female'}
            size={12}
            color={bird.sex === 'cock' ? '#3B82F6' : '#EC4899'}
          />
          <Text style={styles.age}>{calculateAge(bird.birth_date)}</Text>
        </View>
      </View>
      <Ionicons name="chevron-forward" size={16} color={Colors.border} />
    </TouchableOpacity>
  )
}

const styles = StyleSheet.create({
  card: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.surface,
    borderRadius: 10,
    padding: 12,
    marginBottom: 8,
    borderWidth: 1,
    borderColor: Colors.border,
    gap: 12,
  },
  photoContainer: {
    width: 52,
    height: 52,
    borderRadius: 8,
    overflow: 'hidden',
    flexShrink: 0,
  },
  photo: {
    width: 52,
    height: 52,
  },
  photoPlaceholder: {
    width: 52,
    height: 52,
    backgroundColor: '#F5F4F0',
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 8,
  },
  info: {
    flex: 1,
    gap: 3,
  },
  headerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 8,
  },
  bandNumber: {
    fontSize: 15,
    fontWeight: '700',
    color: Colors.text,
  },
  name: {
    fontSize: 13,
    color: Colors.subText,
  },
  bloodlineBar: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 4,
    marginTop: 2,
  },
  bloodlinePill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 3,
    backgroundColor: '#F5F4F0',
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 4,
    maxWidth: 130,
  },
  blDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
  },
  blText: {
    fontSize: 11,
    color: Colors.text,
    fontWeight: '500',
  },
  overflowPill: {
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 4,
    backgroundColor: Colors.border,
  },
  overflowText: {
    fontSize: 11,
    color: Colors.subText,
    fontWeight: '600',
  },
  noBloodline: {
    fontSize: 11,
    color: Colors.subText,
    fontStyle: 'italic',
  },
  footer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    marginTop: 2,
  },
  age: {
    fontSize: 11,
    color: Colors.subText,
  },
})
