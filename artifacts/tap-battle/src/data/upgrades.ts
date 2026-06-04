import type { UpgradeState } from "../types";

export interface UpgradeDefinition {
  id: keyof UpgradeState;
  name: string;
  description: string;
  emoji: string;
  baseCost: number;
  costMultiplier: number;
  baseValue: number;
  valuePerLevel: number;
  maxLevel: number;
  unit: string;
}

export const UPGRADE_DEFINITIONS: Record<keyof UpgradeState, UpgradeDefinition> = {
  damage: {
    id: "damage",
    name: "Damage Tap",
    description: "Lebih cepat menghancurkan objek",
    emoji: "⚔️",
    baseCost: 25,
    costMultiplier: 1.75,
    baseValue: 1,
    valuePerLevel: 1,
    maxLevel: 999,
    unit: "DMG",
  },
  roundDuration: {
    id: "roundDuration",
    name: "Durasi Ronde",
    description: "Waktu bermain per ronde (30–60 detik)",
    emoji: "⏱️",
    baseCost: 40,
    costMultiplier: 1.9,
    baseValue: 0,
    valuePerLevel: 3,
    maxLevel: 10,
    unit: "dtk",
  },
  bonusChance: {
    id: "bonusChance",
    name: "Peluang Bonus",
    description: "Peluang hadiah skor ekstra saat objek hancur",
    emoji: "🎁",
    baseCost: 35,
    costMultiplier: 1.85,
    baseValue: 0,
    valuePerLevel: 1,
    maxLevel: 50,
    unit: "%",
  },
};

export function getUpgradeCost(id: keyof UpgradeState, currentLevel: number): number {
  const def = UPGRADE_DEFINITIONS[id];
  return Math.floor(def.baseCost * Math.pow(def.costMultiplier, currentLevel));
}

export function getUpgradeValue(id: keyof UpgradeState, level: number): number {
  const def = UPGRADE_DEFINITIONS[id];
  return def.baseValue + level * def.valuePerLevel;
}

export function createDefaultUpgrades(): UpgradeState {
  return { damage: 0, roundDuration: 0, bonusChance: 0 };
}

/** Migrasi save lama ke 3 upgrade baru. */
export function migrateUpgrades(raw: Record<string, number> | undefined): UpgradeState {
  if (!raw) return createDefaultUpgrades();
  return {
    damage: raw.damage ?? 0,
    roundDuration: raw.roundDuration ?? 0,
    bonusChance: raw.bonusChance ?? raw.critChance ?? 0,
  };
}
