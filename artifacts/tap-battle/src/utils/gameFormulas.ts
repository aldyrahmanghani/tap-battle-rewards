import type { UpgradeState, ActiveBooster, BoosterType, ActiveEffects } from "../types";
import { getUpgradeValue } from "../data/upgrades";

const BASE_ROUND_SECONDS = 30;
const SECONDS_PER_DURATION_LEVEL = 3;
const MAX_ROUND_SECONDS = 60;
const SCORE_PER_COIN = 8;
const COMBO_WINDOW_MS = 2000;
const MAX_COMBO_BONUS = 2.5;
const BOSS_TIMER_SECONDS = 30;

export function getComboMultiplier(comboCount: number): number {
  if (comboCount <= 1) return 1;
  const bonus = Math.min(comboCount - 1, 50) * 0.04;
  return 1 + Math.min(bonus, MAX_COMBO_BONUS - 1);
}

export function getBossTimerSeconds(): number {
  return BOSS_TIMER_SECONDS;
}

export interface DamageCalcOptions {
  comboCount?: number;
  activeEffects?: ActiveEffects;
  forceCrit?: boolean;
  multiplier?: number;
}

export function calcTapDamage(
  upgrades: UpgradeState,
  boosters: ActiveBooster[],
  level: number,
  options: DamageCalcOptions = {}
): { damage: number; isCrit: boolean } {
  const { comboCount = 1, activeEffects, forceCrit = false, multiplier = 1 } = options;
  let damage = getUpgradeValue("damage", upgrades.damage);
  damage *= 1 + level * 0.01;
  damage *= getComboMultiplier(comboCount);

  const now = Date.now();
  if (activeEffects && activeEffects.rageUntil > now) {
    damage *= 2;
  }

  const dmgBooster = getActiveMultiplier(boosters, ["damage_x2", "damage_x3"]);
  damage *= dmgBooster;
  damage *= multiplier;

  const guaranteedCrit = forceCrit || (activeEffects?.guaranteedCritsLeft ?? 0) > 0;
  const critChance = Math.min(0.05 + upgrades.bonusChance * 0.015, 0.3);
  const isCrit = guaranteedCrit || Math.random() < critChance;
  if (isCrit) damage *= guaranteedCrit ? 2.5 : 1.5;

  return { damage: Math.ceil(damage), isCrit };
}

export function getShakeIntensity(damage: number, isCrit: boolean, maxHp: number): "none" | "light" | "heavy" {
  if (isCrit || damage >= maxHp * 0.15) return "heavy";
  if (damage >= maxHp * 0.05) return "light";
  return "none";
}

export function calcMonsterHp(baseHp: number, level: number): number {
  return Math.floor(baseHp * Math.pow(1.12, level - 1));
}

export function calcScoreReward(baseScore: number, level: number): number {
  const levelBonus = 1 + level * 0.05;
  const boosterMult = 1;
  return Math.max(1, Math.floor(baseScore * levelBonus * boosterMult));
}

/** Bonus skor instan saat objek hancur (tanpa popup). */
export function rollBonusScore(baseScore: number, bonusChanceLevel: number): number {
  const chance = 0.1 + bonusChanceLevel * 0.02;
  if (Math.random() >= chance) return 0;
  return Math.max(1, Math.floor(baseScore * (1 + Math.random() * 1.5)));
}

export function getRoundDurationSeconds(roundDurationLevel: number): number {
  return Math.min(
    MAX_ROUND_SECONDS,
    BASE_ROUND_SECONDS + roundDurationLevel * SECONDS_PER_DURATION_LEVEL
  );
}

export function scoreToCoins(roundScore: number): number {
  if (roundScore <= 0) return 0;
  return Math.max(1, Math.floor(roundScore / SCORE_PER_COIN));
}

function getActiveMultiplier(boosters: ActiveBooster[], types: BoosterType[]): number {
  const now = Date.now();
  let mult = 1;
  for (const b of boosters) {
    if (types.includes(b.type) && b.expiresAt > now) {
      mult = Math.max(mult, b.multiplier);
    }
  }
  return mult;
}

export function filterExpiredBoosters(boosters: ActiveBooster[]): ActiveBooster[] {
  const now = Date.now();
  return boosters.filter((b) => b.expiresAt > now);
}

export function addBooster(
  current: ActiveBooster[],
  type: BoosterType
): ActiveBooster[] {
  const BOOSTER_DURATION = 5 * 60 * 1000;
  const BOOSTER_MULTIPLIERS: Record<BoosterType, number> = {
    damage_x2: 2,
    damage_x3: 3,
    score_x2: 2,
    coin_x2: 2,
    auto_x2: 2,
  };
  const existing = current.find((b) => b.type === type);
  const expiresAt = Date.now() + BOOSTER_DURATION;
  if (existing) {
    return current.map((b) =>
      b.type === type
        ? { ...b, expiresAt: Math.max(b.expiresAt, expiresAt) + BOOSTER_DURATION }
        : b
    );
  }
  return [...current, { type, multiplier: BOOSTER_MULTIPLIERS[type], expiresAt }];
}

export function formatNumber(n: number): string {
  if (n >= 1e12) return (n / 1e12).toFixed(2) + "T";
  if (n >= 1e9) return (n / 1e9).toFixed(2) + "B";
  if (n >= 1e6) return (n / 1e6).toFixed(2) + "M";
  if (n >= 1e3) return (n / 1e3).toFixed(1) + "K";
  return n.toString();
}

export function getLevelFromScore(score: number): number {
  return Math.floor(Math.sqrt(score / 100)) + 1;
}
