import { getDb } from './client'
import { Farm } from '../types/database'
import { generateUUID } from '../utils/uuid'

export async function getFarm(userId: string): Promise<Farm | null> {
  const db = await getDb()
  const row = await db.getFirstAsync<Farm>(
    'SELECT * FROM farms WHERE user_id = ? LIMIT 1',
    [userId]
  )
  return row ?? null
}

export async function getFarmById(id: string): Promise<Farm | null> {
  const db = await getDb()
  const row = await db.getFirstAsync<Farm>('SELECT * FROM farms WHERE id = ?', [id])
  return row ?? null
}

export async function createFarm(data: Omit<Farm, 'id' | 'created_at' | 'updated_at'>): Promise<Farm> {
  const db = await getDb()
  const id = generateUUID()
  const now = new Date().toISOString()
  await db.runAsync(
    `INSERT INTO farms (id, user_id, name, location, description, created_at, updated_at)
     VALUES (?, ?, ?, ?, ?, ?, ?)`,
    [id, data.user_id, data.name, data.location ?? null, data.description ?? null, now, now]
  )
  return { id, ...data, created_at: now, updated_at: now }
}

export async function updateFarm(id: string, data: Partial<Omit<Farm, 'id' | 'user_id' | 'created_at' | 'updated_at'>>): Promise<void> {
  const db = await getDb()
  const fields = Object.keys(data) as (keyof typeof data)[]
  if (fields.length === 0) return
  const setClause = fields.map((f) => `${f} = ?`).join(', ')
  const values = fields.map((f) => (data[f] as string | number | null) ?? null)
  await db.runAsync(
    `UPDATE farms SET ${setClause}, updated_at = datetime('now') WHERE id = ?`,
    [...values, id]
  )
}
