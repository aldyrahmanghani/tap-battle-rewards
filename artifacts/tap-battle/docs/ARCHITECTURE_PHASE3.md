# Tap Battle Rewards - Advanced Systems Architecture

## Core Philosophy

> "Dunia ini hidup. Dunia ini mengingat. Dunia ini merespons."

The architecture is built around three pillars:
1. **Memory** - Every action leaves a trace
2. **Adaptation** - The world evolves based on player behavior
3. **Consequence** - Choices have lasting impact

---

## System Overview

```
┌─────────────────────────────────────────────────────────────────┐
│                     GAME STATE LAYER                             │
│  (PlayerStats, GameState, Inventory, Achievements)             │
└─────────────────────────┬───────────────────────────────────────┘
                          │
┌─────────────────────────▼───────────────────────────────────────┐
│                  MEMORY LAYER (NEW)                              │
│  ┌─────────────────┐  ┌─────────────────┐  ┌─────────────────┐ │
│  │ Monster Memory  │  │ Player Profile  │  │ World Memory    │ │
│  │ (Identity,      │  │ (Playstyle,     │  │ (Ecological,    │ │
│  │  History,       │  │  Stats,         │  │  Events,        │ │
│  │  Adaptation)    │  │  Affinities)    │  │  Economy)       │ │
│  └─────────────────┘  └─────────────────┘  └─────────────────┘ │
└─────────────────────────┬───────────────────────────────────────┘
                          │
┌─────────────────────────▼───────────────────────────────────────┐
│                 SIMULATION LAYER (NEW)                           │
│  ┌─────────────────┐  ┌─────────────────┐  ┌─────────────────┐ │
│  │ Offline Sim     │  │ Reality Shift   │  │ World Events    │ │
│  │ (Time-based,    │  │ (Daily mods,    │  │ (Triggered,     │ │
│  │  Risk/Reward)   │  │  Rule changes)  │  │  Consequences)  │ │
│  └─────────────────┘  └─────────────────┘  └─────────────────┘ │
└─────────────────────────┬───────────────────────────────────────┘
                          │
┌─────────────────────────▼───────────────────────────────────────┐
│                 ADAPTATION LAYER (NEW)                           │
│  ┌─────────────────┐  ┌─────────────────┐  ┌─────────────────┐ │
│  │ Monster Evolve  │  │ Nemesis System  │  │ Soul Capture    │ │
│  │ (Variant spawn, │  │ (Rival monsters,│  │ (Pet recruit,   │ │
│  │  Resistance)    │  │  Revenge)       │  │  Affinity)      │ │
│  └─────────────────┘  └─────────────────┘  └─────────────────┘ │
└─────────────────────────┬───────────────────────────────────────┘
                          │
┌─────────────────────────▼───────────────────────────────────────┐
│                  NARRATIVE LAYER (NEW)                           │
│  ┌─────────────────┐  ┌─────────────────┐  ┌─────────────────┐ │
│  │ Dialog Engine   │  │ Event Narrator  │  │ World Voice     │ │
│  │ (Context-aware, │  │ (Storytelling,  │  │ (Atmospheric,   │ │
│  │  Personalized)  │  │  Tone control)  │  │  Meta-comment)  │ │
│  └─────────────────┘  └─────────────────┘  └─────────────────┘ │
└─────────────────────────────────────────────────────────────────┘
```

---

## Data Model Architecture

### 1. Monster Memory System

