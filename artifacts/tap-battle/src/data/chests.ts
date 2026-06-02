import type { ChestRarity, ChestReward } from "../types";

export const CHEST_REWARDS: Record<ChestRarity, ChestReward> = {
  common: {
    rarity: "common",
    scoreMin: 100,
    scoreMax: 500,
    coinMin: 0,
    coinMax: 2,
    boosterChance: 0,
  },
  rare: {
    rarity: "rare",
    scoreMin: 500,
    scoreMax: 2000,
    coinMin: 1,
    coinMax: 5,
    boosterChance: 0.1,
    booster: "damage_x2",
  },
  epic: {
    rarity: "epic",
    scoreMin: 2000,
    scoreMax: 8000,
    coinMin: 3,
    coinMax: 10,
    boosterChance: 0.25,
    booster: "damage_x2",
  },
  legendary: {
    rarity: "legendary",
    scoreMin: 8000,
    scoreMax: 30000,
    coinMin: 8,
    coinMax: 25,
    boosterChance: 0.5,
    booster: "damage_x3",
  },
  mythic: {
    rarity: "mythic",
    scoreMin: 30000,
    scoreMax: 100000,
    coinMin: 20,
    coinMax: 50,
    boosterChance: 0.9,
    booster: "score_x2",
  },
};

export const CHEST_COLORS: Record<ChestRarity, string> = {
  common: "#8b7355",
  rare: "#4169e1",
  epic: "#9400d3",
  legendary: "#ffd700",
  mythic: "#ff4500",
};

export const CHEST_GLOWS: Record<ChestRarity, string> = {
  common: "rgba(139, 115, 85, 0.4)",
  rare: "rgba(65, 105, 225, 0.5)",
  epic: "rgba(148, 0, 211, 0.5)",
  legendary: "rgba(255, 215, 0, 0.6)",
  mythic: "rgba(255, 69, 0, 0.7)",
};

export const CHEST_EMOJIS: Record<ChestRarity, string> = {
  common: "📦",
  rare: "🎁",
  epic: "💜",
  legendary: "🌟",
  mythic: "💎",
};

export function rollChestRarity(level: number): ChestRarity {
  const boost = Math.min(level * 0.002, 0.3);
  const r = Math.random();
  if (r < 0.01 + boost * 0.3) return "mythic";
  if (r < 0.05 + boost * 0.5) return "legendary";
  if (r < 0.15 + boost * 0.8) return "epic";
  if (r < 0.4 + boost) return "rare";
  return "common";
}

export function generateChestReward(rarity: ChestRarity, level: number) {
  const def = CHEST_REWARDS[rarity];
  const levelMultiplier = 1 + level * 0.1;
  const scoreReward = Math.floor(
    (def.scoreMin + Math.random() * (def.scoreMax - def.scoreMin)) *
      levelMultiplier
  );
  const coinReward = Math.floor(
    def.coinMin + Math.random() * (def.coinMax - def.coinMin + 1)
  );
  const booster =
    Math.random() < def.boosterChance ? def.booster : undefined;
  return { scoreReward, coinReward, booster };
}
