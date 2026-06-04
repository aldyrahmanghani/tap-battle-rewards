// Proof-of-Concept: Monster Memory System
// Core logic for tracking monster interactions and generating contextual responses

import type {
  MonsterMemory,
  MonsterIdentity,
  MonsterHistory,
  KillPattern,
  MonsterAdaptation,
  Adaptation,
  NemesisStatus,
} from "./types";

// Thresholds for adaptation
const ADAPTATION_THRESHOLDS = {
  fire_resistant: 50,      // 50 kills by fire
  crit_shield: 30,         // 30 kills by critical
  pet_hunter: 100,         // 100 kills by pet
  spam_armor: 20,          // 20 kills by spam clicking
  skill_immune: 40,        // 40 kills by same skill
};

// Variant names for adaptations
const VARIANT_NAMES: Record<string, string> = {
  fire_resistant: "Fire-Resistant",
  crit_shield: "Crit-Shield",
  pet_hunter: "Pet Hunter",
  spam_armor: "Spam-Armored",
  skill_immune: "Skill-Immune",
};

/**
 * Generate a unique monster instance ID
 */
export function generateMonsterInstanceId(speciesId: string): string {
  const instanceNum = Math.floor(Math.random() * 9000) + 1000;
  return `${speciesId}#${instanceNum}`;
}

/**
 * Create initial monster memory for a new species
 */
export function createInitialMonsterMemory(speciesId: string): MonsterMemory {
  return {
    identity: {
      id: generateMonsterInstanceId(speciesId),
      speciesId,
      birthTime: Date.now(),
    },
    history: {
      encounters: 0,
      defeats: 0,
      escapes: 0,
      lastEncounterTime: 0,
      damageReceived: 0,
      damageDealt: 0,
    },
    killPattern: {
      byFire: 0,
      byCritical: 0,
      byPet: 0,
      bySkill: {},
      bySpamClick: 0,
      avgTimeToKill: 0,
    },
    adaptation: {
      currentVariant: "base",
      adaptations: [],
      adaptationProgress: {},
    },
  };
}

/**
 * Record a monster encounter
 */
export function recordEncounter(memory: MonsterMemory, damageDealt: number = 0): MonsterMemory {
  return {
    ...memory,
    history: {
      ...memory.history,
      encounters: memory.history.encounters + 1,
      lastEncounterTime: Date.now(),
      damageDealt: memory.history.damageDealt + damageDealt,
    },
  };
}

/**
 * Record a monster defeat with kill pattern details
 */
export function recordDefeat(
  memory: MonsterMemory,
  damageType: string,
  timeToKill: number,
  isSpamClick: boolean
): MonsterMemory {
  const updatedKillPattern = { ...memory.killPattern };
  
  // Update kill pattern based on damage type
  if (damageType === "fire") {
    updatedKillPattern.byFire++;
  } else if (damageType === "crit") {
    updatedKillPattern.byCritical++;
  } else if (damageType === "pet") {
    updatedKillPattern.byPet++;
  } else if (damageType.startsWith("skill_")) {
    const skillId = damageType.replace("skill_", "");
    updatedKillPattern.bySkill[skillId] = (updatedKillPattern.bySkill[skillId] || 0) + 1;
  }
  
  if (isSpamClick) {
    updatedKillPattern.bySpamClick++;
  }
  
  // Update average time to kill
  const totalTime = memory.killPattern.avgTimeToKill * memory.history.defeats;
  updatedKillPattern.avgTimeToKill = (totalTime + timeToKill) / (memory.history.defeats + 1);
  
  return {
    ...memory,
    history: {
      ...memory.history,
      defeats: memory.history.defeats + 1,
      lastDefeatTime: Date.now(),
    },
    killPattern: updatedKillPattern,
  };
}

/**
 * Check if monster should adapt based on kill patterns
 */
