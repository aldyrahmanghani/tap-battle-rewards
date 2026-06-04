export interface PetDefinition {
  id: string;
  name: string;
  emoji: string;
  description: string;
  baseDamage: number;
  baseAttackIntervalMs: number;
  damagePerLevel: number;
  /** ms reduced per level, min 400ms interval */
  intervalReductionPerLevel: number;
}

export const DEFAULT_PET_ID = "fire_fox";

export const PET_DEFINITIONS: Record<string, PetDefinition> = {
  fire_fox: {
    id: "fire_fox",
    name: "Fire Fox",
    emoji: "🦊",
    description: "Serang monster otomatis saat ronde aktif",
    baseDamage: 3,
    baseAttackIntervalMs: 1800,
    damagePerLevel: 2,
    intervalReductionPerLevel: 50,
  },
};

export function getPetAttackInterval(petId: string, level: number): number {
  const def = PET_DEFINITIONS[petId];
  if (!def) return 2000;
  return Math.max(400, def.baseAttackIntervalMs - level * def.intervalReductionPerLevel);
}

export function getPetDamage(petId: string, level: number): number {
  const def = PET_DEFINITIONS[petId];
  if (!def) return 1;
  return def.baseDamage + level * def.damagePerLevel;
}

export function getPetUpgradeCost(level: number): number {
  return Math.floor(30 * Math.pow(1.65, level));
}
