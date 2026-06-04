// Proof-of-Concept: Player Playstyle Profile System
// Core logic for analyzing player behavior and adjusting the world accordingly

import type {
  PlaystyleProfile,
  PlaystyleMetrics,
  PlaystyleType,
  WorldAdjustment,
} from "./types";

// Thresholds for playstyle classification
const PLAYSTYLE_THRESHOLDS = {
  aggressive: {
    minKillsPerMinute: 2,
    minCombatRatio: 0.7, // 70% of time in combat
  },
  collector: {
    minChestsPerKill: 0.3,
    minRareItemRate: 0.1,
  },
  speedrunner: {
    maxAvgTimeBetweenKills: 3, // seconds
    minSkipRate: 0.2,
  },
  boss_hunter: {
    minBossKillRatio: 0.15, // 15% of kills are bosses
    minBossFocus: 0.3, // 30% of time on boss content
  },
  pet_master: {
    minPetUsageRatio: 0.4, // 40% of damage from pet
    minPetInvestment: 1000, // coins spent on pet
  },
  ghost: {
    minOfflineRatio: 0.5, // 50% of time offline
    minSessionGap: 3600000, // 1 hour between sessions
  },
};

// World adjustments for each playstyle
const PLAYSTYLE_ADJUSTMENTS: Record<PlaystyleType, WorldAdjustment[]> = {
  aggressive: [
    {
      type: "elite_spawn_rate",
      value: 1.5,
      reason: "You seek constant battle. The strong seek you back.",
    },
    {
      type: "combat_reward_multiplier",
      value: 1.3,
      reason: "Your aggression is rewarded with richer combat spoils.",
    },
    {
      type: "monster_aggression",
      value: 1.4,
      reason: "Monsters sense your bloodlust and respond in kind.",
    },
  ],
  collector: [
    {
      type: "rare_drop_rate",
      value: 1.5,
      reason: "The world recognizes your dedication to collection.",
    },
    {
      type: "boss_suspicion",
      value: 1.3,
      reason: "Bosses grow wary of your farming habits.",
    },
    {
      type: "chest_spawn_rate",
      value: 1.4,
      reason: "Fortune favors the persistent collector.",
    },
  ],
  speedrunner: [
    {
      type: "boss_time_limit",
      value: 0.7,
      reason: "You move fast. The world moves faster.",
    },
    {
      type: "speed_bonus_multiplier",
      value: 1.5,
      reason: "Speed is rewarded in this realm.",
    },
    {
      type: "monster_respawn_time",
      value: 0.6,
      reason: "The world adapts to your pace.",
    },
  ],
  boss_hunter: [
    {
      type: "mini_boss_spawn_rate",
      value: 1.8,
      reason: "You seek only the strongest. The strong seek you back.",
    },
    {
      type: "boss_respawn_time",
      value: 0.6,
      reason: "Bosses return faster for worthy challengers.",
    },
    {
      type: "boss_drop_quality",
      value: 1.4,
      reason: "Legendary hunters deserve legendary rewards.",
    },
  ],
  pet_master: [
    {
      type: "pet_damage_bonus",
      value: 1.3,
      reason: "Your bond with your pet empowers them beyond normal limits.",
    },
    {
      type: "monster_fear_pet",
      value: 0.7,
      reason: "Monsters have learned to fear your companion.",
    },
    {
      type: "pet_exp_rate",
      value: 1.5,
      reason: "Your dedication to pet training accelerates their growth.",
    },
  ],
  ghost: [
    {
      type: "fresh_start_effect",
      value: 1.2,
      reason: "The world has partially forgotten you. Opportunities await.",
    },
    {
      type: "offline_reward_multiplier",
      value: 1.5,
      reason: "Long absences bring accumulated rewards.",
    },
    {
      type: "monster_surprise",
      value: 1.3,
      reason: "Monsters have grown bold in your absence.",
    },
  ],
  balanced: [],
};

/**
 * Create initial playstyle profile
 */
