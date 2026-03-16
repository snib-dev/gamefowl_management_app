# Gamefowl Farm Management — MVP Build Plan
### Expo + Supabase · v1.0

---

## Tech Stack

| Layer | Tool |
|---|---|
| Mobile Framework | Expo SDK (latest) + Expo Router |
| Language | TypeScript (strict mode) |
| Auth + Cloud Backend | Supabase (PostgreSQL + Auth + Storage) |
| Offline / Primary Storage | expo-sqlite v2 |
| State | React Context + custom hooks |
| Styling | NativeWind (Tailwind for React Native) |

---

## MVP Scope

### In (First Running Build)

- Onboarding (welcome → register → farm setup → first bird → done)
- Email/password sign-up and sign-in (internet required once; offline after)
- **One farm per user** (multiple farms is a post-MVP / paid feature)
- Flock inventory — add, view, edit gamefowl with bloodline and **photo**
- Broodcock × Broodhen pairing
- Hatch recording → **automatic chick records with calculated bloodlines**
- Bird profile with visual bloodline bar (fraction labels)
- **Pedigree chart — unlimited depth** (grows automatically as offspring breed)
- **100% offline** — all data in SQLite, Supabase syncs in background when online

### Why One Farm in MVP

- Backyard breeders (MVP target users) have one location
- Removes farm-switcher complexity from the UI
- Simplifies sync and context management
- Becomes the primary reason to upgrade to the Breeder plan
- Multiple farms added in v1.1 (Breeder plan)

### Out (Post-MVP)

- Multiple farms (Breeder plan — v1.1)
- In-app payments / subscription enforcement
- Multi-user / farm staff access (Gamefarm plan)
- Fight and competition records
- Push notifications / breeding reminders
- PDF export / pedigree certificate
- QR code scanning
- Gamefowl marketplace

---

## Bloodline Fractions — Research Findings

Based on breeder sources across all countries (Philippines, USA, Latin America):

### Standard Fractions Breeders Use

| Basis Points | Fraction | Breeder Term | Notes |
|---|---|---|---|
| 10000 | — | **Pureline** / **Straightblood** | "Straightblood" common in Philippine sabong |
| 9375 | 15/16 | 15/16 blood | Near-pure; widely accepted as equivalent to pure |
| 8750 | 7/8 | **7/8 blood** | Very common target in backcross programs |
| 7500 | 3/4 | **Three-quarter** / 3/4 grade | |
| 6250 | 5/8 | 5/8 blood | From crossing two different 1/2 birds |
| 5000 | 1/2 | **Half blood** / straight cross | F1 cross of two purelines |
| 3750 | 3/8 | 3/8 blood | |
| 2500 | 1/4 | **Quarter blood** / 1/4 grade | Common Oriental infusion target |
| 1250 | 1/8 | **1/8 grade** | Common grading-down target |
| 625 | 1/16 | 1/16 grade | Used in Oriental grading-down programs |

> **Philippine sabong note:** "Grade" is commonly appended — e.g., "1/4 grade", "1/8 grade". Both "Pureline" and "Straightblood" are understood and used. The app will display both labels and let the breeder recognize their preferred term.

### Display Rule

Store bloodline as **integer basis points** in the database (10000 = 100%). Display using a fraction label converter:

```
bpToLabel(bp):
  10000 → "Pureline"
   9375 → "15/16"
   8750 → "7/8"
   7500 → "3/4"
   6250 → "5/8"
   5000 → "1/2"
   3750 → "3/8"
   2500 → "1/4"
   1250 → "1/8"
    625 → "1/16"
   other → show as "XX.X%" (one decimal)
```

A breeder will always see `"Kelso 1/2 · Sweater 1/4 · Hatch 1/4"` — never raw numbers.
"Pureline" birds show a single strain with no fractions needed.

---

## Onboarding Flow

Onboarding runs once on first install. Every step is skippable or editable later.

### Screen 1 — Welcome
- App name + tagline
- "Get Started" button
- "Already have an account? Sign In" link

### Screen 2 — Create Account
- Full Name
- Email
- Password
- "Create Account" → calls Supabase Auth
- Note: internet required here only. After this, app works fully offline.

### Screen 3 — Set Up Your Farm
- Farm Name (required)
- Location (optional)
- "Create Farm" / "Skip for now"
- Breeders who skip go to Screen 5 (home) with an empty state prompt

### Screen 4 — Add Your First Bird *(optional, skippable)*
- Quick-add form: Tag, Sex, Bloodline
- "Add Bird" or "Skip — I'll add birds later"
- This screen shows how quick and easy adding a bird is

