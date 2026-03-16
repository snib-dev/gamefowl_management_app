import React from 'react'
import { ScrollView, StyleSheet, Text, View } from 'react-native'
import { Ionicons } from '@expo/vector-icons'
import { PedigreeNodeData } from '../src/types/database'
import { Colors } from '../src/constants'
import PedigreeNode from './PedigreeNode'

interface Props {
  root: PedigreeNodeData
  onNodePress: (birdId: string) => void
}

interface ColProps {
  node: PedigreeNodeData | undefined
  depth: number
  maxDepth: number
  onNodePress: (birdId: string) => void
  isRoot?: boolean
}

const LINE = '#C8C4BE'

function EmptyNode() {
  return (
    <View style={styles.emptyNode}>
      <Text style={styles.emptyText}>Unknown</Text>
    </View>
  )
}

function PedigreeColumn({ node, depth, maxDepth, onNodePress, isRoot = false }: ColProps) {
  if (!node) {
    return <EmptyNode />
  }

  const showBranches = depth < maxDepth

  return (
    <View style={styles.col}>
      <PedigreeNode node={node} onPress={onNodePress} isRoot={isRoot} />

      {showBranches && (
        <View style={styles.connectorWrap}>
          {/* Vertical drop from node down to the T-junction */}
          <View style={styles.vLine} />

          {/* Branch row — borderTop on each half creates the continuous horizontal bar */}
          <View style={styles.branchRow}>
            {/* Sire (left) branch */}
            <View style={styles.branch}>
              {depth === 0 && (
                <View style={styles.branchLabelRow}>
                  <Ionicons name="male" size={9} color="#3B82F6" />
                  <Text style={[styles.branchLabel, { color: '#3B82F6' }]}>Sire (Father)</Text>
                </View>
              )}
              <View style={styles.vLine} />
              <PedigreeColumn
                node={node.sire}
                depth={depth + 1}
                maxDepth={maxDepth}
                onNodePress={onNodePress}
              />
            </View>

            {/* Dam (right) branch */}
            <View style={styles.branch}>
              {depth === 0 && (
                <View style={styles.branchLabelRow}>
                  <Ionicons name="female" size={9} color="#EC4899" />
                  <Text style={[styles.branchLabel, { color: '#EC4899' }]}>Dam (Mother)</Text>
                </View>
              )}
              <View style={styles.vLine} />
              <PedigreeColumn
                node={node.dam}
                depth={depth + 1}
                maxDepth={maxDepth}
                onNodePress={onNodePress}
              />
            </View>
          </View>
        </View>
      )}
    </View>
  )
}

export default function PedigreeChart({ root, onNodePress }: Props) {
  const hasParents = root.sire || root.dam
  const maxDepth = hasParents ? 3 : 0

  return (
    <ScrollView
      horizontal
      showsHorizontalScrollIndicator={false}
      contentContainerStyle={styles.hScroll}
      bounces={false}
    >
      <ScrollView showsVerticalScrollIndicator={false} bounces={false}>
        <View style={styles.container}>
          <PedigreeColumn
            node={root}
            depth={0}
            maxDepth={maxDepth}
            onNodePress={onNodePress}
            isRoot
          />
        </View>
      </ScrollView>
    </ScrollView>
  )
}

const styles = StyleSheet.create({
  hScroll: {
    flexGrow: 1,
  },
  container: {
    padding: 20,
    paddingBottom: 40,
  },

  // Column: centers the node and the connector below it
  col: {
    alignItems: 'center',
  },

  // Connector wrapper: centers the vLine and stretches to contain the branchRow
  connectorWrap: {
    alignItems: 'center',
    marginTop: 2,
  },

  // Short vertical line (node → T-junction, or T-junction → child node)
  vLine: {
    width: 1,
    height: 14,
    backgroundColor: LINE,
  },

  // Row containing sire and dam branches — no gap so the borderTop lines are continuous
  branchRow: {
    flexDirection: 'row',
  },

  // Each branch: borderTop creates the horizontal arm of the T-junction
  branch: {
    flex: 1,
    alignItems: 'center',
    borderTopWidth: 1,
    borderTopColor: LINE,
    paddingHorizontal: 6,
  },
  branchLabelRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 2,
    marginTop: 3,
    marginBottom: 1,
  },
  branchLabel: {
    fontSize: 9,
    fontWeight: '600',
    letterSpacing: 0.3,
  },

  // Empty placeholder for unknown ancestors
  emptyNode: {
    width: 120,
    paddingVertical: 10,
    paddingHorizontal: 8,
    backgroundColor: Colors.background,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: Colors.border,
    borderStyle: 'dashed',
    alignItems: 'center',
    justifyContent: 'center',
  },
  emptyText: {
    fontSize: 10,
    color: Colors.border,
    fontStyle: 'italic',
  },
})