export function createInitialPlaystyleProfile(): PlaystyleProfile {
  return {
    primaryType: "balanced",
    metrics: {
      totalKills: 0,
      totalBossKills: 0,
      totalChestsOpened: 0,
      totalPlayTime: 0,
      avgTimeBetweenKills: 0,
      skillUsageFrequency: {},
      petUsageRatio: 0,
      criticalHitRate: 0,
      skipRate: 0,
      offlineTime: 0,
      sessionCount: 0,
    },
    affinities: {},
    worldAdjustments: [],
    detectedAt: Date.now(),
    lastUpdated: Date.now(),
  };
}

/**
 * Record a kill in playstyle metrics
 */
export function recordKill(
  profile: PlaystyleProfile,
  isBoss: boolean,
  timeSinceLastKill: number,
  damageSource: "tap" | "pet" | "skill"
): PlaystyleProfile {
  const metrics = { ...profile.metrics };
  
  metrics.totalKills++;
  if (isBoss) metrics.totalBossKills++;
  
  // Update average time between kills
  const totalTime = metrics.avgTimeBetweenKills * (metrics.totalKills - 1);
  metrics.avgTimeBetweenKills = (totalTime + timeSinceLastKill) / metrics.totalKills;
  
  // Update pet usage ratio
  if (damageSource === "pet") {
    metrics.petUsageRatio = (metrics.petUsageRatio * (metrics.totalKills - 1) + 1) / metrics.totalKills;
  } else {
    metrics.petUsageRatio = (metrics.petUsageRatio * (metrics.totalKills - 1)) / metrics.totalKills;
  }
  
  return {
    ...profile,
    metrics,
    lastUpdated: Date.now(),
  };
}

/**
 * Record a chest opening
 */
export function recordChestOpen(profile: PlaystyleProfile): PlaystyleProfile {
  return {
    ...profile,
    metrics: {
      ...profile.metrics,
      totalChestsOpened: profile.metrics.totalChestsOpened + 1,
    },
    lastUpdated: Date.now(),
  };
}

/**
 * Record skill usage
 */
export function recordSkillUsage(profile: PlaystyleProfile, skillId: string): PlaystyleProfile {
  const skillUsage = { ...profile.metrics.skillUsageFrequency };
  skillUsage[skillId] = (skillUsage[skillId] || 0) + 1;
  
  return {
    ...profile,
    metrics: {
      ...profile.metrics,
      skillUsageFrequency: skillUsage,
    },
    lastUpdated: Date.now(),
  };
}

/**
 * Record play time
 */
export function recordPlayTime(profile: PlaystyleProfile, seconds: number): PlaystyleProfile {
  return {
    ...profile,
    metrics: {
      ...profile.metrics,
      totalPlayTime: profile.metrics.totalPlayTime + seconds,
    },
    lastUpdated: Date.now(),
  };
}

/**
 * Record offline time
 */
export function recordOfflineTime(profile: PlaystyleProfile, seconds: number): PlaystyleProfile {
  return {
    ...profile,
    metrics: {
      ...profile.metrics,
      offlineTime: profile.metrics.offlineTime + seconds,
      sessionCount: profile.metrics.sessionCount + 1,
    },
    lastUpdated: Date.now(),
  };
}

/**
 * Record critical hit
 */
export function recordCriticalHit(profile: PlaystyleProfile): PlaystyleProfile {
  const totalHits = profile.metrics.totalKills * 10; // Estimate
  const critCount = Math.floor(profile.metrics.criticalHitRate * totalHits) + 1;
  
  return {
    ...profile,
    metrics: {
      ...profile.metrics,
      criticalHitRate: critCount / (totalHits + 1),
    },
    lastUpdated: Date.now(),
  };
}

/**
 * Record skip action
 */