### Screen 5 — You're All Set
- Short summary: farm name, bird count
- "Go to My Farm" → lands on Flock tab
- One-time tips overlay on first use of key features (pairing, hatch)

---

## Offline-First Architecture

**All data lives in SQLite on the device. Supabase is a backup and sync layer — never a dependency for daily use.**

```
Write → SQLite (always, immediately)
Read  → SQLite (always, instantly)
Sync  → Supabase (background, when online)
```

| Action | Works Offline | Syncs to Supabase |
|---|---|---|
| Register / Sign in | No (first time only) | — |
| Add gamefowl | Yes | Yes |
| Create pairing | Yes | Yes |
| Record hatch | Yes | Yes |
| View pedigree | Yes | — |
| View bloodline | Yes | — |
| Export PDF | No (post-MVP) | — |
| Multi-device sync | No (post-MVP) | Yes |

Sync runs:
- On app foreground (every time user returns to app)
- Every 10 minutes while app is open
- Manually via pull-to-refresh on any list

Conflict resolution: **last write wins** using `updated_at` timestamp.

---

## Database Schema

### Design Rules
- All tables: `id uuid PK`, `user_id uuid`, `created_at`, `updated_at`, `deleted_at` (soft delete)
- SQLite mirrors PostgreSQL schema (minus RLS, minus triggers)
- UUIDs generated client-side — same ID used in both SQLite and Supabase
- Basis points used for all bloodline values (integer, avoids float drift across generations)

---

### `profiles`
Auto-created on sign-up.

| Column | Type |
|---|---|
| id | uuid (mirrors auth.users) |
| display_name | text |
| subscription_tier | text: `free \| breeder \| gamefarm` |

---

### `farms`

| Column | Type | Notes |
|---|---|---|
| id | uuid | |
| user_id | uuid | |
| name | text | |
| location | text | optional |
| description | text | optional |
| is_active | boolean | |

---

### `bloodline_refs`
Seed table of known bloodline strain names. Bundled with the app — no internet needed.

| Column | Type | Notes |
|---|---|---|
| id | uuid | |
| name | text UNIQUE | Sweater, Kelso, Hatch, etc. |

Seeded locally from `assets/bloodlines.json` on first launch. Breeders can add custom strains.

**Bundled strains (initial seed):**
Sweater, Kelso, Hatch, Roundhead, Claret, Lemon, Albany, Blueface, Radio, Butcher, McLean Hatch, Grey, Asil, Shamo, Leiper, Spangler, Brown Red, Whitehackle

---

### `birds` (Flock)

| Column | Type | Notes |
|---|---|---|
| id | uuid | |
| user_id | uuid | |
| farm_id | uuid FK → farms | |
| band_number | text | tag / leg band |
| name | text | optional alias |
| sex | text | `cock \| hen` |
| stage | text | `chick \| stag \| pullet \| broodcock \| broodhen \| battlecock` |
| status | text | `active \| for_breeding \| for_conditioning \| for_sale \| sold \| dead \| culled` |
| origin_type | text | `bred \| acquired` |
| birth_date | date | optional |
| leg_color | text | optional |
| photo_local_uri | text | local device path (expo-file-system) |
| photo_remote_url | text | Supabase Storage path (filled after sync) |
| notes | text | optional |
| sire_id | uuid → birds | nullable; self-reference |
| dam_id | uuid → birds | nullable; self-reference |
| hatch_batch_id | uuid → hatch_batches | nullable |

---

### `bird_bloodlines`
One row per bloodline strain per bird. All rows for a bird must sum to **10,000 bp**.

| Column | Type | Notes |
|---|---|---|
| id | uuid | |
| user_id | uuid | |
| bird_id | uuid FK → birds | |
| bloodline_ref_id | uuid FK → bloodline_refs | |
| percentage_bp | integer | 5000 = 50% = "1/2" |

Unique constraint: `(bird_id, bloodline_ref_id)`

---

### `pairings`

| Column | Type | Notes |
|---|---|---|
| id | uuid | |
| user_id | uuid | |
| farm_id | uuid FK → farms | |
| broodcock_id | uuid FK → birds | sex = cock |
| broodhen_id | uuid FK → birds | sex = hen |
| pairing_code | text | auto e.g. P-2024-001 |
| pairing_date | date | |
| status | text | `active \| closed` |
| notes | text | optional |

---

### `hatch_batches`

| Column | Type | Notes |
|---|---|---|
| id | uuid | |
| user_id | uuid | |
| farm_id | uuid FK → farms | |
| pairing_id | uuid FK → pairings | |
| hatch_date | date | |
| hatched_count | integer | drives how many chick records are created |
| notes | text | optional |

