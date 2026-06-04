// Proof-of-Concept: Monster Memory & Identity System
// This system tracks every monster's interaction history with the player

export interface MonsterIdentity {
  id: string;                    // Unique instance ID: "Slime#4812"
  speciesId: string;             // Base species: "slime"
  variantId?: string;           // Evolved variant: "fire_resistant_slime"
  birthTime: number;            // When this instance was created
}

export interface MonsterHistory {
  encounters: number;           // Times this species encountered
  defeats: number;              // Times this species defeated
  escapes: number;              // Times this species escaped
  lastEncounterTime: number;    // Last time seen
  lastDefeatTime?: number;      // Last time killed
  damageReceived: number;       // Total damage taken from player
  damageDealt: number;          // Total damage dealt to player
}

export interface KillPattern {
  byFire: number;               // Killed by fire damage
  byCritical: number;           // Killed by critical hits
  byPet: number;                // Killed by pet attacks
  bySkill: Record<string, number>; // Killed by specific skills
  bySpamClick: number;          // Killed by rapid clicking
  avgTimeToKill: number;       // Average seconds to defeat
}

export interface Adaptation {
  type: "fire_resistant" | "crit_shield" | "pet_hunter" | "spam_armor" | "skill_immune";
  value: number;                // Adaptation strength (0-1)
  source: string;               // What triggered this adaptation
}

export interface MonsterAdaptation {
  currentVariant: string;       // Current variant ID
  adaptations: Adaptation[];    // Active adaptations
  adaptationProgress: Record<string, number>; // Progress to next variant
}

export interface NemesisStatus {
  isActive: boolean;
  strengthMultiplier: number;   // 1.5x, 2x, etc.
  lastEncounter: number;
  revengeCount: number;
}

export interface MonsterMemory {
  identity: MonsterIdentity;
  history: MonsterHistory;
  killPattern: KillPattern;
  adaptation: MonsterAdaptation;
  nemesisStatus?: NemesisStatus; // If rejected as pet
}

// Proof-of-Concept: Player Playstyle Profile System
// This system analyzes player behavior and adjusts the world accordingly

export interface PlaystyleMetrics {
  totalKills: number;
  totalBossKills: number;
  totalChestsOpened: number;
  totalPlayTime: number;
  avgTimeBetweenKills: number;
  skillUsageFrequency: Record<string, number>;
  petUsageRatio: number;        // Pet damage / total damage
  criticalHitRate: number;
  skipRate: number;             // How often player skips content
  offlineTime: number;          // Total time spent offline
  sessionCount: number;
}

export type PlaystyleType = 
  | "aggressive"      // High kill rate, frequent combat
  | "collector"       // Focus on farming, rare items
  | "speedrunner"     // Always rushing, fast clears
  | "boss_hunter"     // Prioritizes bosses
  | "pet_master"      // Heavy pet investment
  | "ghost"           // Frequent offline periods
  | "balanced";       // No strong preference

export interface WorldAdjustment {
  type: string;                  // "elite_spawn_rate", "boss_respawn_time", etc.
  value: number;                 // Modifier value
  reason: string;                // Why this adjustment exists
  expiresAt?: number;           // If temporary
}

export interface PlaystyleProfile {
  primaryType: PlaystyleType;
  secondaryType?: PlaystyleType;
  metrics: PlaystyleMetrics;
  affinities: Record<string, number>; // Species/element affinities
  worldAdjustments: WorldAdjustment[]; // Active world modifications
  detectedAt: number;
  lastUpdated: number;
}
