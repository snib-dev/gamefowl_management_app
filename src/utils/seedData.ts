import { SQLiteDatabase } from 'expo-sqlite'
import { getDb } from '../db/client'
import { generateUUID } from './uuid'

interface SeedCtx {
  userId: string
  farmId: string
}

export async function clearAllFarmData(farmId: string): Promise<void> {
  const db = await getDb()
  const birds = await db.getAllAsync<{ id: string }>(
    'SELECT id FROM birds WHERE farm_id = ?',
    [farmId]
  )
  for (const b of birds) {
    await db.runAsync('DELETE FROM bird_bloodlines WHERE bird_id = ?', [b.id])
  }
  await db.runAsync('DELETE FROM birds WHERE farm_id = ?', [farmId])
  await db.runAsync('DELETE FROM pairings WHERE farm_id = ?', [farmId])
  await db.runAsync('DELETE FROM hatch_batches WHERE farm_id = ?', [farmId])
}

async function addBird(
  db: SQLiteDatabase,
  ctx: SeedCtx,
  opts: {
    band: string
    name: string | null
    sex: 'cock' | 'hen'
    stage: string
    status: string
    birth: string
    origin: 'acquired' | 'bred'
    sire: string | null
    dam: string | null
    hatch: string | null
  }
): Promise<string> {
  const id = generateUUID()
  const now = new Date().toISOString()
  await db.runAsync(
    `INSERT INTO birds (id, user_id, farm_id, band_number, name, sex, stage, status,
      origin_type, birth_date, leg_color, photo_local_uri, notes,
      sire_id, dam_id, hatch_batch_id, created_at, updated_at)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    [
      id, ctx.userId, ctx.farmId, opts.band, opts.name, opts.sex, opts.stage,
      opts.status, opts.origin, opts.birth, null, null, null,
      opts.sire, opts.dam, opts.hatch, now, now,
    ]
  )
  return id
}

async function addBloodlines(
  db: SQLiteDatabase,
  birdId: string,
  lines: { name: string; bp: number }[]
): Promise<void> {
  for (const l of lines) {
    await db.runAsync(
      'INSERT INTO bird_bloodlines (id, bird_id, bloodline_name, percentage_bp) VALUES (?, ?, ?, ?)',
      [generateUUID(), birdId, l.name, l.bp]
    )
  }
}

async function addPairing(
  db: SQLiteDatabase,
  ctx: SeedCtx,
  code: string,
  cockId: string,
  henId: string,
  date: string
): Promise<string> {
  const id = generateUUID()
  const now = new Date().toISOString()
  await db.runAsync(
    `INSERT INTO pairings (id, user_id, farm_id, broodcock_id, broodhen_id, pairing_code, pairing_date, status, notes, created_at, updated_at)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    [id, ctx.userId, ctx.farmId, cockId, henId, code, date, 'active', null, now, now]
  )
  return id
}

