// Offline Simulation System
// Simulates game progress while player is offline

export interface PetOfflineAction {
  petId: string;
  monstersEncountered: number;
  monstersDefeated: number;
  damageDealt: number;
  damageTaken: number;
  survived: boolean;
}

export interface OfflineWorldEvent {
  type: "goblin_raid" | "dragon_attack" | "monster_migration" | "resource_loss";
  description: string;
  impact: string;
  severity: "low" | "medium" | "high";
}

export interface OfflineReward {
  type: "gold" | "item" | "monster_unlock";
  amount: number;
  itemId?: string;
  monsterId?: string;
}

export interface OfflineRisk {
  type: "pet_death" | "resource_loss" | "monster_strength";
  description: string;
  probability: number;
  actualized: boolean;
}

export interface OfflineSession {
  startTime: number;
  endTime: number;
  duration: number;
  petActions: PetOfflineAction[];
  worldEvents: OfflineWorldEvent[];
  rewards: OfflineReward[];
  risks: OfflineRisk[];
}

// Offline event probabilities
const OFFLINE_EVENT_PROBABILITIES = {
  goblin_raid: { probability: 0.1, severity: "medium" as const },
  dragon_attack: { probability: 0.05, severity: "high" as const },
  monster_migration: { probability: 0.15, severity: "low" as const },
  resource_loss: { probability: 0.2, severity: "low" as const },
};

// Risk probabilities based on duration
const RISK_PROBABILITIES = {
  pet_death: (hours: number) => Math.min(0.5, hours * 0.02),
  resource_loss: (hours: number) => Math.min(0.8, hours * 0.05),
  monster_strength: (hours: number) => Math.min(0.6, hours * 0.03),
};

/**
 * Simulate offline session
 */
export function simulateOfflineSession(
  startTime: number,
  endTime: number,
  petLevel: number,
  petId: string
): OfflineSession {
  const duration = endTime - startTime;
  const hours = duration / (1000 * 60 * 60);
  const session: OfflineSession = {
    startTime,
    endTime,
    duration,
    petActions: [],
    worldEvents: [],
    rewards: [],
    risks: [],
  };

  // Simulate pet actions
  const petAction = simulatePetAction(hours, petLevel, petId);
  session.petActions.push(petAction);

  // Generate world events
  session.worldEvents = generateOfflineWorldEvents(hours);

  // Generate risks
  session.risks = generateOfflineRisks(hours, petLevel);

  // Generate rewards based on pet success
  if (petAction.survived) {
    session.rewards = generateOfflineRewards(hours, petLevel, petAction.monstersDefeated);
  }

  return session;
}

/**
 * Simulate pet action during offline time
 */
function simulatePetAction(hours: number, petLevel: number, petId: string): PetOfflineAction {
  const monstersPerHour = 10 + petLevel * 2;
  const totalMonsters = Math.floor(monstersPerHour * hours);
  const defeatRate = 0.7 + (petLevel * 0.02); // Higher level = better success rate
  const monstersDefeated = Math.floor(totalMonsters * defeatRate);
  const damagePerMonster = 10 + petLevel * 5;
  const damageDealt = monstersDefeated * damagePerMonster;
  const damageTaken = (totalMonsters - monstersDefeated) * (5 + petLevel * 2);
  const survived = damageTaken < petLevel * 100; // Pet survives if damage is below threshold

  return {
    petId,
    monstersEncountered: totalMonsters,
    monstersDefeated,
    damageDealt,
    damageTaken,
    survived,
  };
}

/**
 * Generate offline world events
 */
function generateOfflineWorldEvents(hours: number): OfflineWorldEvent[] {
  const events: OfflineWorldEvent[] = [];

  // Goblin raid
  if (Math.random() < OFFLINE_EVENT_PROBABILITIES.goblin_raid.probability * hours) {
    events.push({
      type: "goblin_raid",
      description: "Goblin raid occurred while you were away",
      impact: "Pet took additional damage",
      severity: OFFLINE_EVENT_PROBABILITIES.goblin_raid.severity,
    });
  }

  // Dragon attack
  if (Math.random() < OFFLINE_EVENT_PROBABILITIES.dragon_attack.probability * hours) {
    events.push({
      type: "dragon_attack",
      description: "A dragon attacked your territory",
      impact: "Severe pet damage, rare items lost",
      severity: OFFLINE_EVENT_PROBABILITIES.dragon_attack.severity,
    });
  }

  // Monster migration
  if (Math.random() < OFFLINE_EVENT_PROBABILITIES.monster_migration.probability * hours) {
    events.push({
      type: "monster_migration",
      description: "Monsters migrated to new areas",
      impact: "New monster species encountered",
      severity: OFFLINE_EVENT_PROBABILITIES.monster_migration.severity,
    });
  }

  // Resource loss
  if (Math.random() < OFFLINE_EVENT_PROBABILITIES.resource_loss.probability * hours) {
    events.push({
      type: "resource_loss",
      description: "Resources decayed during your absence",
      impact: "Gold and items lost",
      severity: OFFLINE_EVENT_PROBABILITIES.resource_loss.severity,
    });
  }

  return events;
}