```typescript
// Core monster identity
interface MonsterIdentity {
  id: string;                    // Unique instance ID: "Slime#4812"
  speciesId: string;             // Base species: "slime"
  variantId?: string;           // Evolved variant: "fire_resistant_slime"
  birthTime: number;            // When this instance was created
}

// Interaction history with player
interface MonsterHistory {
  encounters: number;           // Times this species encountered
  defeats: number;              // Times this species defeated
  escapes: number;              // Times this species escaped
  lastEncounterTime: number;    // Last time seen
  lastDefeatTime?: number;      // Last time killed
  damageReceived: number;       // Total damage taken from player
  damageDealt: number;          // Total damage dealt to player
}

// Kill patterns for adaptation
interface KillPattern {
  byFire: number;               // Killed by fire damage
  byCritical: number;           // Killed by critical hits
  byPet: number;                // Killed by pet attacks
  bySkill: Record<SkillId, number>; // Killed by specific skills
  bySpamClick: number;          // Killed by rapid clicking
  avgTimeToKill: number;       // Average seconds to defeat
}

// Adaptation state
interface MonsterAdaptation {
  currentVariant: string;       // Current variant ID
  adaptations: Adaptation[];    // Active adaptations
  adaptationProgress: Record<string, number>; // Progress to next variant
}

interface Adaptation {
  type: "fire_resistance" | "crit_shield" | "pet_hunter" | "spam_armor" | "skill_immune";
  value: number;                // Adaptation strength (0-1)
  source: string;               // What triggered this adaptation
}

// Complete monster memory
interface MonsterMemory {
  identity: MonsterIdentity;
  history: MonsterHistory;
  killPattern: KillPattern;
  adaptation: MonsterAdaptation;
  nemesisStatus?: NemesisStatus; // If rejected as pet
}

interface NemesisStatus {
  isActive: boolean;
  strengthMultiplier: number;   // 1.5x, 2x, etc.
  lastEncounter: number;
  revengeCount: number;
}
```

### 2. Player Playstyle Profile System

```typescript
// Playstyle metrics
interface PlaystyleMetrics {
  totalKills: number;
  totalBossKills: number;
  totalChestsOpened: number;
  totalPlayTime: number;
  avgTimeBetweenKills: number;
  skillUsageFrequency: Record<SkillId, number>;
  petUsageRatio: number;        // Pet damage / total damage
  criticalHitRate: number;
  skipRate: number;             // How often player skips content
  offlineTime: number;          // Total time spent offline
  sessionCount: number;
}

// Playstyle classification
type PlaystyleType = 
  | "aggressive"      // High kill rate, frequent combat
  | "collector"       // Focus on farming, rare items
  | "speedrunner"     // Always rushing, fast clears
  | "boss_hunter"     // Prioritizes bosses
  | "pet_master"      // Heavy pet investment
  | "ghost"           // Frequent offline periods
  | "balanced";       // No strong preference

interface PlaystyleProfile {
  primaryType: PlaystyleType;
  secondaryType?: PlaystyleType;
  metrics: PlaystyleMetrics;
  affinities: Record<string, number>; // Species/element affinities
  worldAdjustments: WorldAdjustment[]; // Active world modifications
  detectedAt: number;
  lastUpdated: number;
}

interface WorldAdjustment {
  type: string;                  // "elite_spawn_rate", "boss_respawn_time", etc.
  value: number;                 // Modifier value
  reason: string;                // Why this adjustment exists
  expiresAt?: number;           // If temporary
}
```

### 3. World Memory System

```typescript
// Ecological state
interface EcologicalState {
  speciesPopulation: Record<string, number>; // Species ID -> population
  speciesRarity: Record<string, number>;     // Species ID -> rarity multiplier
  lastMajorEvent: number;
  economyState: EconomyState;
}

interface EconomyState {
  inflationRate: number;         // Global price modifier
  goldSupply: number;            // Total gold in circulation
  rareItemSupply: Record<string, number>; // Item ID -> supply
  lastMarketShift: number;
}

// World events
interface WorldEvent {
  id: string;
  type: "population_change" | "economy_shift" | "monster_migration" | "realm_expansion";
  trigger: string;               // What caused this event
  description: string;
  effects: WorldEventEffect[];
  startTime: number;
  duration?: number;            // null = permanent
  isResolved: boolean;
}

interface WorldEventEffect {
  target: string;                // "species:slime", "economy", "drop_rate"
  modifier: number;              // Multiplier or absolute value
  type: "multiply" | "add" | "set";
}

// Complete world memory
interface WorldMemory {
  ecological: EcologicalState;
  activeEvents: WorldEvent[];
  eventHistory: WorldEvent[];
  realityShifts: RealityShift[];
}
```

### 4. Reality Shift System

```typescript
interface RealityShift {
  id: string;
  name: string;
  description: string;
  modifiers: RealityModifier[];
  startTime: number;
  duration: number;
  isNegative: boolean;
}

interface RealityModifier {
  target: string;                // "critical_damage", "slime_king", "gold_drop", etc.
  operation: "multiply" | "add" | "set";
  value: number;
  description: string;
}
```

### 5. Offline Simulation System

