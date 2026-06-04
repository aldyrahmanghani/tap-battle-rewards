/**
 * Phase 2 system stubs — implement incrementally without breaking Phase 1.
 * Each module exposes a narrow interface the GameContext can adopt later.
 */

export interface PrestigeState {
  rebirthCount: number;
  permanentMultiplier: number;
  lastRebirthAt: number | null;
}

export interface DungeonRun {
  id: string;
  floor: number;
  startedAt: number;
  completed: boolean;
}

export interface DailyRewardState {
  lastClaimDate: string | null;
  streakDay: number;
}

export interface AchievementProgress {
  id: string;
  progress: number;
  unlockedAt: number | null;
}

export interface WorldProgress {
  worldId: number;
  unlocked: boolean;
  highestLevel: number;
}

export interface PetEvolution {
  petId: string;
  stage: number;
  evolvedAt: number | null;
}

export interface OfflineRewardSnapshot {
  lastActiveAt: number;
  pendingCoins: number;
  pendingScore: number;
}

/** Placeholder calculators — wire in Phase 2 */
export const Phase2Systems = {
  prestige: {
    canRebirth: (_score: number, _minScore: number) => false,
    calcPermanentBonus: (rebirthCount: number) => 1 + rebirthCount * 0.05,
  },
  dungeon: {
    maxFloors: 10,
    rewardMultiplier: (floor: number) => 1 + floor * 0.1,
  },
  dailyReward: {
    maxStreak: 7,
  },
  achievement: {
    ids: ["first_boss", "combo_50", "prestige_1"] as const,
  },
  worlds: {
    count: 10,
    unlockEveryLevels: 10,
  },
  petEvolution: {
    stagesRequired: [5, 15, 30],
  },
  offline: {
    maxHours: 8,
    coinsPerHour: 50,
  },
} as const;

export type Phase2SystemKey = keyof typeof Phase2Systems;
