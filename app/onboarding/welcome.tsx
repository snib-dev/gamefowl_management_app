import { SafeAreaView } from 'react-native-safe-area-context'
import React from 'react'
import { Image, StyleSheet, Text, TouchableOpacity, View } from 'react-native'
import { router } from 'expo-router'
import { Ionicons } from '@expo/vector-icons'
import { Colors } from '../../src/constants'

export default function WelcomeScreen() {
  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.content}>
        <View style={styles.logoSection}>
          <View style={styles.logoCircle}>
            <Ionicons name="leaf" size={48} color={Colors.accent} />
          </View>
          <Text style={styles.appName}>Gamefowl Farm</Text>
          <Text style={styles.tagline}>Manage your flock with precision</Text>
        </View>

        <View style={styles.features}>
          <FeatureRow icon="egg-outline" label="Track your entire flock" />
          <FeatureRow icon="git-branch" label="Calculate bloodline genetics" />
          <FeatureRow icon="heart" label="Manage breeding pairings" />
          <FeatureRow icon="egg" label="Record hatch batches" />
          <FeatureRow icon="git-network" label="View pedigree charts" />
        </View>

        <View style={styles.buttons}>
          <TouchableOpacity
            style={styles.primaryButton}
            onPress={() => router.push('/onboarding/register')}
          >
            <Text style={styles.primaryButtonText}>Get Started</Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={styles.secondaryButton}
            onPress={() => router.push('/auth/login')}
          >
            <Text style={styles.secondaryButtonText}>I already have an account</Text>
          </TouchableOpacity>
        </View>
      </View>
    </SafeAreaView>
  )
}

function FeatureRow({ icon, label }: { icon: keyof typeof Ionicons.glyphMap; label: string }) {
  return (
    <View style={styles.featureRow}>
      <View style={styles.featureIcon}>
        <Ionicons name={icon} size={18} color={Colors.accent} />
      </View>
      <Text style={styles.featureLabel}>{label}</Text>
    </View>
  )
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.background},
  content: {
    flex: 1,
    paddingHorizontal: 24,
    paddingTop: 40,
    paddingBottom: 32,
    justifyContent: 'space-between'},
  logoSection: {
    alignItems: 'center',
    gap: 8},
  logoCircle: {
    width: 96,
    height: 96,
    borderRadius: 48,
    backgroundColor: Colors.accentLight,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 8},
  appName: {
    fontSize: 32,
    fontWeight: '800',
    color: Colors.text,
    letterSpacing: -0.5},
  tagline: {
    fontSize: 16,
    color: Colors.subText},
  features: {
    gap: 16,
    paddingVertical: 16},
  featureRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12},
  featureIcon: {
    width: 36,
    height: 36,
    borderRadius: 8,
    backgroundColor: Colors.accentLight,
    alignItems: 'center',
    justifyContent: 'center'},
  featureLabel: {
    fontSize: 16,
    color: Colors.text,
    fontWeight: '500'},
  buttons: {
    gap: 12},
  primaryButton: {
    backgroundColor: Colors.accent,
    paddingVertical: 16,
    borderRadius: 12,
    alignItems: 'center'},
  primaryButtonText: {
    color: '#FFFFFF',
    fontSize: 17,
    fontWeight: '700'},
  secondaryButton: {
    paddingVertical: 14,
    alignItems: 'center'},
  secondaryButtonText: {
    color: Colors.accent,
    fontSize: 15,
    fontWeight: '600'}})
