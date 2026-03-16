import { getDb } from './client'
import { BirdBloodline } from '../types/database'
import { generateUUID } from '../utils/uuid'

export async function getBirdBloodlines(birdId: string): Promise<BirdBloodline[]> {
  const db = await getDb()
  return db.getAllAsync<BirdBloodline>(
    'SELECT * FROM bird_bloodlines WHERE bird_id = ? ORDER BY percentage_bp DESC',
    [birdId]
  )
}

export async function setBirdBloodlines(
  birdId: string,
  entries: Omit<BirdBloodline, 'id' | 'bird_id'>[]
): Promise<void> {
  const db = await getDb()
  await db.runAsync('DELETE FROM bird_bloodlines WHERE bird_id = ?', [birdId])
  for (const entry of entries) {
    const id = generateUUID()
    // Normalize name: trim whitespace, title-case first letter of each word
    const name = entry.bloodline_name
      .trim()
      .replace(/\s+/g, ' ')
      .replace(/\b\w/g, (c) => c.toUpperCase())
    await db.runAsync(
      'INSERT INTO bird_bloodlines (id, bird_id, bloodline_name, percentage_bp) VALUES (?, ?, ?, ?)',
      [id, birdId, name, entry.percentage_bp]
    )
  }
}

export async function getDistinctBloodlineNames(): Promise<string[]> {
  const db = await getDb()
  const rows = await db.getAllAsync<{ bloodline_name: string }>(
    'SELECT DISTINCT bloodline_name FROM bird_bloodlines ORDER BY bloodline_name ASC'
  )
  return rows.map((r) => r.bloodline_name)
}

export async function getMultipleBirdBloodlines(
  birdIds: string[]
): Promise<Record<string, BirdBloodline[]>> {
  if (birdIds.length === 0) return {}
  const db = await getDb()
  const placeholders = birdIds.map(() => '?').join(',')
  const rows = await db.getAllAsync<BirdBloodline>(
    `SELECT * FROM bird_bloodlines WHERE bird_id IN (${placeholders}) ORDER BY percentage_bp DESC`,
    birdIds
  )
  const result: Record<string, BirdBloodline[]> = {}
  for (const row of rows) {
    if (!result[row.bird_id]) result[row.bird_id] = []
    result[row.bird_id].push(row)
  }
  return result
}
