export const CREATE_TABLES_SQL = `
CREATE TABLE IF NOT EXISTS user_profiles (
  id TEXT PRIMARY KEY NOT NULL,
  display_name TEXT NOT NULL,
  email TEXT NOT NULL UNIQUE,
  subscription_tier TEXT NOT NULL DEFAULT 'free',
  created_at TEXT NOT NULL DEFAULT (datetime('now')),
  updated_at TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE TABLE IF NOT EXISTS farms (
  id TEXT PRIMARY KEY NOT NULL,
  user_id TEXT NOT NULL,
  name TEXT NOT NULL,
  location TEXT,
  description TEXT,
  created_at TEXT NOT NULL DEFAULT (datetime('now')),
  updated_at TEXT NOT NULL DEFAULT (datetime('now')),
  FOREIGN KEY (user_id) REFERENCES user_profiles(id) ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS birds (
  id TEXT PRIMARY KEY NOT NULL,
  user_id TEXT NOT NULL,
  farm_id TEXT NOT NULL,
  band_number TEXT NOT NULL,
  name TEXT,
  sex TEXT NOT NULL CHECK(sex IN ('cock','hen')),
  stage TEXT NOT NULL DEFAULT 'chick',
  status TEXT NOT NULL DEFAULT 'active',
  origin_type TEXT NOT NULL DEFAULT 'bred',
  birth_date TEXT,
  leg_color TEXT,
  photo_local_uri TEXT,
  notes TEXT,
  breeder_name TEXT,
  breeder_contact TEXT,
  source_farm TEXT,
  acquisition_date TEXT,
  acquisition_method TEXT,
  purchase_price TEXT,
  origin_notes TEXT,
  sire_id TEXT,
  dam_id TEXT,
  hatch_batch_id TEXT,
  created_at TEXT NOT NULL DEFAULT (datetime('now')),
  updated_at TEXT NOT NULL DEFAULT (datetime('now')),
  FOREIGN KEY (user_id) REFERENCES user_profiles(id) ON DELETE CASCADE,
  FOREIGN KEY (farm_id) REFERENCES farms(id) ON DELETE CASCADE,
  FOREIGN KEY (sire_id) REFERENCES birds(id) ON DELETE SET NULL,
  FOREIGN KEY (dam_id) REFERENCES birds(id) ON DELETE SET NULL
);

CREATE TABLE IF NOT EXISTS bird_bloodlines (
  id TEXT PRIMARY KEY NOT NULL,
  bird_id TEXT NOT NULL,
  bloodline_name TEXT NOT NULL,
  percentage_bp INTEGER NOT NULL,
  FOREIGN KEY (bird_id) REFERENCES birds(id) ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS pairings (
  id TEXT PRIMARY KEY NOT NULL,
  user_id TEXT NOT NULL,
  farm_id TEXT NOT NULL,
  broodcock_id TEXT NOT NULL,
  broodhen_id TEXT NOT NULL,
  pairing_code TEXT NOT NULL,
  pairing_date TEXT NOT NULL,
  status TEXT NOT NULL DEFAULT 'active',
  notes TEXT,
  created_at TEXT NOT NULL DEFAULT (datetime('now')),
  updated_at TEXT NOT NULL DEFAULT (datetime('now')),
  FOREIGN KEY (user_id) REFERENCES user_profiles(id) ON DELETE CASCADE,
  FOREIGN KEY (farm_id) REFERENCES farms(id) ON DELETE CASCADE,
  FOREIGN KEY (broodcock_id) REFERENCES birds(id) ON DELETE CASCADE,
  FOREIGN KEY (broodhen_id) REFERENCES birds(id) ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS hatch_batches (
  id TEXT PRIMARY KEY NOT NULL,
  user_id TEXT NOT NULL,
  farm_id TEXT NOT NULL,
  pairing_id TEXT NOT NULL,
  hatch_date TEXT NOT NULL,
  hatched_count INTEGER NOT NULL DEFAULT 0,
  notes TEXT,
  created_at TEXT NOT NULL DEFAULT (datetime('now')),
  updated_at TEXT NOT NULL DEFAULT (datetime('now')),
  FOREIGN KEY (user_id) REFERENCES user_profiles(id) ON DELETE CASCADE,
  FOREIGN KEY (farm_id) REFERENCES farms(id) ON DELETE CASCADE,
  FOREIGN KEY (pairing_id) REFERENCES pairings(id) ON DELETE CASCADE
);

CREATE INDEX IF NOT EXISTS idx_birds_farm_id ON birds(farm_id);
CREATE INDEX IF NOT EXISTS idx_birds_sire_id ON birds(sire_id);
CREATE INDEX IF NOT EXISTS idx_birds_dam_id ON birds(dam_id);
CREATE INDEX IF NOT EXISTS idx_bird_bloodlines_bird_id ON bird_bloodlines(bird_id);
CREATE INDEX IF NOT EXISTS idx_pairings_farm_id ON pairings(farm_id);
CREATE INDEX IF NOT EXISTS idx_hatch_batches_pairing_id ON hatch_batches(pairing_id);
`
