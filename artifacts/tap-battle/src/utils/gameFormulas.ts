import type { UpgradeState, ActiveBooster, BoosterType } from "../types";

export function calcTapDamage(
  upgrades: UpgradeState,
  boosters: ActiveBooster[],
  level: number
): { damage: number; isCrit: boolean } {
  const baseDamage = 1 + upgrades.damage;
  const levelBonus = 1 + level * 0.01;
  let damage = baseDamage * levelBonus;

  const dmgBooster = getActiveMultiplier(boosters, ["damage_x2", "damage_x3"]);
  damage *= dmgBooster;

  const critChance = Math.min(upgrades.critChance * 2, 90) / 100;
  const isCrit = Math.random() < critChance;
  if (isCrit) {
    damage *= (upgrades.critDamage / 100);
  }

  return { damage: Math.ceil(damage), isCrit };
}

export function calcAutoDamage(
  upgrades: UpgradeState,
  boosters: ActiveBooster[],
  level: number
): number {
  if (upgrades.autoDamage === 0) return 0;
  const base = upgrades.autoDamage * (1 + level * 0.01);
  const autoBoost = getActiveMultiplier(boosters, ["auto_x2"]);
  return Math.ceil(base * autoBoost);
}

export function calcMonsterHp(baseHp: number, level: number): number {
  return Math.floor(baseHp * Math.pow(1.15, level - 1));
}

export function calcScoreReward(
  baseScore: number,
  upgrades: UpgradeState,
  boosters: ActiveBooster[],
  level: number
): number {
  const levelBonus = 1 + level * 0.05;
  const multiplier = upgrades.scoreMultiplier / 100;
  const boosterMult = getActiveMultiplier(boosters, ["score_x2"]);
  return Math.floor(baseScore * levelBonus * multiplier * boosterMult);
}

export function calcCoinReward(
  baseCoins: number,
  boosters: ActiveBooster[]
): number {
  const coinBoost = getActiveMultiplier(boosters, ["coin_x2"]);
  return Math.floor(baseCoins * coinBoost);
}

function getActiveMultiplier(
  boosters: ActiveBooster[],
  types: BoosterType[]
): number {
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
  const BOOSTER_DURATION = 5 * 60 * 1000; // 5 minutes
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
      b.type === type ? { ...b, expiresAt: Math.max(b.expiresAt, expiresAt) + BOOSTER_DURATION } : b
    );
  }
  return [
    ...current,
    { type, multiplier: BOOSTER_MULTIPLIERS[type], expiresAt },
  ];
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