```typescript
interface OfflineSession {
  startTime: number;
  endTime: number;
  duration: number;             // seconds
  petActions: PetOfflineAction[];
  worldEvents: OfflineWorldEvent[];
  rewards: OfflineReward[];
  risks: OfflineRisk[];
}

interface PetOfflineAction {
  petId: string;
  monstersEncountered: number;
  monstersDefeated: number;
  damageDealt: number;
  damageTaken: number;
  survived: boolean;
}

interface OfflineWorldEvent {
  type: "goblin_raid" | "dragon_attack" | "monster_migration" | "resource_loss";
  description: string;
  impact: string;
  severity: "low" | "medium" | "high";
}

interface OfflineReward {
  type: "gold" | "item" | "monster_unlock";
  amount: number;
  itemId?: string;
  monsterId?: string;
}

interface OfflineRisk {
  type: "pet_death" | "resource_loss" | "monster_strength";
  description: string;
  probability: number;
  actualized: boolean;
}
```

### 6. Soul Capture System

```typescript
interface SoulAffinity {
  speciesId: string;
  defeats: number;
  affinity: number;             // 0-100
  lastDefeat: number;
  captureAvailable: boolean;
}

interface SoulCaptureOffer {
  monsterId: string;
  speciesId: string;
  affinity: number;
  offerTime: number;
  expiresAt: number;
  accepted?: boolean;
  declined?: boolean;
}
```

---

## System Relationships

### Memory Flow

```
Player Action
    ↓
Record in Monster Memory (if monster involved)
    ↓
Update Kill Patterns
    ↓
Check Adaptation Thresholds
    ↓
If threshold reached → Spawn Variant
    ↓
Update Player Playstyle Metrics
    ↓
Check Playstyle Classification
    ↓
If classification changed → Apply World Adjustments
    ↓
Check World Event Triggers
    ↓
If trigger met → Spawn World Event
    ↓
Update Ecological State
```

### Offline Simulation Flow

```
Player Goes Offline
    ↓
Calculate Offline Duration
    ↓
Simulate Pet Actions (based on pet level, monster memory)
    ↓
Simulate World Events (based on ecological state, player profile)
    ↓
Calculate Rewards (based on success, duration)
    ↓
Calculate Risks (based on duration, nemesis status)
    ↓
Generate Offline Report
    ↓
Apply Results to Game State
```

### Reality Shift Flow

```
Daily/Session Start
    ↓
Generate Random Reality Shift
    ↓
Apply Modifiers to Game State
    ↓
Notify Player
    ↓
Monitor Player Progress
    ↓
If player struggling → Reduce negative modifiers
    ↓
If shift expires → Remove modifiers
```

---

## Firestore Data Structure

```
players/{uid}
  ├── playerStats (existing)
  ├── gameState (existing)
  ├── monsterMemory: {
  │     speciesId: {
  │         identity: {...},
  │         history: {...},
  │         killPattern: {...},
  │         adaptation: {...}
  │     }
  │ }
  ├── playstyleProfile: {
  │     primaryType: string,
  │     metrics: {...},
  │     affinities: {...},
  │     worldAdjustments: [...]
  │ }
  ├── soulAffinities: {
  │     speciesId: { defeats, affinity, ... }
  │ }
  ├── offlineSessions: [...]
  └── worldEvents: [...]

world/global
  ├── ecologicalState: {...}
  ├── activeEvents: [...]
  ├── realityShifts: [...]
  └── economyState: {...}
```

---

## Implementation Priority

### Phase 1: Foundation (Current)
1. Monster Memory System
2. Player Playstyle Profile System

### Phase 2: Adaptation
3. Monster Adaptation/Evolution
4. World Events System

### Phase 3: Simulation
5. Offline Simulation
6. Reality Shift

### Phase 4: Advanced
7. Soul Capture/Pet Recruitment
8. Prestige/World Curse

---

## Key Design Decisions

1. **Memory Persistence**: All memory stored in Firestore, not localStorage
2. **Incremental Updates**: Memory updates happen asynchronously to avoid blocking gameplay
3. **Fallback Mechanism**: If Firestore fails, use localStorage cache
4. **Privacy**: No personal data in memory, only game behavior patterns
5. **Scalability**: Memory data compressed and pruned for old/irrelevant entries
6. **Performance**: Critical memory data cached in React state for instant access
