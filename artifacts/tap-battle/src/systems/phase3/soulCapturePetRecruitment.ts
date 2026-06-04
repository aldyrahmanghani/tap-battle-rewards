// Soul Capture/Pet Recruitment System
// Capture defeated monsters as pets
// Pet evolution and training
// Nemesis system for rejected captures

export interface SoulCaptureAttempt {
  monsterId: string;
  monsterName: string;
  speciesId: string;
  captureChance: number;
  isSuccessful: boolean;
  timestamp: number;
}

export interface PetRecruit {
  id: string;
  speciesId: string;
  name: string;
  level: number;
  experience: number;
  loyalty: number;
  abilities: string[];
  stats: {
    damage: number;
    attackSpeed: number;
    specialPower: number;
  };
  capturedAt: number;
}

export interface Nemesis {
  id: string;
  speciesId: string;
  name: string;
  reason: string;
  strength: number;
  lastEncounter: number;
  encounters: number;
}

// Capture chance calculation
const BASE_CAPTURE_CHANCE = 0.1; // 10% base chance
const MAX_CAPTURE_CHANCE = 0.5; // 50% max chance

// Pet abilities
const PET_ABILITIES = [
  "critical_boost",
  "gold_finder",
  "damage_amplifier",
  "shield_breaker",
  "speed_demon",
  "healing_aura",
];

/**
 * Calculate capture chance based on monster and player factors
 */
export function calculateCaptureChance(
  monsterDefeats: number,
  monsterLevel: number,
  playerLevel: number,
  isBoss: boolean
): number {
  let chance = BASE_CAPTURE_CHANCE;

  // More defeats = higher chance
  chance += Math.min(0.2, monsterDefeats * 0.01);

  // Player level advantage
  if (playerLevel > monsterLevel) {
    chance += 0.05;
  }

  // Bosses are harder to capture
  if (isBoss) {
    chance *= 0.5;
  }

  return Math.min(MAX_CAPTURE_CHANCE, chance);
}

/**
 * Attempt to capture a monster's soul
 */
export function attemptSoulCapture(
  monsterId: string,
  monsterName: string,
  speciesId: string,
  captureChance: number
): SoulCaptureAttempt {
  const roll = Math.random();
  const isSuccessful = roll < captureChance;

  return {
    monsterId,
    monsterName,
    speciesId,
    captureChance,
    isSuccessful,
    timestamp: Date.now(),
  };
}

/**
 * Create a new pet from a successful capture
 */
export function createPetRecruit(
  speciesId: string,
  monsterName: string,
  baseDamage: number
): PetRecruit {
  const abilities: string[] = [];
  const abilityCount = Math.floor(Math.random() * 3) + 1; // 1-3 abilities

  for (let i = 0; i < abilityCount; i++) {
    const randomAbility = PET_ABILITIES[Math.floor(Math.random() * PET_ABILITIES.length)];
    if (!abilities.includes(randomAbility)) {
      abilities.push(randomAbility);
    }
  }

  return {
    id: `pet_${Date.now()}_${speciesId}`,
    speciesId,
    name: monsterName,
    level: 1,
    experience: 0,
    loyalty: 50, // Start at 50 loyalty
    abilities,
    stats: {
      damage: baseDamage * 0.3, // Pet deals 30% of base damage
      attackSpeed: 1.0,
      specialPower: 1.0,
    },
    capturedAt: Date.now(),
  };
}

/**
 * Create a nemesis from a rejected capture
 */
export function createNemesis(
  speciesId: string,
  monsterName: string,
  monsterDefeats: number
): Nemesis {
  return {
    id: `nemesis_${Date.now()}_${speciesId}`,
    speciesId,
    name: `${monsterName} the Vengeful`,
    reason: "Soul capture rejected",
    strength: 1 + (monsterDefeats * 0.1), // Stronger based on defeats
    lastEncounter: Date.now(),
    encounters: 0,
  };
}

/**
 * Calculate pet experience needed for next level
 */
export function getExperienceForLevel(level: number): number {
  return Math.floor(100 * Math.pow(1.5, level - 1));
}

/**
 * Add experience to pet and check for level up
 */
export function addPetExperience(pet: PetRecruit, experience: number): PetRecruit {
  const newExperience = pet.experience + experience;
  const expForNextLevel = getExperienceForLevel(pet.level);

  if (newExperience >= expForNextLevel) {
    // Level up
    const newLevel = pet.level + 1;
    return {
      ...pet,
      level: newLevel,
      experience: newExperience - expForNextLevel,
      stats: {
        damage: pet.stats.damage * 1.1, // 10% damage increase per level
        attackSpeed: pet.stats.attackSpeed * 1.05,
        specialPower: pet.stats.specialPower * 1.1,
      },
    };
  }

  return {
    ...pet,
    experience: newExperience,
  };
}

/**
 * Increase pet loyalty
 */
export function increasePetLoyalty(pet: PetRecruit, amount: number): PetRecruit {
  const newLoyalty = Math.min(100, pet.loyalty + amount);
  return {
    ...pet,
    loyalty: newLoyalty,
  };
}

/**
 * Calculate pet damage modifier based on loyalty
 */
export function calculateLoyaltyModifier(loyalty: number): number {
  return 0.5 + (loyalty / 100) * 0.5; // 50% at 0 loyalty, 100% at 100 loyalty
}

/**
 * Generate pet capture notification
 */
export function generateCaptureNotification(attempt: SoulCaptureAttempt): string {
  if (attempt.isSuccessful) {
    return `✨ SOUL CAPTURE SUCCESS!\n\n` +
      `You have captured the soul of ${attempt.monsterName}!\n` +
      `Capture chance: ${(attempt.captureChance * 100).toFixed(1)}%\n` +
      `Your new pet is ready to fight by your side!`;
  } else {
    return `💔 SOUL CAPTURE FAILED\n\n` +
      `${attempt.monsterName} resisted the capture.\n` +
      `Capture chance: ${(attempt.captureChance * 100).toFixed(1)}%\n` +
      `The monster has become a nemesis...`;
  }
}

/**
 * Generate pet level up notification
 */
export function generateLevelUpNotification(pet: PetRecruit): string {
  return `🎊 PET LEVEL UP!\n\n` +
    `${pet.name} has reached level ${pet.level}!\n` +
    `Damage: ${pet.stats.damage.toFixed(1)}\n` +
    `Attack Speed: ${pet.stats.attackSpeed.toFixed(2)}x\n` +
    `Special Power: ${pet.stats.specialPower.toFixed(1)}`;
}

/**
 * Check if a monster is a nemesis
 */
export function isMonsterNemesis(speciesId: string, nemeses: Nemesis[]): boolean {
  return nemeses.some(nemesis => nemesis.speciesId === speciesId);
}

/**
 * Get nemesis by species ID
 */
export function getNemesisBySpecies(speciesId: string, nemeses: Nemesis[]): Nemesis | null {
  return nemeses.find(nemesis => nemesis.speciesId === speciesId) || null;
}
