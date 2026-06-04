// World Events System
// Tracks ecological changes and triggers world events based on player behavior

export interface EcologicalState {
  speciesPopulation: Record<string, number>;
  speciesRarity: Record<string, number>;
  lastMajorEvent: number;
  economyState: EconomyState;
}

export interface EconomyState {
  inflationRate: number;
  goldSupply: number;
  rareItemSupply: Record<string, number>;
  lastMarketShift: number;
}

export interface WorldEvent {
  id: string;
  type: "population_change" | "economy_shift" | "monster_migration" | "realm_expansion";
  trigger: string;
  description: string;
  effects: WorldEventEffect[];
  startTime: number;
  duration?: number;
  isResolved: boolean;
}

export interface WorldEventEffect {
  target: string;
  modifier: number;
  type: "multiply" | "add" | "set";
}

// Event triggers based on player actions
const EVENT_TRIGGERS: Record<string, {
  threshold: number;
  type: "population_change" | "economy_shift" | "monster_migration" | "realm_expansion";
  description: string;
  effects: WorldEventEffect[];
  notification: string;
}> = {
  slime_extinction: {
    threshold: 500,
    type: "population_change" as const,
    description: "Slime population is declining...",
    effects: [
      { target: "slime_rarity", modifier: 4.0, type: "multiply" as const },
      { target: "slime_spawn_rate", modifier: 0.3, type: "multiply" as const },
    ],
    notification: "🌍 WORLD EVENT TRIGGERED\nYour actions have consequences.\n[Slime population is declining...]\nRare drop rate for Slime Core: +400%\n\"The hunters have become too efficient.\"",
  },
  dragon_slaying: {
    threshold: 10,
    type: "economy_shift" as const,
    description: "Dragon slaying has impacted the economy",
    effects: [
      { target: "dragon_item_price", modifier: 2.0, type: "multiply" as const },
      { target: "rival_hunters", modifier: 1.5, type: "multiply" as const },
    ],
    notification: "🌍 WORLD EVENT TRIGGERED\nYour dragon slaying has been noticed.\n[Dragon economy shifting...]\nDragon item prices: +200%\nRival hunters: +50%",
  },
  goblin_farming: {
    threshold: 300,
    type: "monster_migration" as const,
    description: "Goblin kingdom retaliation",
    effects: [
      { target: "goblin_spawn_rate", modifier: 2.0, type: "multiply" as const },
      { target: "goblin_aggression", modifier: 1.5, type: "multiply" as const },
    ],
    notification: "🌍 WORLD EVENT TRIGGERED\nThe goblin kingdom has had enough.\n[Goblin retaliation...]\nGoblin spawn rate: +100%\nGoblin aggression: +50%",
  },
  ice_neglect: {
    threshold: 0, // Triggers if ice monsters never fought
    type: "realm_expansion" as const,
    description: "Ice Realm expansion",
    effects: [
      { target: "ice_monster_spawn_rate", modifier: 2.0, type: "multiply" as const },
      { target: "ice_zone_unlock", modifier: 1, type: "set" as const },
    ],
    notification: "🌍 WORLD EVENT TRIGGERED\nThe Ice Realm grows unchecked.\n[Ice expansion...]\nIce monster spawn rate: +100%\nNew ice zone unlocked",
  },
  gold_rush: {
    threshold: 10000,
    type: "economy_shift" as const,
    description: "Economic inflation from gold rush",
    effects: [
      { target: "shop_prices", modifier: 1.2, type: "multiply" as const },
      { target: "gold_value", modifier: 0.8, type: "multiply" as const },
    ],
    notification: "🌍 WORLD EVENT TRIGGERED\nYour gold rush has caused inflation.\n[Economy shifting...]\nShop prices: +20%\nGold value: -20%",
  },
};

/**
 * Create initial ecological state
 */
export function createInitialEcologicalState(): EcologicalState {
  return {
    speciesPopulation: {},
    speciesRarity: {},
    lastMajorEvent: Date.now(),
    economyState: {
      inflationRate: 1.0,
      goldSupply: 0,
      rareItemSupply: {},
      lastMarketShift: Date.now(),
    },
  };
}

/**
 * Check if an event should be triggered based on player stats
 */
