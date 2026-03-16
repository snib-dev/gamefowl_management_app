---
name: project_stack
description: Tech stack, key packages, and project structure for the gamefowl management app
type: project
---

Expo SDK 55 + Expo Router v3 + TypeScript + SQLite (offline-first) + Supabase (future sync)

**Why:** Mobile-first app for gamefowl breeders. Offline is critical — breeders work in the field.
**How to apply:** Always use expo-sqlite async API for data. Auth is local (AsyncStorage) for MVP — no Supabase auth required yet.

Key packages:
- expo-router (file-based routing)
- expo-sqlite v14+ async API (`SQLite.openDatabaseAsync`)
- react-native-reanimated v4 (requires react-native-worklets)
- @expo/vector-icons (Ionicons)
- SafeAreaView from react-native-safe-area-context (NOT from react-native — deprecated)
- babel-preset-expo (devDependency)
- No NativeWind — uses StyleSheet.create() throughout

Design system:
- Background: #F5F4F0, Surface: #FFFFFF, Accent: #C2410C (burnt orange)
- Text: #1C1917, SubText: #78716C, Border: #E7E5E4

File structure:
- app/ — Expo Router screens
- components/ — shared UI components
- src/types/ — TypeScript interfaces
- src/constants/ — colors, bloodline data
- src/utils/ — bloodlineCalculator.ts, bloodlineFormatter.ts
- src/db/ — SQLite repos (client.ts, migrations.ts, *Repo.ts)
- src/context/ — AuthContext (local), FarmContext
- src/services/supabase.ts — placeholder for future sync
