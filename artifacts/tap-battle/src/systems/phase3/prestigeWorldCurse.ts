// Prestige/World Curse System
// Advanced reset system with world-altering consequences

export interface PrestigeChoice {
  id: string;
  name: string;
  description: string;
  benefit: string;
  curse: string;
  curseType: "monster_strength" | "economy" | "time" | "ecology";
}

export interface WorldCurse {
  id: string;
  name: string;
  description: string;
  severity: "minor" | "moderate" | "major" | "catastrophic";
  effect: string;
  duration: number; // milliseconds
  startTime: number;
}

export interface PrestigeState {
  level: number;
  totalPrestiges: number;
  activeCurses: WorldCurse[];
  lastPrestigeTime: number;
}

// Prestige choices available to the player
const PRESTIGE_CHOICES: PrestigeChoice[] = [
  {
    id: "power_sacrifice",
    name: "Power Sacrifice",
    description: "Reset all progress for permanent damage bonus",
    benefit: "+5% permanent damage bonus per prestige",
    curse: "Monsters become 10% stronger permanently",
    curseType: "monster_strength",
  },
  {
    id: "wealth_pact",
    name: "Wealth Pact",
    description: "Reset all progress for permanent gold bonus",
    benefit: "+10% permanent gold bonus per prestige",
    curse: "Shop prices increase by 15% permanently",
    curseType: "economy",
  },
  {
    id: "time_distortion",
    name: "Time Distortion",
    description: "Reset all progress for faster progression",
    benefit: "+10% XP gain per prestige",
    curse: "Round duration reduced by 10% permanently",
    curseType: "time",
  },
  {
    id: "ecological_balance",
    name: "Ecological Balance",
    description: "Reset all progress for better drops",
    benefit: "+5% rare drop rate per prestige",
    curse: "Monster spawn rate decreases by 20% permanently",
    curseType: "ecology",
  },
];

// World curses that can be triggered
const WORLD_CURSES: WorldCurse[] = [
  {
    id: "monster_awakening",
    name: "Monster Awakening",
    description: "Monsters across the realm have grown stronger",
    severity: "moderate",
    effect: "All monsters have +25% HP and damage",
    duration: 86400000 * 7, // 7 days
    startTime: 0,
  },
  {
    id: "economic_collapse",
    name: "Economic Collapse",
    description: "The realm's economy has destabilized",
    severity: "major",
    effect: "Gold drops reduced by 30%, shop prices increased by 40%",
    duration: 86400000 * 5, // 5 days
    startTime: 0,
  },
  {
    id: "time_anomaly",
    name: "Time Anomaly",
    description: "Time flows erratically in the realm",
    severity: "minor",
    effect: "Round duration varies randomly between 50-150% of normal",
    duration: 86400000 * 3, // 3 days
    startTime: 0,
  },
  {
    id: "ecological_disaster",
    name: "Ecological Disaster",
    description: "The ecosystem has been severely damaged",
    severity: "catastrophic",
    effect: "Rare drop rate reduced by 50%, monster spawn rate reduced by 40%",
    duration: 86400000 * 10, // 10 days
    startTime: 0,
  },
];

/**
 * Get available prestige choices
 */
export function getPrestigeChoices(): PrestigeChoice[] {
  return PRESTIGE_CHOICES;
}

/**
 * Calculate prestige bonus based on choice and level
 */
export function calculatePrestigeBonus(choiceId: string, prestigeLevel: number): number {
  const choice = PRESTIGE_CHOICES.find(c => c.id === choiceId);
  if (!choice) return 0;

  switch (choiceId) {
    case "power_sacrifice":
      return prestigeLevel * 0.05; // 5% per level
    case "wealth_pact":
      return prestigeLevel * 0.10; // 10% per level
    case "time_distortion":
      return prestigeLevel * 0.10; // 10% per level
    case "ecological_balance":
      return prestigeLevel * 0.05; // 5% per level
    default:
      return 0;
  }
}