/**
 * Generate offline risks
 */
function generateOfflineRisks(hours: number, petLevel: number): OfflineRisk[] {
  const risks: OfflineRisk[] = [];

  // Pet death risk
  const petDeathProb = RISK_PROBABILITIES.pet_death(hours);
  risks.push({
    type: "pet_death",
    description: "Pet could die from accumulated damage",
    probability: petDeathProb,
    actualized: Math.random() < petDeathProb,
  });

  // Resource loss risk
  const resourceLossProb = RISK_PROBABILITIES.resource_loss(hours);
  risks.push({
    type: "resource_loss",
    description: "Resources could be lost to decay",
    probability: resourceLossProb,
    actualized: Math.random() < resourceLossProb,
  });

  // Monster strength risk
  const monsterStrengthProb = RISK_PROBABILITIES.monster_strength(hours);
  risks.push({
    type: "monster_strength",
    description: "Monsters could grow stronger in your absence",
    probability: monsterStrengthProb,
    actualized: Math.random() < monsterStrengthProb,
  });

  return risks;
}

/**
 * Generate offline rewards
 */
function generateOfflineRewards(hours: number, petLevel: number, monstersDefeated: number): OfflineReward[] {
  const rewards: OfflineReward[] = [];

  // Gold reward based on monsters defeated
  const goldPerMonster = 5 + petLevel;
  const goldReward = monstersDefeated * goldPerMonster;
  rewards.push({
    type: "gold",
    amount: goldReward,
  });

  // Rare item chance
  if (Math.random() < 0.1 * hours) {
    rewards.push({
      type: "item",
      amount: 1,
      itemId: "rare_gem",
    });
  }

  // Monster unlock chance
  if (monstersDefeated > 100 && Math.random() < 0.05) {
    rewards.push({
      type: "monster_unlock",
      amount: 1,
      monsterId: "shadow_beast",
    });
  }

  return rewards;
}

/**
 * Generate offline session report
 */
export function generateOfflineReport(session: OfflineSession): string {
  const hours = (session.duration / (1000 * 60 * 60)).toFixed(1);
  const petAction = session.petActions[0];
  
  let report = `📊 OFFLINE SESSION REPORT\n`;
  report += `Duration: ${hours} hours\n\n`;
  
  report += `🐾 Pet Actions:\n`;
  report += `- Monsters encountered: ${petAction.monstersEncountered}\n`;
  report += `- Monsters defeated: ${petAction.monstersDefeated}\n`;
  report += `- Damage dealt: ${petAction.damageDealt}\n`;
  report += `- Damage taken: ${petAction.damageTaken}\n`;
  report += `- Status: ${petAction.survived ? "✅ Survived" : "❌ Died"}\n\n`;
  
  if (session.worldEvents.length > 0) {
    report += `🌍 World Events:\n`;
    for (const event of session.worldEvents) {
      report += `- ${event.description} (${event.severity})\n`;
    }
    report += `\n`;
  }
  
  if (session.risks.length > 0) {
    report += `⚠️ Risks:\n`;
    for (const risk of session.risks) {
      const status = risk.actualized ? "❌ Actualized" : "✅ Avoided";
      report += `- ${risk.description} (${(risk.probability * 100).toFixed(0)}%) - ${status}\n`;
    }
    report += `\n`;
  }
  
  if (session.rewards.length > 0) {
    report += `🎁 Rewards:\n`;
    for (const reward of session.rewards) {
      if (reward.type === "gold") {
        report += `- Gold: ${reward.amount}\n`;
      } else if (reward.type === "item") {
        report += `- Item: ${reward.itemId}\n`;
      } else if (reward.type === "monster_unlock") {
        report += `- Monster unlocked: ${reward.monsterId}\n`;
      }
    }
  }
  
  return report;
}
