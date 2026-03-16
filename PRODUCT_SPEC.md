# Gamefowl Farm Management System
### Product Specification — Mobile App (v1.0)

---

## Overview

A simple, practical farm management app for gamefowl breeders — from backyard breeders to large-scale gamefarms. Replaces the breeder's notebook with accurate digital records, automatic bloodline calculations, and a clear pedigree history for every gamefowl.

**Primary platform:** Mobile (Android & iOS)
**Secondary platform:** Web dashboard (admin/reporting)
**Offline support:** Works without internet. Syncs to cloud automatically when connection is available.

---

## How the App Works (Core Flow)

This is the fundamental loop every breeder follows, regardless of farm size:

```
1. Register your gamefowl
   → Set bloodline (auto if bred in-farm, manual if purchased/acquired)

2. Create a pairing
   → Select Broodcock + Broodhen from your flock

3. Record the hatch
   → Enter number of chicks and hatch date

4. Everything else is automatic
   → Bloodline calculated · Pedigree built · Records linked
```

The breeder never manually enters bloodline for offspring bred in-farm. The system calculates it automatically from the registered Broodcock and Broodhen.

---

## Core Modules

| Module | Purpose |
|---|---|
| Farm Management | Organize gamefowl under one or more farms |
| Flock Inventory | Individual profile for every gamefowl |
| Origin & Bloodline Entry | Set bloodline for foundation/acquired stock |
| Breeding & Pairing | Record Broodcock × Broodhen pairings |
| Hatch Tracking | Record and manage chicks per pairing |
| Bloodline Engine | Auto-calculate bloodline ratio for every offspring |
| Pedigree Chart | Visual ancestry tree per gamefowl |

---

## Farm Management

Users can manage one or more farms. Each farm has its own flock, pairings, and records.

| Field | Notes |
|---|---|
| Farm Name | e.g., Donzal Warline Gamefarm |
| Location | Optional |
| Description | Optional |

---

## Gamefowl Profile (Flock Inventory)

Every gamefowl in the flock gets its own profile.

**Required:**

| Field | Values |
|---|---|
| Tag / Band Number | Unique identifier per farm (e.g., SW-001) |
| Sex | Cock / Hen |
| Stage | See below |
| Status | See below |
| Bloodline | Auto-calculated (if bred in-farm) or manually entered (if acquired) |

**Optional:**
- Name or Alias
- Photo
- Hatch Date
- Leg Color
- Physical Notes

---

### Stage

Tracks the growth and role of each gamefowl.

| Stage | Sex | Description |
|---|---|---|
| Chick | Both | Newly hatched, not yet weaned |
| Stag | Cock | Young male, under 1 year |
| Pullet | Hen | Young female, under 1 year |
| Broodcock | Cock | Breeding-age male, used for pairing |
| Broodhen | Hen | Breeding-age female, used for pairing |
| Battlecock | Cock | Conditioned male ready for competition |

Stage can be updated manually as the bird grows.

---

### Status

Tracks the current situation of each gamefowl in the farm.

| Status | Meaning |
|---|---|
| Active | In the farm, no specific role yet |
| For Breeding | Designated as breeder |
| For Conditioning | Being prepared for competition |
| For Sale | Available for sale |
| Sold | Transferred out of farm |
| Dead | Deceased |
| Culled | Removed from breeding program |

---

## Origin & Bloodline Entry

Every gamefowl has an origin record. This determines how bloodline is entered.

### Two Types of Birds

**Bred In-Farm**
- Parents (Sire and Dam) are already registered in the system
- Bloodline is calculated automatically — no manual input needed
- Pedigree is built automatically

**Acquired Stock (Foundation Birds)**
- Purchased, gifted, or traded from outside
- Breeder manually enters the bloodline composition
- These become the foundation of the bloodline tree

| Field | Values |
|---|---|
| Source | Bred in-farm / Purchased / Gifted / Trade |
| Breeder / Seller Name | |
| Origin Farm | Optional |
| Acquisition Date | Optional |
| Notes | Optional |