---

## Bloodline Engine

### Trigger
When a hatch batch is saved, the system:
1. Reads Broodcock's `bird_bloodlines`
2. Reads Broodhen's `bird_bloodlines`
3. Runs `calculateOffspringBloodlines(sire, dam)`
4. Creates one `birds` record per chick with `sire_id` and `dam_id` set
5. Saves calculated `bird_bloodlines` for each chick

**Breeder enters nothing. It is fully automatic.**

> The bloodline stored in each chick already contains the merged result of the full ancestry.
> The pedigree chart reads `sire_id` / `dam_id` recursively to show the tree.
> These two systems are independent — bloodline % is always accurate even if pedigree goes many generations deep.

### Algorithm (`src/utils/bloodlineCalculator.ts`)

Pure TypeScript function. No database calls. Fully unit-testable.

```
calculateOffspringBloodlines(sire: BpEntry[], dam: BpEntry[]): BpEntry[]

1. Build merged map keyed by bloodline_ref_id
   For each entry in sire: map[id] += entry.bp / 2   (integer division)
   For each entry in dam:  map[id] += entry.bp / 2

2. Rounding correction
   total = sum of all map values
   diff  = 10000 - total            // will be 0 or ±1 due to integer division
   Add diff to the largest entry    // total always = 10000

3. Return as array, filter any 0-bp entries
```

### Examples (shown as labels, stored as bp)

**Pure cross:**
```
Broodcock: Sweater Pureline (10000)
Broodhen:  Kelso Pureline   (10000)
─────────────────────────────────────
Chick: Sweater 1/2 (5000) · Kelso 1/2 (5000)
```

**Backcross to Pureline:**
```
Broodcock: Sweater 1/2 · Kelso 1/2  (5000 · 5000)
Broodhen:  Sweater Pureline          (10000)
─────────────────────────────────────────────────
Chick: Sweater 3/4 (7500) · Kelso 1/4 (2500)
```

**Shared bloodlines merged:**
```
Broodcock: Kelso 1/4 · Hatch 1/4 · Claret 1/2  (2500 · 2500 · 5000)
Broodhen:  Kelso 1/2 · Claret 1/2               (5000 · 5000)
──────────────────────────────────────────────────────────────────────
Chick: Kelso 3/8 (3750) · Hatch 1/8 (1250) · Claret 1/2 (5000)
Total: 3750 + 1250 + 5000 = 10000 ✓
```

---

## Pedigree Chart — Unlimited Depth

The pedigree chart reads `sire_id` and `dam_id` recursively. It grows automatically as offspring breed with other offspring — no generation limit.

### How it works

```
loadPedigreeNode(birdId, depth):
  bird = getBird(birdId)
  if depth === 0 OR bird has no sire/dam → return leaf node

  sire = loadPedigreeNode(bird.sire_id, depth - 1)
  dam  = loadPedigreeNode(bird.dam_id,  depth - 1)
  return { bird, sire, dam }
```

The hook `usePedigree(birdId)` loads up to **5 generations by default**. The chart shows a "Load More" button at each leaf that has a parent, allowing breeders to go deeper on demand.

### Example: offspring × offspring tree

```
Generation 1 (your bird)
├── Sire (Gen 2)
│   ├── Paternal Grandsire (Gen 3)
│   │   ├── Great-Grandsire (Gen 4)
│   │   └── Great-Granddam  (Gen 4)
│   └── Paternal Granddam (Gen 3)
│       ├── Great-Grandsire (Gen 4)
│       └── Great-Granddam  (Gen 4)
└── Dam (Gen 2)
    ├── Maternal Grandsire (Gen 3)
    └── Maternal Granddam  (Gen 3)
```

Each node shows:
- Photo thumbnail (or placeholder if none)
- Band number / Name
- Bloodline bar (compact, fraction labels)
- Tap → opens that bird's full profile

### Chart UI Behavior
- Horizontal tree layout, left-to-right (bird on left, ancestors expand right)
- Pinch-to-zoom and pan on the chart canvas
- Nodes with unknown/unregistered parents show "Unknown" placeholder
- Deep trees scroll horizontally; vertical scroll for wide generations
- "View Full Profile" button on each node

---

## Screen Structure (Expo Router)

