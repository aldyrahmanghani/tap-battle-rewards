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
  // Game state fields
  upgrades?: UpgradeState;
  currentLevel?: number;
  boosters?: ActiveBooster[];
  dailyMissions?: DailyMission[];
  missionDate?: string;
  pet?: PetState;
  skillCooldowns?: Partial<Record<SkillId, number>>;
  // Advanced systems fields
  monsterMemory?: Record<string, MonsterMemory>;
  playstyleProfile?: PlaystyleProfile;
}

// Monster Memory System
export interface MonsterIdentity {
  id: string;
  speciesId: string;
  variantId?: string;
  birthTime: number;
}

export interface MonsterHistory {
  encounters: number;
  defeats: number;
  escapes: number;
  lastEncounterTime: number;
  lastDefeatTime?: number;
  damageReceived: number;
  damageDealt: number;
}

export interface KillPattern {
  byFire: number;
  byCritical: number;
  byPet: number;
  bySkill: Record<string, number>;
  bySpamClick: number;
  avgTimeToKill: number;
}

export interface Adaptation {
  type: "fire_resistant" | "crit_shield" | "pet_hunter" | "spam_armor" | "skill_immune";
  value: number;
  source: string;
}

export interface MonsterAdaptation {
  currentVariant: string;
  adaptations: Adaptation[];
  adaptationProgress: Record<string, number>;
}

export interface NemesisStatus {
  isActive: boolean;
  strengthMultiplier: number;
  lastEncounter: number;
  revengeCount: number;
}

export interface MonsterMemory {
  identity: MonsterIdentity;
  history: MonsterHistory;
  killPattern: KillPattern;
  adaptation: MonsterAdaptation;
  nemesisStatus?: NemesisStatus;
}

// Playstyle Profile System
export interface PlaystyleMetrics {
  totalKills: number;
  totalBossKills: number;
  totalChestsOpened: number;
  totalPlayTime: number;
  avgTimeBetweenKills: number;
  skillUsageFrequency: Record<string, number>;
  petUsageRatio: number;
  criticalHitRate: number;
  skipRate: number;
  offlineTime: number;
  sessionCount: number;
}

export type PlaystyleType = 
  | "aggressive"
  | "collector"
  | "speedrunner"
  | "boss_hunter"
  | "pet_master"
  | "ghost"
  | "balanced";

export interface WorldAdjustment {
  type: string;
  value: number;
  reason: string;
  expiresAt?: number;
}

export interface PlaystyleProfile {
  primaryType: PlaystyleType;
  secondaryType?: PlaystyleType;
  metrics: PlaystyleMetrics;
  affinities: Record<string, number>;
  worldAdjustments: WorldAdjustment[];
  detectedAt: number;
  lastUpdated: number;
}

export interface UpgradeState {
  damage: number;
  roundDuration: number;
  bonusChance: number;
}

export type RoundPhase = "idle" | "playing" | "ended";

export interface RoundState {
  phase: RoundPhase;
  timeLeft: number;
  score: number;
  pendingCoins: number;
  rewardClaimed: boolean;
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
  | "daily_gift"
  | "round_double";

export interface Monster {
  id: string;
  name: string;
  world: number;
  worldName: string;
  tier: MonsterTier;
  emoji: string;
  /** Optional static sprite at /monsters/{id}.svg (Vite public folder) */
  spriteUrl?: string;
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

export type DamageType = "normal" | "combo" | "crit" | "skill" | "pet";

export type SkillId = "fireball" | "rage" | "critical_strike";

export type ShakeIntensity = "none" | "light" | "heavy";

export interface DamageFloat {
  id: string;
  damage: number;
  isCrit: boolean;
  isCombo: boolean;
  damageType: DamageType;
  x: number;
  y: number;
}

export interface LootDrop {
  id: string;
  rarity: ChestRarity;
  scoreBonus: number;
  coinBonus: number;
  x: number;
  y: number;
  createdAt: number;
}

export interface PetState {
  id: string;
  level: number;
  unlocked: boolean;
}

export interface ActiveEffects {
  rageUntil: number;
  guaranteedCritsLeft: number;
}

export interface BossBattleState {
  active: boolean;
  timeLeft: number;
  defeatedInTime: boolean;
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
  round: RoundState;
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
  shakeIntensity: ShakeIntensity;
  isThrottled: boolean;
  skillCooldowns: Partial<Record<SkillId, number>>;
  activeEffects: ActiveEffects;
  pet: PetState;
  lootDrops: LootDrop[];
  bossBattle: BossBattleState;
  lastHitDamage: number;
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
