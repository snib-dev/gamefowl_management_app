import { getDb } from './client'
import { Pairing } from '../types/database'
import { generateUUID } from '../utils/uuid'

export async function getPairings(farmId: string): Promise<Pairing[]> {
  const db = await getDb()
  return db.getAllAsync<Pairing>(
    'SELECT * FROM pairings WHERE farm_id = ? ORDER BY created_at DESC',
    [farmId]
  )
}

export async function getPairing(id: string): Promise<Pairing | null> {
  const db = await getDb()
  const row = await db.getFirstAsync<Pairing>('SELECT * FROM pairings WHERE id = ?', [id])
  return row ?? null
}

export async function createPairing(
  data: Omit<Pairing, 'id' | 'created_at' | 'updated_at'>
): Promise<Pairing> {
  const db = await getDb()
  const id = generateUUID()
  const now = new Date().toISOString()
  await db.runAsync(
    `INSERT INTO pairings (id, user_id, farm_id, broodcock_id, broodhen_id, pairing_code, pairing_date, status, notes, created_at, updated_at)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    [
      id, data.user_id, data.farm_id, data.broodcock_id, data.broodhen_id,
      data.pairing_code, data.pairing_date, data.status, data.notes ?? null, now, now,
    ]
  )
  return { id, ...data, created_at: now, updated_at: now }
}

export async function updatePairing(
  id: string,
  data: Partial<Omit<Pairing, 'id' | 'user_id' | 'farm_id' | 'created_at'>>
): Promise<void> {
  const db = await getDb()
  const allowed = ['status', 'notes', 'pairing_date', 'pairing_code']
  const fields = Object.keys(data).filter((k) => allowed.includes(k))
  if (fields.length === 0) return
  const setClause = fields.map((f) => `${f} = ?`).join(', ')
  const values = fields.map((f) => (data as Record<string, string | number | null>)[f] ?? null)
  await db.runAsync(
    `UPDATE pairings SET ${setClause}, updated_at = datetime('now') WHERE id = ?`,
    [...values, id]
  )
}

export async function getNextPairingCode(farmId: string): Promise<string> {
  const db = await getDb()
  const rows = await db.getAllAsync<{ pairing_code: string }>(
    `SELECT pairing_code FROM pairings WHERE farm_id = ? ORDER BY created_at DESC`,
    [farmId]
  )
  const nums = rows
    .map((r) => {
      const match = r.pairing_code.match(/P-(\d+)/)
      return match ? parseInt(match[1], 10) : 0
    })
    .filter((n) => !isNaN(n))
  const max = nums.length > 0 ? Math.max(...nums) : 0
  return `P-${String(max + 1).padStart(3, '0')}`
}
