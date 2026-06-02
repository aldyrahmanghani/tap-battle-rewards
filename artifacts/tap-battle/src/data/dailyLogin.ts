import type { DailyLoginReward } from "../types";

export const DAILY_LOGIN_REWARDS: DailyLoginReward[] = [
  { day: 1, coins: 2, description: "Day 1 Login Bonus" },
  { day: 2, coins: 4, description: "Day 2 Login Bonus" },
  { day: 3, coins: 6, chestRarity: "common", description: "Day 3 Login Bonus + Common Chest" },
  { day: 4, coins: 8, booster: "damage_x2", description: "Day 4 Login Bonus + 2x Damage Booster" },
  { day: 5, coins: 12, chestRarity: "rare", description: "Day 5 Login Bonus + Rare Chest" },
  { day: 6, coins: 16, booster: "score_x2", description: "Day 6 Login Bonus + 2x Score Booster" },
  { day: 7, coins: 25, chestRarity: "epic", description: "Day 7 Login Bonus + Epic Chest" },
];