export function checkAdaptation(memory: MonsterMemory): Adaptation | null {
  const { killPattern, adaptation } = memory;
  
  // Check fire resistance
  if (killPattern.byFire >= ADAPTATION_THRESHOLDS.fire_resistant) {
    if (!adaptation.adaptations.some(a => a.type === "fire_resistant")) {
      return {
        type: "fire_resistant",
        value: 0.5, // 50% fire damage reduction
        source: `${killPattern.byFire} deaths by fire`,
      };
    }
  }
  
  // Check crit shield
  if (killPattern.byCritical >= ADAPTATION_THRESHOLDS.crit_shield) {
    if (!adaptation.adaptations.some(a => a.type === "crit_shield")) {
      return {
        type: "crit_shield",
        value: 0.4, // 40% crit damage reduction
        source: `${killPattern.byCritical} critical deaths`,
      };
    }
  }
  
  // Check pet hunter
  if (killPattern.byPet >= ADAPTATION_THRESHOLDS.pet_hunter) {
    if (!adaptation.adaptations.some(a => a.type === "pet_hunter")) {
      return {
        type: "pet_hunter",
        value: 0.6, // 60% bonus damage against pets
        source: `${killPattern.byPet} deaths by pets`,
      };
    }
  }
  
  // Check spam armor
  if (killPattern.bySpamClick >= ADAPTATION_THRESHOLDS.spam_armor) {
    if (!adaptation.adaptations.some(a => a.type === "spam_armor")) {
      return {
        type: "spam_armor",
        value: 0.4, // 40% defense against rapid clicks
        source: `${killPattern.bySpamClick} spam-click deaths`,
      };
    }
  }
  
  // Check skill immunity
  for (const [skillId, count] of Object.entries(killPattern.bySkill)) {
    if (count >= ADAPTATION_THRESHOLDS.skill_immune) {
      const skillImmuneType = `skill_immune_${skillId}` as any;
      if (!adaptation.adaptations.some(a => a.type === skillImmuneType)) {
        return {
          type: skillImmuneType,
          value: 1.0, // 100% immune to this skill
          source: `${count} deaths by ${skillId}`,
        };
      }
    }
  }
  
  return null;
}

/**
 * Apply adaptation to monster memory
 */
export function applyAdaptation(memory: MonsterMemory, adaptation: Adaptation): MonsterMemory {
  const variantName = VARIANT_NAMES[adaptation.type] || adaptation.type;
  const newVariantId = `${memory.identity.speciesId}_${adaptation.type}`;
  
  return {
    ...memory,
    adaptation: {
      currentVariant: newVariantId,
      adaptations: [...memory.adaptation.adaptations, adaptation],
      adaptationProgress: {
        ...memory.adaptation.adaptationProgress,
        [adaptation.type]: 1,
      },
    },
    identity: {
      ...memory.identity,
      variantId: newVariantId,
    },
  };
}

/**
 * Generate contextual dialog based on monster memory
 */
export function generateMonsterDialog(memory: MonsterMemory, playerName: string): string {
  const { history, killPattern, adaptation, nemesisStatus } = memory;
  const speciesName = memory.identity.speciesId.charAt(0).toUpperCase() + memory.identity.speciesId.slice(1);
  const instanceId = memory.identity.id;
  
  // Nemesis dialog (highest priority)
  if (nemesisStatus?.isActive) {
    const nemesisDialogs = [
      `Remember me, ${playerName}? I've grown stronger since our last encounter.`,
      `You rejected my soul. Now I reject your life.`,
      `I've been hunting you. Today, I finally catch you.`,
      `Your pet cannot save you this time, ${playerName}.`,
    ];
    return nemesisDialogs[Math.floor(Math.random() * nemesisDialogs.length)];
  }
  
  // First encounter
  if (history.encounters === 0) {
    const firstEncounterDialogs = [
      `A new face. Interesting.`,
      `Who dares disturb my rest?`,
      `Another challenger approaches.`,
    ];
    return firstEncounterDialogs[Math.floor(Math.random() * firstEncounterDialogs.length)];
  }
  
  // Monster escaped before
  if (history.escapes > 0 && history.lastDefeatTime === undefined) {
    return `You let me escape... for now.`;
  }
  
  // Monster that was defeated before
  if (history.defeats > 0) {
    const timeSinceLastDefeat = Date.now() - (history.lastDefeatTime || 0);
    const daysSinceLast = Math.floor(timeSinceLastDefeat / (1000 * 60 * 60 * 24));
    
    if (daysSinceLast === 0) {
      return `Again? You really hate my kind.`;
    } else if (daysSinceLast < 7) {
      return `Remember me, ${playerName}?`;
    } else {
      return `I've changed. Have you?`;
    }
  }
  
  // Adapted monster
  if (adaptation.adaptations.length > 0) {
    const latestAdaptation = adaptation.adaptations[adaptation.adaptations.length - 1];
    return `${speciesName} has studied your fighting style. ${speciesName} → Evolved: [${VARIANT_NAMES[latestAdaptation.type] || latestAdaptation.type} ${speciesName}]`;
  }
  
  // Default dialog
  const defaultDialogs = [
    `Prepare yourself, ${playerName}.`,
    `Let's see what you're made of.`,
    `Today, we settle this.`,
  ];
  return defaultDialogs[Math.floor(Math.random() * defaultDialogs.length)];
}

