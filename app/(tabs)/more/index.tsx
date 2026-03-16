import { SafeAreaView } from 'react-native-safe-area-context'
import React, { useState } from 'react'
import {
  Alert,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native'
import { router } from 'expo-router'
import { Ionicons } from '@expo/vector-icons'
import { Colors } from '../../../src/constants'
import { useAuth } from '../../../src/context/AuthContext'
import { useFarm } from '../../../src/context/FarmContext'
import { updateFarm } from '../../../src/db/farmsRepo'
import { clearAllFarmData, seedDemoData } from '../../../src/utils/seedData'

const TIER_LABELS = {
  free: 'Free',
  breeder: 'Breeder',
  gamefarm: 'Game Farm'}

const TIER_COLORS = {
  free: Colors.subText,
  breeder: '#1D4ED8',
  gamefarm: Colors.accent}

export default function MoreScreen() {
  const { user, logout } = useAuth()
  const { farm, refreshFarm } = useFarm()
  const [editingFarm, setEditingFarm] = useState(false)
  const [isSeeding, setIsSeeding] = useState(false)
  const [farmName, setFarmName] = useState(farm?.name ?? '')
  const [farmLocation, setFarmLocation] = useState(farm?.location ?? '')
  const [farmDesc, setFarmDesc] = useState(farm?.description ?? '')
  const [isSaving, setIsSaving] = useState(false)

  async function handleSaveFarm() {
    if (!farm || !farmName.trim()) return
    setIsSaving(true)
    try {
      await updateFarm(farm.id, {
        name: farmName.trim(),
        location: farmLocation.trim() || null,
        description: farmDesc.trim() || null})
      await refreshFarm()
      setEditingFarm(false)
    } catch (e: any) {
      Alert.alert('Error', e?.message ?? 'Could not update farm.')
    } finally {
      setIsSaving(false)
    }
  }

  function handleLoadDemo() {
    if (!user || !farm) return
    Alert.alert(
      'Load Demo Data',
      'This will delete all current flock data and replace it with multi-generation demo birds. Continue?',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Load Demo',
          style: 'destructive',
          onPress: async () => {
            setIsSeeding(true)
            try {
              await clearAllFarmData(farm.id)
              await seedDemoData({ userId: user.id, farmId: farm.id })
              Alert.alert('Done', '3-generation demo data loaded! Browse the Flock, Pairings, and Hatches tabs.')
            } catch (e: any) {
              Alert.alert('Error', e?.message ?? 'Could not load demo data.')
            } finally {
              setIsSeeding(false)
            }
          },
        },
      ]
    )
  }

  function handleClearData() {
    if (!farm) return
    Alert.alert(
      'Clear All Data',
      'This will permanently delete all birds, pairings, and hatches. This cannot be undone.',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Clear All',
          style: 'destructive',
          onPress: async () => {
            try {
              await clearAllFarmData(farm.id)
              Alert.alert('Done', 'All flock data has been cleared.')
            } catch (e: any) {
              Alert.alert('Error', e?.message ?? 'Could not clear data.')
            }
          },
        },
      ]
    )
  }

  function handleLogout() {
    Alert.alert('Sign Out', 'Are you sure you want to sign out?', [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Sign Out',
        style: 'destructive',
        onPress: async () => {
          await logout()
          router.replace('/onboarding/welcome')
        }},
    ])
  }

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>More</Text>
      </View>
      <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : 'height'} style={{ flex: 1 }}>
        <ScrollView contentContainerStyle={styles.scroll}>

          {/* Account Section */}
          <View style={styles.section}>
            <Text style={styles.sectionLabel}>Account</Text>
            <View style={styles.card}>
              <View style={styles.accountRow}>
                <View style={styles.avatar}>
                  <Text style={styles.avatarLetter}>
                    {user?.display_name?.charAt(0).toUpperCase() ?? '?'}
                  </Text>
                </View>
                <View style={{ flex: 1 }}>
                  <Text style={styles.accountName}>{user?.display_name}</Text>
                  <Text style={styles.accountEmail}>{user?.email}</Text>
                </View>
                <View style={[styles.tierBadge, { borderColor: TIER_COLORS[user?.subscription_tier ?? 'free'] }]}>
                  <Text style={[styles.tierText, { color: TIER_COLORS[user?.subscription_tier ?? 'free'] }]}>
                    {TIER_LABELS[user?.subscription_tier ?? 'free']}
                  </Text>
                </View>
              </View>
            </View>
          </View>

          {/* Farm Section */}
          <View style={styles.section}>
            <View style={styles.sectionHeaderRow}>
              <Text style={styles.sectionLabel}>Farm</Text>
              {!editingFarm && (
                <TouchableOpacity onPress={() => {
                  setFarmName(farm?.name ?? '')
                  setFarmLocation(farm?.location ?? '')
                  setFarmDesc(farm?.description ?? '')
                  setEditingFarm(true)
                }}>
                  <Text style={styles.editLink}>Edit</Text>
                </TouchableOpacity>
              )}
            </View>
            <View style={styles.card}>
              {editingFarm ? (
                <View style={styles.farmEditForm}>
                  <View style={styles.field}>
                    <Text style={styles.fieldLabel}>Farm Name *</Text>
                    <TextInput
                      style={styles.input}
                      value={farmName}
                      onChangeText={setFarmName}
                      autoCapitalize="words"
                    />
                  </View>
                  <View style={styles.field}>
                    <Text style={styles.fieldLabel}>Location</Text>
                    <TextInput
                      style={styles.input}
                      value={farmLocation}
                      onChangeText={setFarmLocation}
                      autoCapitalize="words"
                    />
                  </View>
                  <View style={styles.field}>
                    <Text style={styles.fieldLabel}>Description</Text>
                    <TextInput
                      style={[styles.input, styles.textArea]}
                      value={farmDesc}
                      onChangeText={setFarmDesc}
                      multiline
                      numberOfLines={3}
                      textAlignVertical="top"
                    />
                  </View>
                  <View style={styles.farmEditButtons}>
                    <TouchableOpacity
                      style={styles.cancelBtn}
                      onPress={() => setEditingFarm(false)}
                    >
                      <Text style={styles.cancelText}>Cancel</Text>
                    </TouchableOpacity>
                    <TouchableOpacity
                      style={[styles.saveBtn, isSaving && { opacity: 0.6 }]}
                      onPress={handleSaveFarm}
                      disabled={isSaving}
                    >
                      <Text style={styles.saveText}>{isSaving ? 'Saving...' : 'Save'}</Text>
                    </TouchableOpacity>
                  </View>
                </View>
              ) : (
                <View style={styles.farmInfo}>
                  <View style={styles.farmIconRow}>
                    <View style={styles.farmIcon}>
                      <Ionicons name="home" size={20} color={Colors.accent} />
                    </View>
                    <View>
                      <Text style={styles.farmName}>{farm?.name ?? 'No farm set up'}</Text>
                      {farm?.location && <Text style={styles.farmLocation}>{farm.location}</Text>}
                    </View>
                  </View>
                  {farm?.description && (
                    <Text style={styles.farmDesc}>{farm.description}</Text>
                  )}
                </View>
              )}
            </View>
          </View>

          {/* About Section */}
          <View style={styles.section}>
            <Text style={styles.sectionLabel}>About</Text>
            <View style={styles.card}>
              <MenuRow icon="information-circle-outline" label="App Version" value="1.0.0" />
              <MenuRow icon="shield-checkmark-outline" label="Data Storage" value="Local (SQLite)" />
              <MenuRow icon="cloud-outline" label="Cloud Sync" value="Coming Soon" />
            </View>
          </View>

          {/* Developer Tools */}
          <View style={styles.section}>
            <Text style={styles.sectionLabel}>Developer</Text>
            <View style={styles.card}>
              <TouchableOpacity
                style={styles.devRow}
                onPress={handleLoadDemo}
                disabled={isSeeding}
              >
                <Ionicons name="flask-outline" size={18} color={Colors.accent} />
                <Text style={[styles.devRowText, { color: Colors.accent }]}>
                  {isSeeding ? 'Loading...' : 'Load Demo Data'}
                </Text>
              </TouchableOpacity>
              <TouchableOpacity style={[styles.devRow, styles.devRowLast]} onPress={handleClearData}>
                <Ionicons name="trash-outline" size={18} color={Colors.danger} />
                <Text style={[styles.devRowText, { color: Colors.danger }]}>Clear All Flock Data</Text>
              </TouchableOpacity>
            </View>
          </View>

          {/* Danger Zone */}
          <View style={styles.section}>
            <TouchableOpacity style={styles.logoutBtn} onPress={handleLogout}>
              <Ionicons name="log-out-outline" size={18} color={Colors.danger} />
              <Text style={styles.logoutText}>Sign Out</Text>
            </TouchableOpacity>
          </View>

          <View style={{ height: 40 }} />
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  )
}