export function checkEventTriggers(
  ecologicalState: EcologicalState,
  playerStats: any
): WorldEvent | null {
  const { speciesPopulation } = ecologicalState;
  
  // Check slime extinction
  if ((speciesPopulation["slime"] || 0) >= EVENT_TRIGGERS.slime_extinction.threshold) {
    return {
      id: `event_${Date.now()}_slime_extinction`,
      type: EVENT_TRIGGERS.slime_extinction.type,
      trigger: `Slime kills reached ${EVENT_TRIGGERS.slime_extinction.threshold}`,
      description: EVENT_TRIGGERS.slime_extinction.description,
      effects: EVENT_TRIGGERS.slime_extinction.effects,
      startTime: Date.now(),
      duration: 86400000, // 24 hours
      isResolved: false,
    };
  }
  
  // Check dragon slaying
  if ((playerStats?.bossesDefeated || 0) >= EVENT_TRIGGERS.dragon_slaying.threshold) {
    return {
      id: `event_${Date.now()}_dragon_slaying`,
      type: EVENT_TRIGGERS.dragon_slaying.type,
      trigger: `Bosses defeated reached ${EVENT_TRIGGERS.dragon_slaying.threshold}`,
      description: EVENT_TRIGGERS.dragon_slaying.description,
      effects: EVENT_TRIGGERS.dragon_slaying.effects,
      startTime: Date.now(),
      duration: 43200000, // 12 hours
      isResolved: false,
    };
  }
  
  // Check goblin farming
  if ((speciesPopulation["goblin"] || 0) >= EVENT_TRIGGERS.goblin_farming.threshold) {
    return {
      id: `event_${Date.now()}_goblin_farming`,
      type: EVENT_TRIGGERS.goblin_farming.type,
      trigger: `Goblin kills reached ${EVENT_TRIGGERS.goblin_farming.threshold}`,
      description: EVENT_TRIGGERS.goblin_farming.description,
      effects: EVENT_TRIGGERS.goblin_farming.effects,
      startTime: Date.now(),
      duration: 86400000, // 24 hours
      isResolved: false,
    };
  }
  
  // Check ice neglect (if player has never fought ice monsters)
  const hasFoughtIce = Object.keys(speciesPopulation).some(id => id.includes("ice"));
  if (!hasFoughtIce && playerStats?.monstersDefeated > 100) {
    return {
      id: `event_${Date.now()}_ice_neglect`,
      type: EVENT_TRIGGERS.ice_neglect.type,
      trigger: "Ice monsters never encountered",
      description: EVENT_TRIGGERS.ice_neglect.description,
      effects: EVENT_TRIGGERS.ice_neglect.effects,
      startTime: Date.now(),
      duration: undefined, // Permanent
      isResolved: false,
    };
  }
  
  // Check gold rush (inflation)
  if ((playerStats?.coins || 0) >= EVENT_TRIGGERS.gold_rush.threshold) {
    return {
      id: `event_${Date.now()}_gold_rush`,
      type: EVENT_TRIGGERS.gold_rush.type,
      trigger: `Gold reached ${EVENT_TRIGGERS.gold_rush.threshold}`,
      description: EVENT_TRIGGERS.gold_rush.description,
      effects: EVENT_TRIGGERS.gold_rush.effects,
      startTime: Date.now(),
      duration: 86400000, // 24 hours
      isResolved: false,
    };
  }
  
  return null;
}

/**
 * Update species population
 */
export function updateSpeciesPopulation(
  ecologicalState: EcologicalState,
  speciesId: string,
  delta: number
): EcologicalState {
  const newPopulation = { ...ecologicalState.speciesPopulation };
  newPopulation[speciesId] = (newPopulation[speciesId] || 0) + delta;
  
  // Update rarity based on population
  const newRarity = { ...ecologicalState.speciesRarity };
  const population = newPopulation[speciesId];
  
  if (population > 500) {
    newRarity[speciesId] = 0.25; // Rare drops more common
  } else if (population > 200) {
    newRarity[speciesId] = 0.5;
  } else if (population > 100) {
    newRarity[speciesId] = 0.75;
  } else if (population > 50) {
    newRarity[speciesId] = 1.0;
  } else if (population > 20) {
    newRarity[speciesId] = 1.5;
  } else if (population > 10) {
    newRarity[speciesId] = 2.0;
  } else {
    newRarity[speciesId] = 4.0; // Very rare species
  }
  
  return {
    ...ecologicalState,
    speciesPopulation: newPopulation,
    speciesRarity: newRarity,
  };
}

/**
 * Apply world event effect to a value
 */
export function applyWorldEventEffect(
  baseValue: number,
  target: string,
  activeEvents: WorldEvent[]
): number {
  let modifiedValue = baseValue;
  
  for (const event of activeEvents) {
    if (event.isResolved) continue;
    if (event.duration && Date.now() > event.startTime + event.duration) continue;
    
    for (const effect of event.effects) {
      if (effect.target === target) {
        switch (effect.type) {
          case "multiply":
            modifiedValue *= effect.modifier;
            break;
          case "add":
            modifiedValue += effect.modifier;
            break;
          case "set":
            modifiedValue = effect.modifier;
            break;
        }
      }
    }
  }
  
  return modifiedValue;
}

/**
 * Generate world event notification
 */
export function generateWorldEventNotification(event: WorldEvent): string {
  const triggerMap: Record<string, string> = {
    slime_extinction: EVENT_TRIGGERS.slime_extinction.notification,
    dragon_slaying: EVENT_TRIGGERS.dragon_slaying.notification,
    goblin_farming: EVENT_TRIGGERS.goblin_farming.notification,
    ice_neglect: EVENT_TRIGGERS.ice_neglect.notification,
    gold_rush: EVENT_TRIGGERS.gold_rush.notification,
  };
  
  return triggerMap[event.trigger] || `🌍 WORLD EVENT TRIGGERED\n${event.description}`;
}

/**
 * Check if an event has expired
 */
export function isEventExpired(event: WorldEvent): boolean {
  if (!event.duration) return false;
  return Date.now() > event.startTime + event.duration;
}

/**
 * Resolve an event
 */
export function resolveEvent(event: WorldEvent): WorldEvent {
  return {
    ...event,
    isResolved: true,
  };
}
