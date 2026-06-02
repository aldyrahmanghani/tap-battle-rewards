export interface UpgradeDefinition {
  id: string;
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

export const UPGRADE_DEFINITIONS: Record<string, UpgradeDefinition> = {
  damage: {
    id: "damage",
    name: "Tap Damage",
    description: "Increase damage dealt per tap",
    emoji: "⚔️",
    baseCost: 50,
    costMultiplier: 1.8,
    baseValue: 1,
    valuePerLevel: 1,
    maxLevel: 9999,
    unit: "DMG",
  },
  critChance: {
    id: "critChance",
    name: "Critical Chance",
    description: "Increase chance to land a critical hit",
    emoji: "🎯",
    baseCost: 100,
    costMultiplier: 2.0,
    baseValue: 0,
    valuePerLevel: 2,
    maxLevel: 45,
    unit: "%",
  },
  critDamage: {
    id: "critDamage",
    name: "Critical Damage",
    description: "Multiply critical hit damage",
    emoji: "💥",
    baseCost: 150,
    costMultiplier: 2.0,
    baseValue: 200,
    valuePerLevel: 25,
    maxLevel: 200,
    unit: "%",
  },
  autoDamage: {
    id: "autoDamage",
    name: "Auto Attack",
    description: "Deal damage automatically every second",
    emoji: "⚡",
    baseCost: 500,
    costMultiplier: 2.2,
    baseValue: 0,
    valuePerLevel: 0.5,
    maxLevel: 9999,
    unit: "DPS",
  },
  scoreMultiplier: {
    id: "scoreMultiplier",
    name: "Score Multiplier",
    description: "Multiply all score gained",
    emoji: "⭐",
    baseCost: 200,
    costMultiplier: 2.5,
    baseValue: 100,
    valuePerLevel: 10,
    maxLevel: 900,
    unit: "%",
  },
};

export function getUpgradeCost(id: string, currentLevel: number): number {
  const def = UPGRADE_DEFINITIONS[id];
  if (!def) return Infinity;
  return Math.floor(def.baseCost * Math.pow(def.costMultiplier, currentLevel));
}

export function getUpgradeValue(id: string, level: number): number {
  const def = UPGRADE_DEFINITIONS[id];
  if (!def) return 0;
  return def.baseValue + level * def.valuePerLevel;
}
