export interface PlayerStats {
  uid: string;
  displayName: string;
  photoURL: string | null;
  email: string | null;
  level: number;
  score: number;
  coins: number;
  monstersDefeated: number;
  bossesDefeated: number;
  chestsOpened: number;
  totalPlayTime: number;
  lastLoginDate: string;
  loginStreak: number;
  loginStreakDay: number;
  lastSpinDate: string | null;
  lastWithdrawDate: string | null;
  dailyCoinsEarned: number;
  dailyCoinDate: string;
  adsWatched: number;
  lastGiftDate: string | null;
  giftStreak: number;
  deviceFingerprint: string;
  createdAt: number;
  isAdmin?: boolean;
  suspiciousFlags?: number;
}

export interface UpgradeState {
  damage: number;
  critChance: number;
  critDamage: number;
  autoDamage: number;
  scoreMultiplier: number;
}

export interface ActiveBooster {
  type: BoosterType;
  multiplier: number;
  expiresAt: number;
}

export type BoosterType =
  | "damage_x2"
  | "damage_x3"
  | "score_x2"
  | "coin_x2"
  | "auto_x2";

export type AdType =
  | "double_loot"
  | "double_damage"
  | "skip_spin"
  | "instant_chest"
  | "bonus_coins"
  | "daily_gift";

export interface Monster {
  id: string;
  name: string;
  world: number;
  worldName: string;
  tier: MonsterTier;
  emoji: string;
  baseHp: number;
  baseRewardScore: number;
  baseRewardCoins: number;
  chestDropChance: number;
  isBoss?: boolean;
  description?: string;
}

export type MonsterTier = "normal" | "elite" | "miniboss" | "boss";

export interface CurrentMonster {
  monster: Monster;
  currentHp: number;
  maxHp: number;
  level: number;
  isDefeated: boolean;
}

export type ChestRarity = "common" | "rare" | "epic" | "legendary" | "mythic";

export interface ChestReward {
  rarity: ChestRarity;
  scoreMin: number;
  scoreMax: number;
  coinMin: number;
  coinMax: number;
  boosterChance: number;
  booster?: BoosterType;
}

export interface PendingChest {
  rarity: ChestRarity;
  isLucky: boolean;
  scoreReward: number;
  coinReward: number;
  booster?: BoosterType;
}

export type MissionType =
  | "kill_monsters"
  | "kill_bosses"
  | "open_chests"
  | "reach_level"
  | "tap_count"
  | "watch_ads";

export interface DailyMission {
  id: string;
  type: MissionType;
  description: string;
  target: number;
  progress: number;
  completed: boolean;
  claimed: boolean;
  rewardCoins: number;
  rewardScore: number;
  rewardChestRarity?: ChestRarity;
}

export type WithdrawStatus = "pending" | "approved" | "rejected" | "paid";
export type WithdrawMethod = "dana" | "ovo" | "gopay" | "shopeepay";

export interface WithdrawRequest {
  id: string;
  uid: string;
  displayName: string;
  email: string;
  fullName: string;
  walletNumber: string;
  method: WithdrawMethod;
  coinAmount: number;
  status: WithdrawStatus;
  requestedAt: number;
  processedAt?: number;
  adminNote?: string;
}

export interface DailyLoginReward {
  day: number;
  coins: number;
  booster?: BoosterType;
  chestRarity?: ChestRarity;
  description: string;
}

export interface SpinSegment {
  label: string;
  type: "score" | "coins" | "booster" | "chest";
  value: number | BoosterType | ChestRarity;
  weight: number;
  color: string;
}

export type DamageType = "normal" | "combo" | "crit";

export interface DamageFloat {
  id: string;
  damage: number;
  isCrit: boolean;
  isCombo: boolean;
  damageType: DamageType;
  x: number;
  y: number;
}

export interface ClickParticle {
  id: string;
  x: number;
  y: number;
  createdAt: number;
}

export interface GameState {
  player: PlayerStats;
  upgrades: UpgradeState;
  currentMonster: CurrentMonster | null;
  currentLevel: number;
  pendingChest: PendingChest | null;
  showLuckyChest: boolean;
  luckyChestData: PendingChest | null;
  showBossWarning: boolean;
  dailyMissions: DailyMission[];
  missionDate: string;
  boosters: ActiveBooster[];
  damageFloats: DamageFloat[];
  clickParticles: ClickParticle[];
  isMuted: boolean;
  tapCount: number;
  autoTick: number;
  comboCount: number;
  lastTapTime: number;
  recentTapTimes: number[];
  screenShake: boolean;
  isThrottled: boolean;
}

export interface LeaderboardEntry {
  uid: string;
  displayName: string;
  photoURL: string | null;
  level: number;
  score: number;
  monstersDefeated: number;
  rank?: number;
}
