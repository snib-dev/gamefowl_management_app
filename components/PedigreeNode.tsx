import React from 'react'
import { StyleSheet, Text, TouchableOpacity, View } from 'react-native'
import { Ionicons } from '@expo/vector-icons'
import { PedigreeNodeData } from '../src/types/database'
import { Colors } from '../src/constants'
import { bpToLabel, getBloodlineColor } from '../src/utils/bloodlineFormatter'
import StageTag from './StageTag'

interface Props {
  node: PedigreeNodeData
  onPress: (birdId: string) => void
  isRoot?: boolean
}

export default function PedigreeNode({ node, onPress, isRoot = false }: Props) {
  const { bird, bloodlines } = node
  const sorted = [...bloodlines].sort((a, b) => b.percentage_bp - a.percentage_bp)
  const sexColor = bird.sex === 'cock' ? '#3B82F6' : '#EC4899'

  return (
    <TouchableOpacity
      style={[
        styles.node,
        isRoot ? styles.rootNode : { borderLeftColor: sexColor, borderLeftWidth: 3 },
      ]}
      onPress={() => onPress(bird.id)}
      activeOpacity={0.7}
    >
      <View style={styles.header}>
        <Ionicons
          name={bird.sex === 'cock' ? 'male' : 'female'}
          size={10}
          color={sexColor}
        />
        <Text style={styles.bandNumber} numberOfLines={1}>{bird.band_number}</Text>
      </View>
      {bird.name ? <Text style={styles.name} numberOfLines={1}>{bird.name}</Text> : null}
      <StageTag stage={bird.stage} small />
      {sorted.length > 0 && (
        <>
          {/* Proportional bloodline bar — all bloodlines shown */}
          <View style={styles.bloodlineBar}>
            {sorted.map((bl, i) => (
              <View
                key={i}
                style={[
                  styles.blSegment,
                  {
                    flex: bl.percentage_bp,
                    backgroundColor: getBloodlineColor(bl.bloodline_name),
                  },
                ]}
              />
            ))}
          </View>
          <Text style={styles.blLabel} numberOfLines={1}>
            {sorted[0].bloodline_name} {bpToLabel(sorted[0].percentage_bp)}
            {sorted.length > 1 ? ` +${sorted.length - 1}` : ''}
          </Text>
        </>
      )}
    </TouchableOpacity>
  )
}

const styles = StyleSheet.create({
  node: {
    width: 120,
    backgroundColor: Colors.surface,
    borderRadius: 8,
    padding: 8,
    borderWidth: 1,
    borderColor: Colors.border,
    gap: 3,
  },
  rootNode: {
    borderWidth: 2,
    borderColor: Colors.accent,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 3,
  },
  bandNumber: {
    fontSize: 12,
    fontWeight: '700',
    color: Colors.text,
    flex: 1,
  },
  name: {
    fontSize: 10,
    color: Colors.subText,
  },
  bloodlineBar: {
    flexDirection: 'row',
    height: 4,
    borderRadius: 2,
    overflow: 'hidden',
    gap: 1,
  },
  blSegment: {
    height: 4,
    borderRadius: 1,
    minWidth: 2,
  },
  blLabel: {
    fontSize: 9,
    color: Colors.subText,
  },
})
