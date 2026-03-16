import React from 'react'
import { StyleSheet, Text, View } from 'react-native'
import { BirdStatus } from '../src/types/database'
import { STATUS_LABELS, STATUS_COLORS } from '../src/constants'

interface Props {
  status: BirdStatus
  small?: boolean
}

export default function StatusTag({ status, small = false }: Props) {
  return (
    <View style={[
      styles.tag,
      small && styles.small,
    ]}>
      <View style={[styles.dot, { backgroundColor: STATUS_COLORS[status] }]} />
      <Text style={[styles.text, small && styles.smallText]}>
        {STATUS_LABELS[status]}
      </Text>
    </View>
  )
}

const styles = StyleSheet.create({
  tag: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  small: {},
  dot: {
    width: 6,
    height: 6,
    borderRadius: 3,
  },
  text: {
    fontSize: 12,
    color: '#78716C',
    fontWeight: '500',
  },
  smallText: {
    fontSize: 10,
  },
})
