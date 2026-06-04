import type { Monster } from "../types";

export type SpriteArchetype =
  | "slime"
  | "insect"
  | "beast"
  | "mushroom"
  | "serpent"
  | "dragon"
  | "golem"
  | "ghost"
  | "aquatic"
  | "humanoid"
  | "elemental"
  | "cosmic";

const WORLD_PALETTES: Record<
  number,
  { primary: string; secondary: string; accent: string; glow: string }
> = {
  1: { primary: "#4ade80", secondary: "#166534", accent: "#bbf7d0", glow: "#22c55e" },
  2: { primary: "#34d399", secondary: "#065f46", accent: "#6ee7b7", glow: "#10b981" },
  3: { primary: "#a8a29e", secondary: "#44403c", accent: "#d6d3d1", glow: "#78716c" },
  4: { primary: "#fbbf24", secondary: "#b45309", accent: "#fde68a", glow: "#f59e0b" },
  5: { primary: "#7dd3fc", secondary: "#0369a1", accent: "#e0f2fe", glow: "#38bdf8" },
  6: { primary: "#f87171", secondary: "#991b1b", accent: "#fecaca", glow: "#ef4444" },
  7: { primary: "#60a5fa", secondary: "#1d4ed8", accent: "#bfdbfe", glow: "#3b82f6" },
  8: { primary: "#c4b5fd", secondary: "#6d28d9", accent: "#ede9fe", glow: "#8b5cf6" },
  9: { primary: "#a78bfa", secondary: "#5b21b6", accent: "#ddd6fe", glow: "#7c3aed" },
  10: { primary: "#f472b6", secondary: "#9d174d", accent: "#fbcfe8", glow: "#ec4899" },
};

export function getMonsterPalette(world: number) {
  return WORLD_PALETTES[world] ?? WORLD_PALETTES[1];
}

export function getSpriteArchetype(monster: Pick<Monster, "id" | "name" | "tier">): SpriteArchetype {
  const key = `${monster.id} ${monster.name}`.toLowerCase();

  if (/slime|blob|magma crawler/.test(key)) return "slime";
  if (/beetle|wasp|spider|bat|scorpion|drone|satellite/.test(key)) return "insect";
  if (/mushroom|shroom/.test(key)) return "mushroom";
  if (/snake|worm|serpent|hydra|leviathan/.test(key)) return "serpent";
  if (/dragon|wyrm|kraken|phoenix|garuda|griffin|wyvern/.test(key)) return "dragon";
  if (/golem|gargoyle|gem|meteor|colossus|titan|crab/.test(key)) return "golem";
  if (/ghost|banshee|phantom|wraith|shadow/.test(key)) return "ghost";
  if (/shark|jelly|octopus|whale|siren|ocean|abyssal/.test(key)) return "aquatic";
  if (/witch|knight|mummy|djinn|pharaoh|queen|angel|demon|imp|minotaur|troll|sphinx/.test(key))
    return "humanoid";
  if (/cosmic|void|nebula|supernova|black hole|galactic|primordial|eternal|celestial/.test(key))
    return "cosmic";
  if (/wolf|rabbit|fox|deer|bear|boar|camel|vulture|yeti|penguin|hawk|pegasus|alien|robot/.test(key))
    return "beast";
  if (/ifrit|infernal|blizzard|thunder|fire|ice|lava|storm|ember/.test(key)) return "elemental";

  if (monster.tier === "boss") return "dragon";
  if (monster.tier === "miniboss") return "golem";
  return "beast";
}