/**
 * Generate adaptation notification
 */
export function generateAdaptationNotification(memory: MonsterMemory, adaptation: Adaptation): string {
  const speciesName = memory.identity.speciesId.charAt(0).toUpperCase() + memory.identity.speciesId.slice(1);
  const variantName = VARIANT_NAMES[adaptation.type] || adaptation.type;
  
  return `⚠️ ADAPTATION DETECTED\n${speciesName} has studied your fighting style.\n${speciesName} → Evolved: [${variantName} ${speciesName}]\n"${adaptation.source}"`;
}

/**
 * Set monster as nemesis (when soul capture is rejected)
 */
export function setAsNemesis(memory: MonsterMemory): MonsterMemory {
  return {
    ...memory,
    nemesisStatus: {
      isActive: true,
      strengthMultiplier: 1.5,
      lastEncounter: Date.now(),
      revengeCount: 1,
    },
  };
}

/**
 * Update nemesis after encounter
 */
export function updateNemesis(memory: MonsterMemory, defeated: boolean): MonsterMemory {
  if (!memory.nemesisStatus?.isActive) return memory;
  
  if (defeated) {
    // Nemesis defeated - reduce strength or remove
    if (memory.nemesisStatus.revengeCount >= 3) {
      // Nemesis finally defeated
      return {
        ...memory,
        nemesisStatus: undefined,
      };
    } else {
      return {
        ...memory,
        nemesisStatus: {
          ...memory.nemesisStatus,
          strengthMultiplier: Math.max(1, memory.nemesisStatus.strengthMultiplier - 0.2),
          lastEncounter: Date.now(),
        },
      };
    }
  } else {
    // Nemesis escaped - increase strength
    return {
      ...memory,
      nemesisStatus: {
        ...memory.nemesisStatus,
        strengthMultiplier: Math.min(3, memory.nemesisStatus.strengthMultiplier + 0.3),
        revengeCount: memory.nemesisStatus.revengeCount + 1,
        lastEncounter: Date.now(),
      },
    };
  }
}

/**
 * Get monster display name with variant
 */
export function getMonsterDisplayName(memory: MonsterMemory): string {
  const speciesName = memory.identity.speciesId.charAt(0).toUpperCase() + memory.identity.speciesId.slice(1);
  
  if (memory.adaptation.currentVariant !== "base") {
    const variantName = VARIANT_NAMES[memory.adaptation.currentVariant] || memory.adaptation.currentVariant;
    return `${variantName} ${speciesName}`;
  }
  
  if (memory.nemesisStatus?.isActive) {
    return `Vengeful ${speciesName}`;
  }
  
  return speciesName;
}

/**
 * Calculate adaptation bonus/penalty for damage
 */
export function calculateAdaptationModifier(
  memory: MonsterMemory,
  damageType: string,
  isSpamClick: boolean
): number {
  let modifier = 1.0;
  
  for (const adaptation of memory.adaptation.adaptations) {
    switch (adaptation.type) {
      case "fire_resistant":
        if (damageType === "fire") {
          modifier *= (1 - adaptation.value);
        }
        break;
      case "crit_shield":
        if (damageType === "crit") {
          modifier *= (1 - adaptation.value);
        }
        break;
      case "pet_hunter":
        if (damageType === "pet") {
          modifier *= (1 + adaptation.value); // Monster deals more damage to pet
        }
        break;
      case "spam_armor":
        if (isSpamClick) {
          modifier *= (1 - adaptation.value);
        }
        break;
      case "skill_immune":
        if (damageType.startsWith("skill_")) {
          modifier *= 0; // Immune
        }
        break;
    }
  }
  
  // Nemesis bonus
  if (memory.nemesisStatus?.isActive) {
    modifier *= memory.nemesisStatus.strengthMultiplier;
  }
  
  return modifier;
}
