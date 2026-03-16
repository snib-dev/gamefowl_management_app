import React from 'react'
import { StyleSheet, Text, View } from 'react-native'
import { BirdBloodline } from '../src/types/database'
import { bpToLabel, getBloodlineColor } from '../src/utils/bloodlineFormatter'

interface Props {
  bloodlines: BirdBloodline[]
  height?: number
  showLabels?: boolean
}

export default function BloodlineBar({ bloodlines, height = 20, showLabels = true }: Props) {
  if (bloodlines.length === 0) {
    return (
      <View style={[styles.emptyBar, { height }]}>
        <Text style={styles.emptyText}>No bloodline data</Text>
      </View>
    )
  }

  const sorted = [...bloodlines].sort((a, b) => b.percentage_bp - a.percentage_bp)
  const total = sorted.reduce((s, b) => s + b.percentage_bp, 0)

  return (
    <View style={styles.wrapper}>
      <View style={[styles.bar, { height }]}>
        {sorted.map((bl, i) => {
          const pct = (bl.percentage_bp / total) * 100
          const color = getBloodlineColor(bl.bloodline_name)
          return (
            <View
              key={bl.id ?? `${bl.bloodline_name}-${i}`}
              style={[
                styles.segment,
                {
                  width: `${pct}%`,
                  backgroundColor: color,
                  borderTopLeftRadius: i === 0 ? 4 : 0,
                  borderBottomLeftRadius: i === 0 ? 4 : 0,
                  borderTopRightRadius: i === sorted.length - 1 ? 4 : 0,
                  borderBottomRightRadius: i === sorted.length - 1 ? 4 : 0,
                },
              ]}
            />
          )
        })}
      </View>
      {showLabels && (
        <View style={styles.labels}>
          {sorted.map((bl, i) => {
            const color = getBloodlineColor(bl.bloodline_name)
            return (
              <View key={`label-${bl.id ?? i}`} style={styles.labelItem}>
                <View style={[styles.labelDot, { backgroundColor: color }]} />
                <Text style={styles.labelText} numberOfLines={1}>
                  {bl.bloodline_name} {bpToLabel(bl.percentage_bp)}
                </Text>
              </View>
            )
          })}
        </View>
      )}
    </View>
  )
}

const styles = StyleSheet.create({
  wrapper: {
    gap: 6,
  },
  bar: {
    flexDirection: 'row',
    borderRadius: 4,
    overflow: 'hidden',
  },
  segment: {
    height: '100%',
  },
  emptyBar: {
    backgroundColor: '#E7E5E4',
    borderRadius: 4,
    alignItems: 'center',
    justifyContent: 'center',
  },
  emptyText: {
    fontSize: 11,
    color: '#78716C',
  },
  labels: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  labelItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  labelDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
  },
  labelText: {
    fontSize: 12,
    color: '#1C1917',
    fontWeight: '500',
  },
})
