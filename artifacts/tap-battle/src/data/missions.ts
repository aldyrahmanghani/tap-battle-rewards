import type { DailyMission, MissionType, ChestRarity } from "../types";

interface MissionTemplate {
  id: string;
  type: MissionType;
  description: string;
  target: number;
  rewardCoins: number;
  rewardScore: number;
  rewardChestRarity?: ChestRarity;
}

const MISSION_TEMPLATES: MissionTemplate[] = [
  { id: "kill_20", type: "kill_monsters", description: "Defeat 20 monsters", target: 20, rewardCoins: 5, rewardScore: 500 },
  { id: "kill_50", type: "kill_monsters", description: "Defeat 50 monsters", target: 50, rewardCoins: 12, rewardScore: 1500 },
  { id: "kill_100", type: "kill_monsters", description: "Defeat 100 monsters", target: 100, rewardCoins: 25, rewardScore: 4000 },
  { id: "kill_200", type: "kill_monsters", description: "Defeat 200 monsters", target: 200, rewardCoins: 50, rewardScore: 10000, rewardChestRarity: "rare" },
  { id: "kill_boss_1", type: "kill_bosses", description: "Defeat 1 boss", target: 1, rewardCoins: 15, rewardScore: 2000, rewardChestRarity: "common" },
  { id: "kill_boss_3", type: "kill_bosses", description: "Defeat 3 bosses", target: 3, rewardCoins: 40, rewardScore: 6000, rewardChestRarity: "rare" },
  { id: "open_chest_3", type: "open_chests", description: "Open 3 reward chests", target: 3, rewardCoins: 8, rewardScore: 800 },
  { id: "open_chest_5", type: "open_chests", description: "Open 5 reward chests", target: 5, rewardCoins: 18, rewardScore: 2000, rewardChestRarity: "common" },
  { id: "tap_500", type: "tap_count", description: "Tap 500 times", target: 500, rewardCoins: 6, rewardScore: 1000 },
  { id: "tap_1000", type: "tap_count", description: "Tap 1000 times", target: 1000, rewardCoins: 15, rewardScore: 3000 },
];

export function generateDailyMissions(dateStr: string): DailyMission[] {
  let seed = dateStr.split("-").reduce((a, b) => a + parseInt(b), 0);
  const shuffled = [...MISSION_TEMPLATES].sort(() => {
    const x = Math.sin(seed++) * 10000;
    return x - Math.floor(x) - 0.5;
  });
  return shuffled.slice(0, 5).map((t) => ({
    id: t.id,
    type: t.type,
    description: t.description,
    target: t.target,
    progress: 0,
    completed: false,
    claimed: false,
    rewardCoins: t.rewardCoins,
    rewardScore: t.rewardScore,
    rewardChestRarity: t.rewardChestRarity,
  }));
}

export function getTodayDateString(): string {
  return new Date().toISOString().split("T")[0];
}