async function addHatch(
  db: SQLiteDatabase,
  ctx: SeedCtx,
  pairingId: string,
  date: string,
  count: number,
  notes: string | null
): Promise<string> {
  const id = generateUUID()
  const now = new Date().toISOString()
  await db.runAsync(
    `INSERT INTO hatch_batches (id, user_id, farm_id, pairing_id, hatch_date, hatched_count, notes, created_at, updated_at)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    [id, ctx.userId, ctx.farmId, pairingId, date, count, notes, now, now]
  )
  return id
}

export async function seedDemoData(ctx: SeedCtx): Promise<void> {
  const db = await getDb()

  // ── GEN 1: FOUNDATION BIRDS (acquired) ───────────────────────────────

  // Cock 1 — Pureline Sweater
  const c1 = await addBird(db, ctx, {
    band: 'A-001', name: 'Champion', sex: 'cock', stage: 'broodcock',
    status: 'for_breeding', birth: '2022-03-10', origin: 'acquired',
    sire: null, dam: null, hatch: null,
  })
  await addBloodlines(db, c1, [{ name: 'Sweater', bp: 10000 }])

  // Cock 2 — 1/2 Kelso + 1/2 Hatch
  const c2 = await addBird(db, ctx, {
    band: 'A-002', name: 'Titan', sex: 'cock', stage: 'broodcock',
    status: 'for_breeding', birth: '2022-05-20', origin: 'acquired',
    sire: null, dam: null, hatch: null,
  })
  await addBloodlines(db, c2, [{ name: 'Kelso', bp: 5000 }, { name: 'Hatch', bp: 5000 }])

  // Cock 3 — 3/4 Roundhead + 1/4 Claret
  const c3 = await addBird(db, ctx, {
    band: 'A-003', name: 'Blaze', sex: 'cock', stage: 'broodcock',
    status: 'for_breeding', birth: '2022-07-14', origin: 'acquired',
    sire: null, dam: null, hatch: null,
  })
  await addBloodlines(db, c3, [{ name: 'Roundhead', bp: 7500 }, { name: 'Claret', bp: 2500 }])

  // Hen 1 — Pureline Claret
  const h1 = await addBird(db, ctx, {
    band: 'B-001', name: 'Duchess', sex: 'hen', stage: 'broodhen',
    status: 'for_breeding', birth: '2022-04-05', origin: 'acquired',
    sire: null, dam: null, hatch: null,
  })
  await addBloodlines(db, h1, [{ name: 'Claret', bp: 10000 }])

  // Hen 2 — 1/2 Sweater + 1/2 Kelso
  const h2 = await addBird(db, ctx, {
    band: 'B-002', name: 'Ruby', sex: 'hen', stage: 'broodhen',
    status: 'for_breeding', birth: '2022-06-18', origin: 'acquired',
    sire: null, dam: null, hatch: null,
  })
  await addBloodlines(db, h2, [{ name: 'Sweater', bp: 5000 }, { name: 'Kelso', bp: 5000 }])

  // Hen 3 — 1/2 Hatch + 1/4 Roundhead + 1/4 Lemon
  const h3 = await addBird(db, ctx, {
    band: 'B-003', name: 'Pearl', sex: 'hen', stage: 'broodhen',
    status: 'for_breeding', birth: '2022-08-22', origin: 'acquired',
    sire: null, dam: null, hatch: null,
  })
  await addBloodlines(db, h3, [
    { name: 'Hatch', bp: 5000 }, { name: 'Roundhead', bp: 2500 }, { name: 'Lemon', bp: 2500 },
  ])

  // ── GEN 1: PAIRINGS ─────────────────────────────────────────────────
  // P-001: Champion (Pureline Sweater) × Duchess (Pureline Claret)
  const p1 = await addPairing(db, ctx, 'P-001', c1, h1, '2023-10-01')
  // P-002: Titan (1/2 Kelso + 1/2 Hatch) × Ruby (1/2 Sweater + 1/2 Kelso)
  const p2 = await addPairing(db, ctx, 'P-002', c2, h2, '2023-10-15')
  // P-003: Blaze (3/4 Roundhead + 1/4 Claret) × Pearl (1/2 Hatch + 1/4 Roundhead + 1/4 Lemon)
  const p3 = await addPairing(db, ctx, 'P-003', c3, h3, '2023-11-01')

  // ── GEN 1: HATCH BATCHES ────────────────────────────────────────────
  const hb1 = await addHatch(db, ctx, p1, '2024-01-15', 4, 'First clutch – Champion × Duchess')
  const hb2 = await addHatch(db, ctx, p2, '2024-02-10', 5, 'Strong clutch – Titan × Ruby')
  const hb3 = await addHatch(db, ctx, p3, '2024-02-28', 3, '3-way cross – Blaze × Pearl')

  // ── GEN 2: OFFSPRING (bred) ──────────────────────────────────────────
  // From hb1 (P-001): offspring = 1/2 Sweater + 1/2 Claret
  const c4 = await addBird(db, ctx, {
    band: 'A-011', name: 'Inferno', sex: 'cock', stage: 'broodcock',
    status: 'for_breeding', birth: '2024-01-15', origin: 'bred',
    sire: c1, dam: h1, hatch: hb1,
  })
  await addBloodlines(db, c4, [{ name: 'Sweater', bp: 5000 }, { name: 'Claret', bp: 5000 }])

  const h4 = await addBird(db, ctx, {
    band: 'B-011', name: 'Ember', sex: 'hen', stage: 'broodhen',
    status: 'for_breeding', birth: '2024-01-15', origin: 'bred',
    sire: c1, dam: h1, hatch: hb1,
  })
  await addBloodlines(db, h4, [{ name: 'Sweater', bp: 5000 }, { name: 'Claret', bp: 5000 }])

  const c4b = await addBird(db, ctx, {
    band: 'A-012', name: 'Torch', sex: 'cock', stage: 'stag',
    status: 'active', birth: '2024-01-15', origin: 'bred',
    sire: c1, dam: h1, hatch: hb1,
  })
  await addBloodlines(db, c4b, [{ name: 'Sweater', bp: 5000 }, { name: 'Claret', bp: 5000 }])

  const h4b = await addBird(db, ctx, {
    band: 'B-012', name: 'Flame', sex: 'hen', stage: 'pullet',
    status: 'active', birth: '2024-01-15', origin: 'bred',
    sire: c1, dam: h1, hatch: hb1,
  })
  await addBloodlines(db, h4b, [{ name: 'Sweater', bp: 5000 }, { name: 'Claret', bp: 5000 }])

  // From hb2 (P-002): Sire gives 1/4 Kelso + 1/4 Hatch; Dam gives 1/4 Sweater + 1/4 Kelso
  //   → 1/2 Kelso + 1/4 Hatch + 1/4 Sweater
  const c5 = await addBird(db, ctx, {
    band: 'A-021', name: 'Zeus', sex: 'cock', stage: 'broodcock',
    status: 'for_breeding', birth: '2024-02-10', origin: 'bred',
    sire: c2, dam: h2, hatch: hb2,
  })
  await addBloodlines(db, c5, [
    { name: 'Kelso', bp: 5000 }, { name: 'Hatch', bp: 2500 }, { name: 'Sweater', bp: 2500 },
  ])

  const h5 = await addBird(db, ctx, {
    band: 'B-021', name: 'Stella', sex: 'hen', stage: 'broodhen',
    status: 'for_breeding', birth: '2024-02-10', origin: 'bred',
    sire: c2, dam: h2, hatch: hb2,
  })
  await addBloodlines(db, h5, [
    { name: 'Kelso', bp: 5000 }, { name: 'Hatch', bp: 2500 }, { name: 'Sweater', bp: 2500 },
  ])

  const c5b = await addBird(db, ctx, {
    band: 'A-022', name: 'Ares', sex: 'cock', stage: 'stag',
    status: 'active', birth: '2024-02-10', origin: 'bred',
    sire: c2, dam: h2, hatch: hb2,
  })
  await addBloodlines(db, c5b, [
    { name: 'Kelso', bp: 5000 }, { name: 'Hatch', bp: 2500 }, { name: 'Sweater', bp: 2500 },
  ])

  const h5b = await addBird(db, ctx, {
    band: 'B-022', name: 'Luna', sex: 'hen', stage: 'pullet',
    status: 'active', birth: '2024-02-10', origin: 'bred',
    sire: c2, dam: h2, hatch: hb2,
  })
  await addBloodlines(db, h5b, [
    { name: 'Kelso', bp: 5000 }, { name: 'Hatch', bp: 2500 }, { name: 'Sweater', bp: 2500 },
  ])

  const c5c = await addBird(db, ctx, {
    band: 'A-023', name: 'Apollo', sex: 'cock', stage: 'battlecock',
    status: 'active', birth: '2024-02-10', origin: 'bred',
    sire: c2, dam: h2, hatch: hb2,
  })
  await addBloodlines(db, c5c, [
    { name: 'Kelso', bp: 5000 }, { name: 'Hatch', bp: 2500 }, { name: 'Sweater', bp: 2500 },
  ])

  // From hb3 (P-003): Sire gives 3/8 Roundhead + 1/8 Claret; Dam gives 1/4 Hatch + 1/8 Roundhead + 1/8 Lemon
  //   → 1/2 Roundhead + 1/4 Hatch + 1/8 Claret + 1/8 Lemon
  const c6 = await addBird(db, ctx, {
    band: 'A-031', name: 'Raider', sex: 'cock', stage: 'broodstag',
    status: 'for_breeding', birth: '2024-02-28', origin: 'bred',
    sire: c3, dam: h3, hatch: hb3,
  })
  await addBloodlines(db, c6, [
    { name: 'Roundhead', bp: 5000 }, { name: 'Hatch', bp: 2500 },
    { name: 'Claret', bp: 1250 }, { name: 'Lemon', bp: 1250 },
  ])

  const h6 = await addBird(db, ctx, {
    band: 'B-031', name: 'Viper', sex: 'hen', stage: 'broodpullet',
    status: 'for_breeding', birth: '2024-02-28', origin: 'bred',
    sire: c3, dam: h3, hatch: hb3,
  })
  await addBloodlines(db, h6, [
    { name: 'Roundhead', bp: 5000 }, { name: 'Hatch', bp: 2500 },
    { name: 'Claret', bp: 1250 }, { name: 'Lemon', bp: 1250 },
  ])

  const c6b = await addBird(db, ctx, {
    band: 'A-032', name: 'Hunter', sex: 'cock', stage: 'stag',
    status: 'active', birth: '2024-02-28', origin: 'bred',
    sire: c3, dam: h3, hatch: hb3,
  })
  await addBloodlines(db, c6b, [
    { name: 'Roundhead', bp: 5000 }, { name: 'Hatch', bp: 2500 },
    { name: 'Claret', bp: 1250 }, { name: 'Lemon', bp: 1250 },
  ])

  // ── GEN 2: PAIRINGS ─────────────────────────────────────────────────
  // P-004: Inferno (1/2 Sweater + 1/2 Claret) × Stella (1/2 Kelso + 1/4 Hatch + 1/4 Sweater)
  const p4 = await addPairing(db, ctx, 'P-004', c4, h5, '2024-09-01')
  // P-005: Zeus (1/2 Kelso + 1/4 Hatch + 1/4 Sweater) × Ember (1/2 Sweater + 1/2 Claret)
  const p5 = await addPairing(db, ctx, 'P-005', c5, h4, '2024-09-15')

  // ── GEN 2: HATCH BATCHES ────────────────────────────────────────────
  const hb4 = await addHatch(db, ctx, p4, '2024-11-20', 4, 'Inferno × Stella — 4-way cross')
  const hb5 = await addHatch(db, ctx, p5, '2024-12-05', 3, 'Zeus × Ember — 4-way cross')

  // ── GEN 3: OFFSPRING (bred) ──────────────────────────────────────────
  // From hb4 (P-004): Sire gives 1/4 Sweater + 1/4 Claret; Dam gives 1/4 Kelso + 1/8 Hatch + 1/8 Sweater
  //   → 3/8 Sweater + 1/4 Claret + 1/4 Kelso + 1/8 Hatch
  const c7 = await addBird(db, ctx, {
    band: 'A-041', name: 'Bladerunner', sex: 'cock', stage: 'stag',
    status: 'active', birth: '2024-11-20', origin: 'bred',
    sire: c4, dam: h5, hatch: hb4,
  })
  await addBloodlines(db, c7, [
    { name: 'Sweater', bp: 3750 }, { name: 'Claret', bp: 2500 },
    { name: 'Kelso', bp: 2500 }, { name: 'Hatch', bp: 1250 },
  ])

  const h7 = await addBird(db, ctx, {
    band: 'B-041', name: 'Scarlet', sex: 'hen', stage: 'pullet',
    status: 'active', birth: '2024-11-20', origin: 'bred',
    sire: c4, dam: h5, hatch: hb4,
  })
  await addBloodlines(db, h7, [
    { name: 'Sweater', bp: 3750 }, { name: 'Claret', bp: 2500 },
    { name: 'Kelso', bp: 2500 }, { name: 'Hatch', bp: 1250 },
  ])

  const c7b = await addBird(db, ctx, {
    band: 'A-042', name: 'Raptor', sex: 'cock', stage: 'stag',
    status: 'active', birth: '2024-11-20', origin: 'bred',
    sire: c4, dam: h5, hatch: hb4,
  })
  await addBloodlines(db, c7b, [
    { name: 'Sweater', bp: 3750 }, { name: 'Claret', bp: 2500 },
    { name: 'Kelso', bp: 2500 }, { name: 'Hatch', bp: 1250 },
  ])

  const h7b = await addBird(db, ctx, {
    band: 'B-042', name: 'Nova', sex: 'hen', stage: 'pullet',
    status: 'active', birth: '2024-11-20', origin: 'bred',
    sire: c4, dam: h5, hatch: hb4,
  })
  await addBloodlines(db, h7b, [
    { name: 'Sweater', bp: 3750 }, { name: 'Claret', bp: 2500 },
    { name: 'Kelso', bp: 2500 }, { name: 'Hatch', bp: 1250 },
  ])

  // From hb5 (P-005): Sire gives 1/4 Kelso + 1/8 Hatch + 1/8 Sweater; Dam gives 1/4 Sweater + 1/4 Claret
  //   → 3/8 Sweater + 1/4 Kelso + 1/4 Claret + 1/8 Hatch
  const c8 = await addBird(db, ctx, {
    band: 'A-051', name: 'Phantom', sex: 'cock', stage: 'stag',
    status: 'active', birth: '2024-12-05', origin: 'bred',
    sire: c5, dam: h4, hatch: hb5,
  })
  await addBloodlines(db, c8, [
    { name: 'Sweater', bp: 3750 }, { name: 'Kelso', bp: 2500 },
    { name: 'Claret', bp: 2500 }, { name: 'Hatch', bp: 1250 },
  ])

  const h8 = await addBird(db, ctx, {
    band: 'B-051', name: 'Shadow', sex: 'hen', stage: 'pullet',
    status: 'active', birth: '2024-12-05', origin: 'bred',
    sire: c5, dam: h4, hatch: hb5,
  })
  await addBloodlines(db, h8, [
    { name: 'Sweater', bp: 3750 }, { name: 'Kelso', bp: 2500 },
    { name: 'Claret', bp: 2500 }, { name: 'Hatch', bp: 1250 },
  ])

  const c8b = await addBird(db, ctx, {
    band: 'A-052', name: 'Ghost', sex: 'cock', stage: 'stag',
    status: 'active', birth: '2024-12-05', origin: 'bred',
    sire: c5, dam: h4, hatch: hb5,
  })
  await addBloodlines(db, c8b, [
    { name: 'Sweater', bp: 3750 }, { name: 'Kelso', bp: 2500 },
    { name: 'Claret', bp: 2500 }, { name: 'Hatch', bp: 1250 },
  ])
}
