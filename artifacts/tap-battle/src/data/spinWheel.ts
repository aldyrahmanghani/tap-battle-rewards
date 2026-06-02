import type { SpinSegment } from "../types";

export const SPIN_SEGMENTS: SpinSegment[] = [
  { label: "500 Score", type: "score", value: 500, weight: 20, color: "#4a9eff" },
  { label: "2 Coins", type: "coins", value: 2, weight: 18, color: "#ffd700" },
  { label: "2x Damage", type: "booster", value: "damage_x2", weight: 12, color: "#ff6b35" },
  { label: "2000 Score", type: "score", value: 2000, weight: 14, color: "#4a9eff" },
  { label: "5 Coins", type: "coins", value: 5, weight: 10, color: "#ffd700" },
  { label: "Common Chest", type: "chest", value: "common", weight: 10, color: "#8b7355" },
  { label: "2x Score", type: "booster", value: "score_x2", weight: 6, color: "#00c853" },
  { label: "Rare Chest", type: "chest", value: "rare", weight: 5, color: "#4169e1" },
  { label: "10 Coins", type: "coins", value: 10, weight: 3, color: "#ffd700" },
  { label: "Epic Chest", type: "chest", value: "epic", weight: 2, color: "#9400d3" },
];

export function pickSpinResult(): SpinSegment {
  const total = SPIN_SEGMENTS.reduce((s, seg) => s + seg.weight, 0);
  let r = Math.random() * total;
  for (const seg of SPIN_SEGMENTS) {
    r -= seg.weight;
    if (r <= 0) return seg;
  }
  return SPIN_SEGMENTS[0];
}
