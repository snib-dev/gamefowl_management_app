import { getDb } from './client'
import { HatchBatch } from '../types/database'
import { generateUUID } from '../utils/uuid'

export async function getHatches(farmId: string): Promise<HatchBatch[]> {
  const db = await getDb()
  return db.getAllAsync<HatchBatch>(
    'SELECT * FROM hatch_batches WHERE farm_id = ? ORDER BY hatch_date DESC',
    [farmId]
  )
}

export async function getHatch(id: string): Promise<HatchBatch | null> {
  const db = await getDb()
  const row = await db.getFirstAsync<HatchBatch>('SELECT * FROM hatch_batches WHERE id = ?', [id])
  return row ?? null
}

export async function getHatchesByPairing(pairingId: string): Promise<HatchBatch[]> {
  const db = await getDb()
  return db.getAllAsync<HatchBatch>(
    'SELECT * FROM hatch_batches WHERE pairing_id = ? ORDER BY hatch_date DESC',
    [pairingId]
  )
}

export async function createHatchBatch(
  data: Omit<HatchBatch, 'id' | 'created_at' | 'updated_at'>
): Promise<HatchBatch> {
  const db = await getDb()
  const id = generateUUID()
  const now = new Date().toISOString()
  await db.runAsync(
    `INSERT INTO hatch_batches (id, user_id, farm_id, pairing_id, hatch_date, hatched_count, notes, created_at, updated_at)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    [id, data.user_id, data.farm_id, data.pairing_id, data.hatch_date, data.hatched_count, data.notes ?? null, now, now]
  )
  return { id, ...data, created_at: now, updated_at: now }
}