> Foundation birds are the starting point. Once registered with their bloodline, all future offspring bred from them are calculated automatically.

---

## Bloodline Engine

### Rule

> Each offspring inherits **50% of the Sire's bloodline** + **50% of the Dam's bloodline**.
> Shared bloodlines from both sides are merged.
> All bloodline values always total 100%.

This calculation runs automatically the moment chicks are recorded from a pairing. The breeder does nothing — it just works.

---

### Calculation Examples

**Example 1 — Pure cross:**
```
Broodcock: 100% Sweater
Broodhen:  100% Kelso
──────────────────────
Chick: 50% Sweater · 50% Kelso
```

**Example 2 — Backcross (3/4 blood):**
```
Broodcock: 50% Sweater · 50% Kelso
Broodhen:  100% Sweater
───────────────────────────────────
Chick: 75% Sweater · 25% Kelso
```

**Example 3 — Multi-line cross:**
```
Broodcock: 50% Sweater · 25% Hatch · 25% Kelso
Broodhen:  100% Roundhead
────────────────────────────────────────────────
Chick: 25% Sweater · 12.5% Hatch · 12.5% Kelso · 50% Roundhead
```

**Example 4 — Shared bloodline from both parents (merged):**
```
Broodcock: 25% Kelso · 25% Hatch · 50% Claret
Broodhen:  50% Kelso · 50% Claret
──────────────────────────────────────────────
From Broodcock (×0.5): 12.5% Kelso · 12.5% Hatch · 25% Claret
From Broodhen  (×0.5): 25%   Kelso · 25%   Claret

Merged:
  Kelso:  12.5% + 25%  = 37.5%
  Hatch:  12.5%
  Claret: 25%   + 25%  = 50%

Chick: 37.5% Kelso · 12.5% Hatch · 50% Claret  ✓ (total = 100%)
```

---

### Supported Bloodline Ratios

The system handles all standard breeder fractions automatically:

| Fraction | Percentage | Breeder Term |
|---|---|---|
| 1/1 | 100% | Pure / Straight |
| 1/2 | 50% | Half blood |
| 1/4 | 25% | Quarter blood |
| 3/4 | 75% | Three-quarter blood |
| 1/8 | 12.5% | One-eighth blood |
| 3/8 | 37.5% | Three-eighths blood |
| 5/8 | 62.5% | Five-eighths blood |
| 7/8 | 87.5% | Seven-eighths blood |

Any combination is valid as long as total equals 100%.

> Bloodlines are stored as decimals internally (e.g., 0.375). Displayed as fractions or percentages — user's choice.

**Common bloodline names:** Sweater, Kelso, Hatch, Roundhead, Claret, Lemon, Albany, Blueface, Radio, and more. Breeders can add custom strain names.

---

## Pedigree Chart

Displays the full ancestry of any gamefowl up to 3 generations. Tapping any ancestor opens its profile.

```
Gamefowl
├── Sire (Broodcock)
│   ├── Paternal Grandsire
│   └── Paternal Granddam
└── Dam (Broodhen)
    ├── Maternal Grandsire
    └── Maternal Granddam
```

- Each node shows: Tag, Bloodline %, and Stage
- If a parent is not registered in the system, the slot shows "Unknown"
- Bloodline % on the chart matches the calculated composition

---

## Breeding & Pairing

Tracks every Broodcock × Broodhen pairing in the farm.

| Field | Notes |
|---|---|
| Pairing Code | Auto-generated (e.g., P-2024-001) or manual |
| Broodcock | Select from flock |
| Broodhen | Select from flock |
| Pairing Date | |
| Status | Active / Closed |
| Notes | Optional |

> Only cocks and hens marked as **Broodcock** or **Broodhen** (by stage or status) are shown in the pairing selector.

---

## Hatch Tracking

Records chicks produced from a pairing. Entered as a batch.

**Steps:**
1. Open a pairing record
2. Tap "Record Hatch"
3. Enter number of chicks and hatch date
4. Optionally assign sex per chick if known