export function recordSkip(profile: PlaystyleProfile): PlaystyleProfile {
  const totalActions = profile.metrics.totalKills + profile.metrics.totalChestsOpened;
  const skipCount = Math.floor(profile.metrics.skipRate * totalActions) + 1;
  
  return {
    ...profile,
    metrics: {
      ...profile.metrics,
      skipRate: skipCount / (totalActions + 1),
    },
    lastUpdated: Date.now(),
  };
}

/**
 * Calculate playstyle classification
 */
export function calculatePlaystyle(profile: PlaystyleProfile): PlaystyleType {
  const metrics = profile.metrics;
  
  // Need minimum data to classify
  if (metrics.totalKills < 50) {
    return "balanced";
  }
  
  const scores: Record<PlaystyleType, number> = {
    aggressive: 0,
    collector: 0,
    speedrunner: 0,
    boss_hunter: 0,
    pet_master: 0,
    ghost: 0,
    balanced: 0,
  };
  
  // Calculate aggressive score
  const killsPerMinute = metrics.totalKills / (metrics.totalPlayTime / 60);
  if (killsPerMinute >= PLAYSTYLE_THRESHOLDS.aggressive.minKillsPerMinute) {
    scores.aggressive += 2;
  }
  
  // Calculate collector score
  const chestsPerKill = metrics.totalChestsOpened / metrics.totalKills;
  if (chestsPerKill >= PLAYSTYLE_THRESHOLDS.collector.minChestsPerKill) {
    scores.collector += 2;
  }
  
  // Calculate speedrunner score
  if (metrics.avgTimeBetweenKills <= PLAYSTYLE_THRESHOLDS.speedrunner.maxAvgTimeBetweenKills) {
    scores.speedrunner += 2;
  }
  if (metrics.skipRate >= PLAYSTYLE_THRESHOLDS.speedrunner.minSkipRate) {
    scores.speedrunner += 1;
  }
  
  // Calculate boss hunter score
  const bossKillRatio = metrics.totalBossKills / metrics.totalKills;
  if (bossKillRatio >= PLAYSTYLE_THRESHOLDS.boss_hunter.minBossKillRatio) {
    scores.boss_hunter += 2;
  }
  
  // Calculate pet master score
  if (metrics.petUsageRatio >= PLAYSTYLE_THRESHOLDS.pet_master.minPetUsageRatio) {
    scores.pet_master += 2;
  }
  
  // Calculate ghost score
  const totalTime = metrics.totalPlayTime + metrics.offlineTime;
  const offlineRatio = metrics.offlineTime / totalTime;
  if (offlineRatio >= PLAYSTYLE_THRESHOLDS.ghost.minOfflineRatio) {
    scores.ghost += 2;
  }
  
  // Find highest score
  let maxScore = 0;
  let primaryType: PlaystyleType = "balanced";
  
  for (const [type, score] of Object.entries(scores)) {
    if (score > maxScore) {
      maxScore = score;
      primaryType = type as PlaystyleType;
    }
  }
  
  return primaryType;
}

/**
 * Update playstyle profile with new classification
 */
export function updatePlaystyleClassification(profile: PlaystyleProfile): PlaystyleProfile {
  const newType = calculatePlaystyle(profile);
  
  // If type changed, apply new world adjustments
  if (newType !== profile.primaryType) {
    const newAdjustments = PLAYSTYLE_ADJUSTMENTS[newType].map(adj => ({
      ...adj,
      expiresAt: Date.now() + 86400000, // 24 hours
    }));
    
    return {
      ...profile,
      primaryType: newType,
      worldAdjustments: newAdjustments,
      lastUpdated: Date.now(),
    };
  }
  
  return profile;
}

/**
 * Generate playstyle announcement
 */