```
app/
├── _layout.tsx                   Root: AuthGate, FarmContext, SyncContext
├── index.tsx                     Redirect: → /onboarding or /(tabs)/flock
│
├── onboarding/
│   ├── _layout.tsx               No tab bar, no back header
│   ├── welcome.tsx               App name, tagline, "Get Started" + "Sign In"
│   ├── register.tsx              Full Name + Email + Password
│   ├── setup-farm.tsx            Farm Name (required) + Location (optional)
│   ├── add-first-bird.tsx        Quick-add: Tag + Sex + Bloodline (skippable)
│   └── complete.tsx              "You're ready!" → Enter My Farm
│
├── auth/
│   ├── login.tsx                 Email + Password sign in
│   └── forgot-password.tsx
│
├── (tabs)/
│   ├── _layout.tsx               Tab bar: Flock · Pairings · Hatches · More
│   │
│   ├── flock/
│   │   ├── index.tsx             Bird list — search, filter by stage/status
│   │   ├── new.tsx               Add bird (step form: tag→source→bloodline→details)
│   │   └── [id]/
│   │       ├── index.tsx         Bird profile: photo, bloodline bar, details, tabs
│   │       ├── edit.tsx          Edit bird
│   │       └── pedigree.tsx      Pedigree tree — unlimited depth, scrollable
│   │
│   ├── pairings/
│   │   ├── index.tsx             Pairing list (active first, closed below)
│   │   ├── new.tsx               Select Broodcock + Broodhen, set date
│   │   └── [id].tsx              Pairing detail: bird cards + hatch history
│   │
│   ├── hatches/
│   │   ├── index.tsx             All hatch batches, newest first
│   │   ├── new.tsx               Pick pairing → enter chick count + date
│   │   └── [id].tsx              Batch detail: each chick with bloodline bar
│   │
│   └── more/
│       ├── index.tsx             Farm info, Account, Subscription, App Settings
│       ├── farm/
│       │   └── edit.tsx          Edit current farm name/location
│       ├── account.tsx           Edit profile name
│       └── subscription.tsx      Plan info + upgrade prompt (no paywall in MVP)
│
└── (modals)/
    ├── bloodline-editor.tsx      Manual bloodline % entry for acquired birds
    └── bird-picker.tsx           Searchable cock/hen selector
```

---

## Folder Structure

```
gamefowl_management_app/
├── app/                         Expo Router screens
│
├── src/
│   ├── components/
│   │   ├── birds/
│   │   │   ├── BirdCard.tsx
│   │   │   ├── BloodlineBar.tsx      Color bar with fraction labels
│   │   │   ├── BloodlineEditor.tsx   Manual entry, live total, fraction preview
│   │   │   └── PedigreeChart.tsx     3-gen tree
│   │   ├── pairings/
│   │   │   ├── PairingCard.tsx
│   │   │   └── BirdPicker.tsx        Cock/hen search modal
│   │   ├── onboarding/
│   │   │   ├── OnboardingStep.tsx    Reusable step wrapper
│   │   │   └── ProgressDots.tsx
│   │   └── ui/
│   │       ├── Button.tsx
│   │       ├── Card.tsx
│   │       ├── FormField.tsx
│   │       ├── SyncStatusBadge.tsx   Shows "Synced" / "Offline" / "Syncing..."
│   │       └── UpgradePromptBanner.tsx
│   │
│   ├── hooks/
│   │   ├── useBirds.ts
│   │   ├── usePairings.ts
│   │   ├── useHatches.ts
│   │   ├── usePedigree.ts
│   │   ├── useSync.ts
│   │   └── useSubscription.ts
│   │
│   ├── services/
│   │   ├── supabase.ts              Supabase client init
│   │   ├── supabaseAuth.ts          signIn, signUp, signOut
│   │   ├── supabaseSync.ts          SQLite → Supabase background sync
│   │   └── db/
│   │       ├── client.ts            expo-sqlite connection + PRAGMA setup
│   │       ├── schema.sql           SQLite schema
│   │       ├── migrations.ts        Version-gated migration runner (runs on launch)
│   │       ├── birdsRepo.ts
│   │       ├── bloodlinesRepo.ts
│   │       ├── farmsRepo.ts
│   │       ├── pairingsRepo.ts
│   │       └── hatchesRepo.ts
│   │
│   ├── utils/
│   │   ├── bloodlineCalculator.ts   Pure calc function — unit tested first
│   │   ├── bloodlineFormatter.ts    bpToLabel(): 5000 → "1/2", 10000 → "Pureline"
│   │   ├── subscriptionGates.ts     canAddFarm(), canAddBird()
│   │   └── constants.ts             Stage/Status enums, tier limits
│   │
│   ├── types/
│   │   ├── database.ts              TypeScript interfaces for all tables
│   │   └── navigation.ts            Expo Router typed params
│   │
│   └── context/
│       ├── AuthContext.tsx
│       ├── FarmContext.tsx           Active farm across all tabs
│       └── SyncContext.tsx          Online/offline state, last sync time
│
├── assets/
│   └── bloodlines.json              Seed list: Sweater, Kelso, Hatch, Roundhead...
│
├── __tests__/
│   ├── bloodlineCalculator.test.ts  Write and pass these BEFORE any UI work
│   └── bloodlineFormatter.test.ts
│
├── supabase/
│   ├── migrations/
│   │   └── 001_initial_schema.sql
│   └── seed.sql
│
├── app.config.ts
└── .env.local
```