/**
 * Calculate curse penalty based on choice and level
 */
export function calculateCursePenalty(choiceId: string, prestigeLevel: number): number {
  const choice = PRESTIGE_CHOICES.find(c => c.id === choiceId);
  if (!choice) return 0;

  switch (choiceId) {
    case "power_sacrifice":
      return prestigeLevel * 0.10; // 10% per level
    case "wealth_pact":
      return prestigeLevel * 0.15; // 15% per level
    case "time_distortion":
      return prestigeLevel * 0.10; // 10% per level
    case "ecological_balance":
      return prestigeLevel * 0.20; // 20% per level
    default:
      return 0;
  }
}

/**
 * Trigger a random world curse based on prestige level
 */
export function triggerWorldCurse(prestigeLevel: number): WorldCurse | null {
  // Higher prestige = higher chance of curse
  const curseChance = Math.min(0.5, prestigeLevel * 0.05);
  
  if (Math.random() > curseChance) {
    return null;
  }

  const curse = WORLD_CURSES[Math.floor(Math.random() * WORLD_CURSES.length)];
  return {
    ...curse,
    id: `curse_${Date.now()}_${curse.id}`,
    startTime: Date.now(),
  };
}

/**
 * Check if a curse is still active
 */
export function isCurseActive(curse: WorldCurse): boolean {
  const now = Date.now();
  return now >= curse.startTime && now < curse.startTime + curse.duration;
}

/**
 * Get remaining curse duration
 */
export function getCurseRemainingDuration(curse: WorldCurse): number {
  const now = Date.now();
  const endTime = curse.startTime + curse.duration;
  return Math.max(0, endTime - now);
}

/**
 * Generate prestige confirmation message
 */
export function generatePrestigeConfirmation(choice: PrestigeChoice): string {
  return `⚠️ PRESTIGE CONFIRMATION\n\n` +
    `You are about to prestige with: ${choice.name}\n\n` +
    `Benefit: ${choice.benefit}\n` +
    `Curse: ${choice.curse}\n\n` +
    `This will reset ALL your progress.\n` +
    `Are you sure you want to continue?`;
}

/**
 * Generate curse notification
 */
export function generateCurseNotification(curse: WorldCurse): string {
  const remainingHours = (getCurseRemainingDuration(curse) / (1000 * 60 * 60)).toFixed(1);
  const severityEmoji = {
    minor: "⚠️",
    moderate: "⚡",
    major: "🔥",
    catastrophic: "💀",
  }[curse.severity];

  return `${severityEmoji} WORLD CURSE TRIGGERED\n\n` +
    `${curse.name}\n` +
    `${curse.description}\n\n` +
    `Effect: ${curse.effect}\n` +
    `Duration: ${remainingHours} hours\n` +
    `Severity: ${curse.severity.toUpperCase()}`;
}

/**
 * Apply curse modifier to game values
 */
export function applyCurseModifier(
  baseValue: number,
  target: string,
  activeCurses: WorldCurse[]
): number {
  let modifiedValue = baseValue;

  for (const curse of activeCurses) {
    if (!isCurseActive(curse)) continue;

    switch (curse.id) {
      case "monster_awakening":
        if (target === "monster_hp" || target === "monster_damage") {
          modifiedValue *= 1.25;
        }
        break;
      case "economic_collapse":
        if (target === "gold_drop") {
          modifiedValue *= 0.7;
        } else if (target === "shop_price") {
          modifiedValue *= 1.4;
        }
        break;
      case "time_anomaly":
        if (target === "round_duration") {
          modifiedValue *= (0.5 + Math.random()); // Random 50-150%
        }
        break;
      case "ecological_disaster":
        if (target === "rare_drop_rate") {
          modifiedValue *= 0.5;
        } else if (target === "monster_spawn_rate") {
          modifiedValue *= 0.6;
        }
        break;
    }
  }

  return modifiedValue;
}
