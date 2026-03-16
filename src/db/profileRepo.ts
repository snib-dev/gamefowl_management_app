import { getDb } from './client'
import { UserProfile } from '../types/database'
import { generateUUID } from '../utils/uuid'

export async function getProfile(): Promise<UserProfile | null> {
  const db = await getDb()
  const row = await db.getFirstAsync<UserProfile>(
    'SELECT * FROM user_profiles LIMIT 1'
  )
  return row ?? null
}

export async function createProfile(data: Omit<UserProfile, 'id'>): Promise<UserProfile> {
  const db = await getDb()
  const id = generateUUID()
  await db.runAsync(
    `INSERT INTO user_profiles (id, display_name, email, subscription_tier)
     VALUES (?, ?, ?, ?)`,
    [id, data.display_name, data.email, data.subscription_tier]
  )
  return { id, ...data }
}

export async function deleteProfile(): Promise<void> {
  const db = await getDb()
  await db.runAsync('DELETE FROM user_profiles')
}

export async function updateProfile(id: string, data: Partial<Omit<UserProfile, 'id'>>): Promise<void> {
  const db = await getDb()
  const fields = Object.keys(data) as (keyof typeof data)[]
  if (fields.length === 0) return
  const setClause = fields.map((f) => `${f} = ?`).join(', ')
  const values = fields.map((f) => (data[f] as string | number | null) ?? null)
  await db.runAsync(
    `UPDATE user_profiles SET ${setClause}, updated_at = datetime('now') WHERE id = ?`,
    [...values, id]
  )
}