---

## UI/UX Rules

### General
- Large touch targets (min 48px height on all buttons)
- Outdoor readable — high contrast, dark text on light backgrounds
- Minimal typing — dropdowns, search-select, quick-tap where possible
- One-handed — primary actions at bottom of screen (thumb-reach)

### Bloodline Bar
Each strain gets a distinct color. Bar fills proportionally. Labels show fraction.

```
[████████████ Claret 1/2][████████ Kelso 3/8][████ Hatch 1/8]
```

Pureline birds show a single full bar:
```
[████████████████████████████████ Sweater Pureline]
```

### Bloodline Editor (Manual — Acquired Birds)
- One row per strain with dropdown selector
- Fraction picker: Pureline / 7/8 / 3/4 / 5/8 / 1/2 / 3/8 / 1/4 / 1/8 / 1/16 / Custom %
- Live total bar (green at 100%, red if over/under)
- Cannot save until total = exactly 100%
- "Add Another Strain" button

### Bird Photos
- Tap the photo placeholder on any bird profile to add/change a photo
- Opens `expo-image-picker` (camera or gallery)
- Photo saved locally via `expo-file-system` immediately (offline-safe)
- Uploaded to Supabase Storage in background when online
- DB stores both `photo_local_uri` (always available) and `photo_remote_url` (after sync)
- Shown in bird profile, bird list cards, and as thumbnail in pedigree chart nodes

### Add Bird — Step Flow
```
Step 1: Tag + Sex + Stage      (required — minimum to save)
Step 2: Source
        → "Bred in-farm" : pick Sire + Dam → bloodline preview shown live
        → "Acquired"     : open bloodline editor → enter manually
Step 3: Optional — photo (camera/gallery), hatch date, leg color, notes
        → All skippable, editable anytime from bird profile
```

### Record Hatch — Step Flow
```
Step 1: Open pairing → tap "Record Hatch"
Step 2: Enter chick count + hatch date
Step 3: Tap "Generate Chicks"

→ All chick records created instantly
→ Bloodline calculated and shown immediately
→ No extra steps
```

---

## Implementation Order

Each step produces a working, testable result before moving to the next.

| Step | What Gets Built | Testable Result |
|---|---|---|
| 1 | `bloodlineCalculator.ts` + unit tests | Fraction math is correct |
| 2 | `bloodlineFormatter.ts` + unit tests | 5000 → "1/2", 10000 → "Pureline" |
| 3 | SQLite schema + migrations runner | Local DB opens and migrates on launch |
| 4 | Auth screens (register, login) + session cache | Can sign up, stays logged in offline |
| 5 | Onboarding (welcome → register → farm → first bird → done) | New user has farm + first bird |
| 6 | Flock list + Bird profile + BloodlineBar | Birds show with bloodline color bar |
| 7 | Add acquired bird + BloodlineEditor + photo picker | Bird saved with manual bloodline + photo |
| 8 | Pairings (create, list, detail) | Broodcock × Broodhen pairing saved |
| 9 | Record hatch + auto bloodline calc | Chicks created with auto bloodlines |
| 10 | Hatch batch detail — chick list | Each chick shows bloodline bar |
| 11 | Pedigree chart — unlimited depth, recursive | Full tree visible, offspring-of-offspring works |
| 12 | Supabase sync + photo upload | Data + photos back up to cloud when online |

---

## Critical Notes

- **Write and test `bloodlineCalculator.ts` first** — every hatch depends on it. No UI until this passes all tests.
- Basis points prevent float drift across generations: `3750 + 1250 + 5000 = 10000` always exact.
- UUIDs generated client-side (`crypto.randomUUID()`) — no ID conflicts during Supabase sync.
- Only `broodcock` and `broodhen` stage birds appear in the pairing bird picker.
- SQLite requires `PRAGMA foreign_keys = ON` at connection open for `sire_id`/`dam_id` self-reference to be enforced.
- Supabase auth session is cached by the Supabase JS client automatically — app stays logged in offline.
- Sync push order: `profiles → farms → birds → bird_bloodlines → pairings → hatch_batches`
