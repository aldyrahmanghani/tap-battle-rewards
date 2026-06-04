export type SkillId = "fireball" | "rage" | "critical_strike";

export interface SkillDefinition {
  id: SkillId;
  name: string;
  emoji: string;
  description: string;
  cooldownMs: number;
  color: string;
}

export const SKILL_DEFINITIONS: Record<SkillId, SkillDefinition> = {
  fireball: {
    id: "fireball",
    name: "Fireball",
    emoji: "🔥",
    description: "Ledakan api — 5× damage tap seketika",
    cooldownMs: 15_000,
    color: "#f97316",
  },
  rage: {
    id: "rage",
    name: "Rage Mode",
    emoji: "💢",
    description: "Damage ×2 selama 8 detik",
    cooldownMs: 45_000,
    color: "#ef4444",
  },
  critical_strike: {
    id: "critical_strike",
    name: "Critical Strike",
    emoji: "⚡",
    description: "5 tap berikutnya pasti crit",
    cooldownMs: 20_000,
    color: "#eab308",
  },
};

export const RAGE_DURATION_MS = 8_000;
export const CRIT_STRIKE_TAPS = 5;
export const FIREBALL_DAMAGE_MULT = 5;
