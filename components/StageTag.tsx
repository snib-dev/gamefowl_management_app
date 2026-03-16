import React from 'react'
import { StyleSheet, Text, View } from 'react-native'
import { BirdStage } from '../src/types/database'
import { STAGE_LABELS, STAGE_COLORS, STAGE_TEXT_COLORS } from '../src/constants'

interface Props {
  stage: BirdStage
  small?: boolean
}

export default function StageTag({ stage, small = false }: Props) {
  return (
    <View style={[
      styles.tag,
      { backgroundColor: STAGE_COLORS[stage] },
      small && styles.small,
    ]}>
      <Text style={[
        styles.text,
        { color: STAGE_TEXT_COLORS[stage] },
        small && styles.smallText,
      ]}>
        {STAGE_LABELS[stage]}
      </Text>
    </View>
  )
}

const styles = StyleSheet.create({
  tag: {
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 4,
    alignSelf: 'flex-start',
  },
  small: {
    paddingHorizontal: 6,
    paddingVertical: 2,
  },
  text: {
    fontSize: 12,
    fontWeight: '600',
  },
  smallText: {
    fontSize: 10,
  },
})