function MenuRow({ icon, label, value }: { icon: keyof typeof Ionicons.glyphMap; label: string; value?: string }) {
  return (
    <View style={menuRowStyles.row}>
      <Ionicons name={icon} size={18} color={Colors.subText} />
      <Text style={menuRowStyles.label}>{label}</Text>
      {value && <Text style={menuRowStyles.value}>{value}</Text>}
    </View>
  )
}

const menuRowStyles = StyleSheet.create({
  row: {
    flexDirection: 'row', alignItems: 'center', gap: 12,
    paddingVertical: 12, borderBottomWidth: 1, borderBottomColor: Colors.border},
  label: { flex: 1, fontSize: 15, color: Colors.text },
  value: { fontSize: 13, color: Colors.subText }})

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.background },
  header: { padding: 16, paddingBottom: 8 },
  title: { fontSize: 26, fontWeight: '800', color: Colors.text },
  scroll: { padding: 16, gap: 4 },
  section: { marginBottom: 16 },
  sectionLabel: { fontSize: 12, fontWeight: '700', color: Colors.subText, textTransform: 'uppercase', letterSpacing: 0.8, marginBottom: 8, marginLeft: 4 },
  sectionHeaderRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: 8 },
  editLink: { fontSize: 14, color: Colors.accent, fontWeight: '600' },
  card: {
    backgroundColor: Colors.surface, borderRadius: 12,
    borderWidth: 1, borderColor: Colors.border, overflow: 'hidden'},
  accountRow: {
    flexDirection: 'row', alignItems: 'center', gap: 12, padding: 16},
  avatar: {
    width: 44, height: 44, borderRadius: 22,
    backgroundColor: Colors.accent, alignItems: 'center', justifyContent: 'center'},
  avatarLetter: { fontSize: 20, fontWeight: '800', color: '#FFF' },
  accountName: { fontSize: 16, fontWeight: '700', color: Colors.text },
  accountEmail: { fontSize: 13, color: Colors.subText },
  tierBadge: {
    paddingHorizontal: 8, paddingVertical: 3,
    borderRadius: 4, borderWidth: 1},
  tierText: { fontSize: 11, fontWeight: '700' },
  farmInfo: { padding: 16, gap: 8 },
  farmIconRow: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  farmIcon: { width: 40, height: 40, borderRadius: 8, backgroundColor: Colors.accentLight, alignItems: 'center', justifyContent: 'center' },
  farmName: { fontSize: 16, fontWeight: '700', color: Colors.text },
  farmLocation: { fontSize: 13, color: Colors.subText },
  farmDesc: { fontSize: 13, color: Colors.subText, lineHeight: 20 },
  farmEditForm: { padding: 16, gap: 12 },
  field: { gap: 6 },
  fieldLabel: { fontSize: 13, fontWeight: '600', color: Colors.text },
  input: {
    backgroundColor: Colors.background, borderWidth: 1, borderColor: Colors.border,
    borderRadius: 8, paddingHorizontal: 12, paddingVertical: 10, fontSize: 15, color: Colors.text},
  textArea: { minHeight: 80 },
  farmEditButtons: { flexDirection: 'row', gap: 8 },
  cancelBtn: {
    flex: 1, paddingVertical: 10, borderRadius: 8, alignItems: 'center',
    backgroundColor: Colors.background, borderWidth: 1, borderColor: Colors.border},
  cancelText: { fontSize: 15, color: Colors.subText, fontWeight: '600' },
  saveBtn: {
    flex: 1, paddingVertical: 10, borderRadius: 8, alignItems: 'center',
    backgroundColor: Colors.accent},
  saveText: { fontSize: 15, color: '#FFF', fontWeight: '700' },
  logoutBtn: {
    flexDirection: 'row', alignItems: 'center', gap: 10,
    backgroundColor: Colors.surface, borderRadius: 12, padding: 16,
    borderWidth: 1, borderColor: '#FCA5A5'},
  logoutText: { fontSize: 15, fontWeight: '600', color: Colors.danger },
  devRow: {
    flexDirection: 'row', alignItems: 'center', gap: 12,
    paddingVertical: 14, paddingHorizontal: 16,
    borderBottomWidth: 1, borderBottomColor: Colors.border},
  devRowLast: { borderBottomWidth: 0 },
  devRowText: { fontSize: 15, fontWeight: '600' }})
