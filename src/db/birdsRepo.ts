import { getDb } from './client'
import { Bird } from '../types/database'
import { generateUUID } from '../utils/uuid'

export async function getBirds(farmId: string): Promise<Bird[]> {
  const db = await getDb()
  return db.getAllAsync<Bird>(
    `SELECT * FROM birds WHERE farm_id = ? ORDER BY created_at DESC`,
    [farmId]
  )
}

export async function getBirdsBySex(farmId: string, sex: 'cock' | 'hen'): Promise<Bird[]> {
  const db = await getDb()
  return db.getAllAsync<Bird>(
    `SELECT * FROM birds WHERE farm_id = ? AND sex = ? ORDER BY band_number ASC`,
    [farmId, sex]
  )
}

export async function getBird(id: string): Promise<Bird | null> {
  const db = await getDb()
  const row = await db.getFirstAsync<Bird>('SELECT * FROM birds WHERE id = ?', [id])
  return row ?? null
}

export async function createBird(
  data: Omit<Bird, 'id' | 'created_at' | 'updated_at'>
): Promise<Bird> {
  const db = await getDb()
  const id = generateUUID()
  const now = new Date().toISOString()
  await db.runAsync(
    `INSERT INTO birds (
      id, user_id, farm_id, band_number, name, sex, stage, status,
      origin_type, birth_date, leg_color, photo_local_uri, notes,
      breeder_name, breeder_contact, source_farm, acquisition_date,
      acquisition_method, purchase_price, origin_notes,
      sire_id, dam_id, hatch_batch_id, created_at, updated_at
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    [
      id, data.user_id, data.farm_id, data.band_number, data.name ?? null,
      data.sex, data.stage, data.status, data.origin_type,
      data.birth_date ?? null, data.leg_color ?? null,
      data.photo_local_uri ?? null, data.notes ?? null,
      data.breeder_name ?? null, data.breeder_contact ?? null,
      data.source_farm ?? null, data.acquisition_date ?? null,
      data.acquisition_method ?? null, data.purchase_price ?? null,
      data.origin_notes ?? null,
      data.sire_id ?? null, data.dam_id ?? null,
      data.hatch_batch_id ?? null, now, now,
    ]
  )
  return { id, ...data, created_at: now, updated_at: now }
}

export async function updateBird(
  id: string,
  data: Partial<Omit<Bird, 'id' | 'user_id' | 'farm_id' | 'created_at'>>
): Promise<void> {
  const db = await getDb()
  const allowed = [
    'band_number', 'name', 'sex', 'stage', 'status', 'origin_type',
    'birth_date', 'leg_color', 'photo_local_uri', 'notes',
    'breeder_name', 'breeder_contact', 'source_farm', 'acquisition_date',
    'acquisition_method', 'purchase_price', 'origin_notes',
    'sire_id', 'dam_id', 'hatch_batch_id',
  ]
  const fields = Object.keys(data).filter((k) => allowed.includes(k))
  if (fields.length === 0) return
  const setClause = fields.map((f) => `${f} = ?`).join(', ')
  const values = fields.map((f) => (data as Record<string, string | number | null>)[f] ?? null)
  await db.runAsync(
    `UPDATE birds SET ${setClause}, updated_at = datetime('now') WHERE id = ?`,
    [...values, id]
  )
}

export async function deleteBird(id: string): Promise<void> {
  const db = await getDb()
  await db.runAsync('DELETE FROM birds WHERE id = ?', [id])
}

export async function getBirdsByHatchBatch(hatchBatchId: string): Promise<Bird[]> {
  const db = await getDb()
  return db.getAllAsync<Bird>(
    'SELECT * FROM birds WHERE hatch_batch_id = ? ORDER BY band_number ASC',
    [hatchBatchId]
  )
}

export async function getNextBandNumber(farmId: string, prefix: string): Promise<string> {
  const db = await getDb()
  const rows = await db.getAllAsync<{ band_number: string }>(
    `SELECT band_number FROM birds WHERE farm_id = ? AND band_number LIKE ? ORDER BY band_number DESC`,
    [farmId, `${prefix}%`]
  )
  if (rows.length === 0) return `${prefix}C01`
  const nums = rows
    .map((r) => {
      const match = r.band_number.match(/C(\d+)$/)
      return match ? parseInt(match[1], 10) : 0
    })
    .filter((n) => !isNaN(n))
  const max = nums.length > 0 ? Math.max(...nums) : 0
  return `${prefix}C${String(max + 1).padStart(2, '0')}`
}