export function generatePlaystyleAnnouncement(profile: PlaystyleProfile, playerName: string): string {
  const type = profile.primaryType;
  
  const announcements: Record<PlaystyleType, string> = {
    aggressive: `🔍 PLAYSTYLE ANALYSIS COMPLETE\n\nThe world has observed you.\nYour designation: [AGGRESSIVE]\n\n"You seek constant battle. The strong seek you back."\n\nWorld adjustment active:\n- Elite monsters now patrol your area\n- Combat rewards: +30%\n- Monster aggression: +40%`,
    collector: `🔍 PLAYSTYLE ANALYSIS COMPLETE\n\nThe world has observed you.\nYour designation: [COLLECTOR]\n\n"You value treasures above all. The treasures value you."\n\nWorld adjustment active:\n- Rare drop rate: +50%\n- Chest spawn rate: +40%\n- Boss suspicion: +30%`,
    speedrunner: `🔍 PLAYSTYLE ANALYSIS COMPLETE\n\nThe world has observed you.\nYour designation: [SPEEDRUNNER]\n\n"You move with purpose. The world adapts to your pace."\n\nWorld adjustment active:\n- Boss time limit: -30%\n- Speed bonus: +50%\n- Monster respawn time: -40%`,
    boss_hunter: `🔍 PLAYSTYLE ANALYSIS COMPLETE\n\nThe world has observed you.\nYour designation: [BOSS HUNTER]\n\n"You seek only the strongest. The strong seek you back."\n\nWorld adjustment active:\n- Elite monsters now patrol your area\n- Boss respawn time: -40%\n- Legendary chest chance: +40%`,
    pet_master: `🔍 PLAYSTYLE ANALYSIS COMPLETE\n\nThe world has observed you.\nYour designation: [PET MASTER]\n\n"Your bond with your companion is extraordinary."\n\nWorld adjustment active:\n- Pet damage: +30%\n- Monster fear of pet: +30%\n- Pet experience rate: +50%`,
    ghost: `🔍 PLAYSTYLE ANALYSIS COMPLETE\n\nThe world has observed you.\nYour designation: [GHOST]\n\n"You vanish and return. The world forgets, then remembers."\n\nWorld adjustment active:\n- Fresh start effect: +20%\n- Offline rewards: +50%\n- Monster surprise: +30%`,
    balanced: `🔍 PLAYSTYLE ANALYSIS COMPLETE\n\nThe world has observed you.\nYour designation: [BALANCED]\n\n"You walk many paths. The world respects your versatility."\n\nNo world adjustments active.`,
  };
  
  return announcements[type];
}

/**
 * Get active world adjustments
 */
export function getActiveAdjustments(profile: PlaystyleProfile): WorldAdjustment[] {
  const now = Date.now();
  return profile.worldAdjustments.filter(adj => !adj.expiresAt || adj.expiresAt > now);
}

/**
 * Apply world adjustment to a value
 */
export function applyAdjustment(
  profile: PlaystyleProfile,
  adjustmentType: string,
  baseValue: number
): number {
  const activeAdjustments = getActiveAdjustments(profile);
  let modifier = 1.0;
  
  for (const adj of activeAdjustments) {
    if (adj.type === adjustmentType) {
      modifier *= adj.value;
    }
  }
  
  return baseValue * modifier;
}

/**
 * Update species affinity
 */
export function updateSpeciesAffinity(
  profile: PlaystyleProfile,
  speciesId: string,
  delta: number
): PlaystyleProfile {
  const affinities = { ...profile.affinities };
  affinities[speciesId] = (affinities[speciesId] || 0) + delta;
  
  // Clamp between -100 and 100
  affinities[speciesId] = Math.max(-100, Math.min(100, affinities[speciesId]));
  
  return {
    ...profile,
    affinities,
    lastUpdated: Date.now(),
  };
}

/**
 * Get species affinity description
 */
export function getAffinityDescription(profile: PlaystyleProfile, speciesId: string): string {
  const affinity = profile.affinities[speciesId] || 0;
  
  if (affinity >= 80) return "Legendary Hunter";
  if (affinity >= 50) return "Expert Slayer";
  if (affinity >= 20) return "Skilled Hunter";
  if (affinity <= -80) return "Nemesis";
  if (affinity <= -50) return "Enemy";
  if (affinity <= -20) return "Disliked";
  return "Neutral";
}