**What the system does automatically:**
- Creates individual gamefowl records for each chick
- Assigns a Chick Code (e.g., P-2024-001-C01, C02, C03...)
- Sets Stage to **Chick**
- Links Sire and Dam
- Calculates and stores bloodline composition
- Builds the pedigree chart

The breeder does not touch bloodline data at all for in-farm hatch.

---

## User Roles

For small/backyard breeders, the Owner manages everything alone.
Multi-user roles apply to larger farms (Gamefarm plan).

| Role | Access |
|---|---|
| Owner | Full access, billing, farm settings |
| Farm Manager | Manage pairings, flock, hatch records |
| Farm Hand | Add and update gamefowl records |
| Viewer | Read-only, no edits |

---

## Subscription Plans

### Free — Backyard Breeder
For breeders just starting or managing a small flock.
- 1 Farm
- Up to 50 Gamefowl
- Full flock inventory
- Pairing and hatch tracking
- Automatic bloodline calculation
- 2-generation pedigree chart

### Breeder Plan
For active breeders managing multiple lines and farms.
- Up to 3 Farms
- Unlimited Gamefowl
- Full 3-generation pedigree chart
- Cloud backup & multi-device sync
- Data export (PDF / CSV)

### Gamefarm Plan
For large-scale operations with farm staff.
- Unlimited Farms & Gamefowl
- Multi-user access (Manager, Farm Hand, Viewer)
- Full 3-generation pedigree chart
- Cloud backup & sync
- Data export (PDF / CSV)
- Priority support

---

## UI/UX Design Principles

The app is used in the field — outdoors, sometimes with dirty hands, in poor lighting. Design must reflect this.

### General

- **Large touch targets** — buttons and selectors must be easy to tap
- **Minimal typing** — use dropdowns, search-select, and quick-tap wherever possible
- **One-handed use** — primary actions reachable with thumb
- **Works in sunlight** — high contrast, readable outdoors

### Key Screen Behaviors

**Home / Dashboard**
- Shows farm summary: total gamefowl, active pairings, recent hatches
- Quick-action buttons: Add Gamefowl · New Pairing · Record Hatch
- Recent activity feed

**Gamefowl Profile**
- Photo prominent at top
- Tag, Name, Stage, Status clearly visible
- Bloodline shown as a visual bar chart (color-coded per bloodline)
- Pedigree chart accessible with one tap
- Edit button always visible

**Add Gamefowl (New Bird)**
- Step 1: Tag + Sex + Stage (required)
- Step 2: Source — "Bred in-farm" (select Sire + Dam) or "Acquired" (enter bloodline manually)
- Step 3: Optional details (photo, hatch date, notes)
- Bloodline preview shown live as user enters parent info or manual values

**Pairing Screen**
- Search/filter flock to select Broodcock and Broodhen
- Shows bloodline of each selected bird
- Preview of expected offspring bloodline range shown before saving

**Record Hatch**
- Opened from an existing pairing
- Enter chick count + hatch date
- One tap to generate all chick records
- Bloodline shown immediately after generation — no extra steps

**Pedigree Chart**
- Tree layout, horizontal scroll for wider ancestry
- Each node: photo thumbnail, tag, bloodline %
- Tap any node to open that bird's full profile

### Bloodline Display

Bloodline is shown consistently across all screens as:
- **Color bar** — each bloodline strain has a distinct color, displayed proportionally
- **Label** — strain name + fraction (e.g., "Kelso 3/8") or percentage (toggle in settings)

Example visual bar for `37.5% Kelso · 12.5% Hatch · 50% Claret`:
```
[████████████████████ Claret 50%][███████████ Kelso 37.5%][████ Hatch 12.5%]
```

---

## Offline Behavior

| Action | Offline | Syncs When Online |
|---|---|---|
| Add gamefowl | Yes | Yes |
| Record hatch | Yes | Yes |
| Create pairing | Yes | Yes |
| View pedigree | Yes (cached) | — |
| Export PDF/CSV | No | — |
| Multi-device sync | No | Yes |

---

## Future Features (Post-launch)

- Fight / competition record tracking
- QR code band scanning to open bird profile instantly
- Gamefowl marketplace
- Farm worker activity log
