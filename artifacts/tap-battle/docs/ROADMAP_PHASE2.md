# Tap Battle Rewards — Roadmap Fase 2

> Target: Tap Battle + Idle RPG + Pet Collection + Boss Rush + Prestige

## Fase 1 (Selesai)

| Fitur | Dampak Retensi | Status |
|-------|----------------|--------|
| Damage feedback (float, crit, shake, hit anim) | Immediate dopamine loop | ✅ |
| Combo system + bonus damage | Skill expression, session depth | ✅ |
| Boss battle (timer, bonus loot) | Short-term goal every 10 kills | ✅ |
| Loot rarity (Common→Mythic) | Collection / surprise rewards | ✅ |
| Active skills (Fireball, Rage, Crit Strike) | Meaningful decisions | ✅ |
| Pet auto-attack + upgrade | Idle RPG hook | ✅ |
| Fantasy arena visual | Reduces prototype feel | ✅ |

## Fase 2 — Prioritas Implementasi

### 1. Prestige / Rebirth (Prioritas Tinggi)
- **Why:** Long-term progression loop; primary retention for idle games.
- **Scope:** Reset ronde level, gain permanent multiplier + prestige currency.
- **Code:** `src/systems/phase2/prestige.ts` → wire ke `GameContext` action `PRESTIGE`.
- **Unlock:** Skor lifetime ≥ 50.000 atau World 3 cleared.

### 2. Daily Reward (Prioritas Tinggi)
- **Why:** Day-1 / Day-7 retention benchmark.
- **Scope:** Streak calendar, escalating coins/booster/chest.
- **Code:** Extend `DailyGiftModal` + `src/systems/phase2/dailyReward.ts`.
- **Note:** Partial UI exists (`DailyLogin`, `DailyGiftModal`).

### 3. Achievement (Prioritas Sedang)
- **Why:** Secondary goals, discovery moments.
- **Scope:** 20+ achievements (combo, boss, prestige, pets).
- **Code:** `src/systems/phase2/achievements.ts` + badge UI di Profile.

### 4. Dungeon (Prioritas Sedang)
- **Why:** Structured content beyond endless tap.
- **Scope:** 10-floor runs, unique modifiers, daily entry limit.
- **Code:** `src/systems/phase2/dungeon.ts` + `DungeonPage`.

### 5. Pet Evolution (Prioritas Sedang)
- **Why:** Extends pet collection meta from Fase 1.
- **Scope:** 3 evolution stages, visual change, new abilities.
- **Code:** Extend `src/data/pets.ts` + evolution UI di Shop.

### 6. Multiple Worlds (Prioritas Rendah–Sedang)
- **Why:** Content variety; data sudah ada di `monsters.ts`.
- **Scope:** World select screen, unlock gates, world-specific loot tables.
- **Code:** `src/systems/phase2/worlds.ts` + navigation.

### 7. Offline Rewards (Prioritas Rendah)
- **Why:** Return trigger for lapsed players.
- **Scope:** Max 8h accumulation, coins + pet passive.
- **Code:** `src/systems/phase2/offline.ts` + welcome-back modal.

## Struktur Kode Fase 2

```
src/
├── systems/phase2/
│   ├── index.ts          # Registry & shared types (stub)
│   ├── prestige.ts       # TODO
│   ├── dungeon.ts        # TODO
│   ├── dailyReward.ts    # TODO
│   ├── achievements.ts   # TODO
│   ├── worlds.ts         # TODO
│   ├── petEvolution.ts   # TODO
│   └── offline.ts        # TODO
├── data/
│   ├── skills.ts         # Fase 1 ✅
│   ├── pets.ts           # Fase 1 ✅
│   └── monsters.ts       # Worlds data ✅
└── context/
    └── GameContext.tsx   # Central reducer — add Phase 2 actions here
```

## Metrik Retensi yang Diharapkan

| Metrik | Sebelum | Target pasca-Fase 1 |
|--------|---------|---------------------|
| Session length | ~30s monoton | 2–5 min (skills + boss) |
| Decisions per minute | 0 | 2–4 (skill timing, combo) |
| Short-term goals | None | Boss every 10, loot drops |
| Long-term hook | Upgrades only | Pet + future prestige |

## Cara Extend GameContext (Pola)

```typescript
// 1. Tambah type di types/index.ts
// 2. Tambah action di GameContext
// 3. Implement reducer case
// 4. Persist di storage.ts
// 5. UI component + page
```
