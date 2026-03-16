import { getDb } from './client'
import { CREATE_TABLES_SQL } from './schema'

export async function runMigrations(): Promise<void> {
  const db = await getDb()
  await db.execAsync(CREATE_TABLES_SQL)

  // v2: Origin / provenance fields on birds
  const originCols = [
    'breeder_name TEXT',
    'breeder_contact TEXT',
    'source_farm TEXT',
    'acquisition_date TEXT',
    'acquisition_method TEXT',
    'purchase_price TEXT',
    'origin_notes TEXT',
  ]
  for (const col of originCols) {
    try {
      await db.execAsync(`ALTER TABLE birds ADD COLUMN ${col}`)
    } catch {
      // Column already exists — safe to ignore
    }
  }
}
