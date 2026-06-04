// Reality Shift System
// Daily rule modifications that change the game world temporarily

export interface RealityModifier {
  target: string;
  operation: "multiply" | "add" | "set";
  value: number;
  description: string;
}

export interface RealityShift {
  id: string;
  name: string;
  description: string;
  modifiers: RealityModifier[];
  startTime: number;
  duration: number;
  isNegative: boolean;
}

// Reality shift definitions
const REALITY_SHIFTS: RealityShift[] = [
  {
    id: "critical_chaos",
    name: "Critical Chaos",
    description: "Critical hits are everywhere, but so is danger",
    modifiers: [
      { target: "critical_chance", operation: "multiply" as const, value: 2.0, description: "Critical chance: +100%" },
      { target: "monster_crit_damage", operation: "multiply" as const, value: 1.5, description: "Monster crit damage: +50%" },
    ],
    startTime: 0,
    duration: 86400000, // 24 hours
    isNegative: true,
  },
  {
    id: "gold_fever",
    name: "Gold Fever",
    description: "Gold flows freely through the realm",
    modifiers: [
      { target: "gold_drop_rate", operation: "multiply" as const, value: 2.0, description: "Gold drops: +100%" },
      { target: "shop_prices", operation: "multiply" as const, value: 1.3, description: "Shop prices: +30%" },
    ],
    startTime: 0,
    duration: 86400000,
    isNegative: false,
  },
  {
    id: "monster_rampage",
    name: "Monster Rampage",
    description: "Monsters are stronger but drop better loot",
    modifiers: [
      { target: "monster_hp", operation: "multiply" as const, value: 1.5, description: "Monster HP: +50%" },
      { target: "rare_drop_rate", operation: "multiply" as const, value: 2.0, description: "Rare drops: +100%" },
    ],
    startTime: 0,
    duration: 86400000,
    isNegative: true,
  },
  {
    id: "pet_paradise",
    name: "Pet Paradise",
    description: "Your pet fights with renewed vigor",
    modifiers: [
      { target: "pet_damage", operation: "multiply" as const, value: 1.5, description: "Pet damage: +50%" },
      { target: "pet_attack_speed", operation: "multiply" as const, value: 0.8, description: "Pet attack speed: +20%" },
    ],
    startTime: 0,
    duration: 86400000,
    isNegative: false,
  },
  {
    id: "skill_mastery",
    name: "Skill Mastery",
    description: "Skills are more powerful but cooldowns are longer",
    modifiers: [
      { target: "skill_damage", operation: "multiply" as const, value: 1.5, description: "Skill damage: +50%" },
      { target: "skill_cooldown", operation: "multiply" as const, value: 1.3, description: "Skill cooldowns: +30%" },
    ],
    startTime: 0,
    duration: 86400000,
    isNegative: false,
  },
  {
    id: "time_warp",
    name: "Time Warp",
    description: "Time flows differently in the realm",
    modifiers: [
      { target: "round_duration", operation: "multiply" as const, value: 0.7, description: "Round duration: -30%" },
      { target: "monster_spawn_rate", operation: "multiply" as const, value: 1.5, description: "Monster spawn rate: +50%" },
    ],
    startTime: 0,
    duration: 86400000,
    isNegative: false,
  },
];

/**
 * Generate a random daily reality shift
 */
export function generateDailyRealityShift(): RealityShift {
  const shift = REALITY_SHIFTS[Math.floor(Math.random() * REALITY_SHIFTS.length)];
  return {
    ...shift,
    id: `shift_${Date.now()}_${shift.id}`,
    startTime: Date.now(),
  };
}

/**
 * Check if a reality shift is active
 */
export function isRealityShiftActive(shift: RealityShift): boolean {
  const now = Date.now();
  return now >= shift.startTime && now < shift.startTime + shift.duration;
}

/**
 * Get remaining duration of a reality shift
 */
export function getRealityShiftRemainingDuration(shift: RealityShift): number {
  const now = Date.now();
  const endTime = shift.startTime + shift.duration;
  return Math.max(0, endTime - now);
}

/**
 * Apply reality shift modifier to a value
 */
export function applyRealityShiftModifier(
  baseValue: number,
  target: string,
  activeShift: RealityShift | null
): number {
  if (!activeShift || !isRealityShiftActive(activeShift)) {
    return baseValue;
  }

  let modifiedValue = baseValue;
  for (const modifier of activeShift.modifiers) {
    if (modifier.target === target) {
      switch (modifier.operation) {
        case "multiply":
          modifiedValue *= modifier.value;
          break;
        case "add":
          modifiedValue += modifier.value;
          break;
        case "set":
          modifiedValue = modifier.value;
          break;
      }
    }
  }

  return modifiedValue;
}

/**
 * Generate reality shift notification
 */
export function generateRealityShiftNotification(shift: RealityShift): string {
  const remainingHours = (getRealityShiftRemainingDuration(shift) / (1000 * 60 * 60)).toFixed(1);
  const status = shift.isNegative ? "⚠️" : "✨";
  
  let notification = `${status} REALITY SHIFT ACTIVATED\n\n`;
  notification += `${shift.name}\n`;
  notification += `${shift.description}\n\n`;
  notification += `Modifiers:\n`;
  
  for (const modifier of shift.modifiers) {
    notification += `- ${modifier.description}\n`;
  }
  
  notification += `\nDuration: ${remainingHours} hours`;
  
  return notification;
}

/**
 * Get all active reality shift modifiers
 */
export function getActiveRealityShiftModifiers(
  activeShift: RealityShift | null
): RealityModifier[] {
  if (!activeShift || !isRealityShiftActive(activeShift)) {
    return [];
  }
  return activeShift.modifiers;
}
