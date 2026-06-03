export interface DailyGiftReward {
  day: number;
  coins: number;
  emoji: string;
  label: string;
  highlight?: boolean;
}

export const DAILY_GIFT_REWARDS: DailyGiftReward[] = [
  { day: 1, coins: 50,  emoji: "🎁", label: "Hadiah Hari 1" },
  { day: 2, coins: 100, emoji: "💰", label: "Hadiah Hari 2" },
  { day: 3, coins: 150, emoji: "💎", label: "Hadiah Hari 3" },
  { day: 4, coins: 200, emoji: "⚡", label: "Hadiah Hari 4" },
  { day: 5, coins: 300, emoji: "🔥", label: "Hadiah Hari 5" },
  { day: 6, coins: 400, emoji: "👑", label: "Hadiah Hari 6" },
  { day: 7, coins: 500, emoji: "🏆", label: "Hadiah Hari 7 — JACKPOT!", highlight: true },
];

export function getGiftDay(giftStreak: number): number {
  return (giftStreak % 7) + 1;
}

export function isGiftAvailable(lastGiftDate: string | null | undefined): boolean {
  if (!lastGiftDate) return true;
  const today = new Date().toISOString().split("T")[0];
  return lastGiftDate !== today;
}

export function isGiftStreakBroken(lastGiftDate: string | null | undefined): boolean {
  if (!lastGiftDate) return false;
  const last = new Date(lastGiftDate).getTime();
  const now = Date.now();
  const diffDays = (now - last) / 86_400_000;
  return diffDays >= 2;
}
