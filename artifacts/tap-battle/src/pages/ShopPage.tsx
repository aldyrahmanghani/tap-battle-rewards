import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { useGame } from "../context/GameContext";
import { UPGRADE_DEFINITIONS, getUpgradeCost, getUpgradeValue } from "../data/upgrades";
import { formatNumber } from "../utils/gameFormulas";
import type { UpgradeState } from "../types";

const UPGRADE_ORDER: (keyof UpgradeState)[] = [
  "damage", "critChance", "critDamage", "autoDamage", "scoreMultiplier",
];

const CARD_STYLES: Record<string, { border: string; glow: string; accent: string }> = {
  damage:          { border: "border-red-700/50",    glow: "shadow-red-900/30",    accent: "from-red-700 to-rose-600" },
  critChance:      { border: "border-orange-700/50", glow: "shadow-orange-900/30", accent: "from-orange-600 to-amber-500" },
  critDamage:      { border: "border-yellow-700/50", glow: "shadow-yellow-900/30", accent: "from-yellow-600 to-orange-500" },
  autoDamage:      { border: "border-cyan-700/50",   glow: "shadow-cyan-900/30",   accent: "from-cyan-600 to-blue-600" },
  scoreMultiplier: { border: "border-purple-700/50", glow: "shadow-purple-900/30", accent: "from-purple-600 to-violet-600" },
};

export default function ShopPage() {
  const { state, buyUpgrade } = useGame();
  const { score } = state.player;
  const [justBought, setJustBought] = useState<string | null>(null);

  function handleBuy(key: keyof UpgradeState) {
    buyUpgrade(key);
    setJustBought(key);
    setTimeout(() => setJustBought(null), 600);
  }

  return (
    <div className="flex flex-col flex-1 overflow-y-auto bg-[#0a0618]">
      {/* Header */}
      <div className="relative px-4 pt-4 pb-3 border-b border-purple-900/30 overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-b from-purple-900/10 to-transparent pointer-events-none" />
        <h1 className="text-xl font-black text-white relative z-10">⚔️ Upgrade Shop</h1>
        <div className="flex items-center gap-1.5 mt-1 relative z-10">
          <span className="text-lg">🏆</span>
          <span className="text-white font-black text-base">{formatNumber(score)}</span>
          <span className="text-white/40 text-xs ml-1">Score tersedia</span>
        </div>
      </div>

      <div className="px-4 pt-4 pb-6 space-y-3">
        {UPGRADE_ORDER.map((key) => {
          const def = UPGRADE_DEFINITIONS[key];
          if (!def) return null;
          const currentLevel = state.upgrades[key];
          const cost = getUpgradeCost(key, currentLevel);
          const currentValue = getUpgradeValue(key, currentLevel);
          const nextValue = getUpgradeValue(key, currentLevel + 1);
          const canAfford = score >= cost;
          const isMaxed = currentLevel >= def.maxLevel;
          const pct = (currentLevel / def.maxLevel) * 100;
          const style = CARD_STYLES[key] ?? CARD_STYLES.damage;
          const bought = justBought === key;

          const fmtVal = (v: number) => {
            if (key === "critChance") return `${Math.min(v * 2, 90)}%`;
            if (key === "critDamage" || key === "scoreMultiplier") return `${v}%`;
            return formatNumber(v);
          };

          return (
            <motion.div
              key={key}
              animate={bought ? { scale: [1, 1.03, 1] } : {}}
              transition={{ duration: 0.3 }}
              className={`rounded-2xl border p-4 relative overflow-hidden ${style.border} shadow-lg ${style.glow}`}
              style={{ background: "linear-gradient(135deg, rgba(20,10,40,0.95) 0%, rgba(10,6,24,0.98) 100%)" }}
            >
              {/* Top glow strip */}
              <div className={`absolute top-0 left-0 right-0 h-px bg-gradient-to-r from-transparent ${style.border.replace("border-", "via-").replace("/50", "/60")} to-transparent`} />

              {/* Buy flash effect */}
              <AnimatePresence>
                {bought && (
                  <motion.div
                    className="absolute inset-0 bg-white/10 rounded-2xl"
                    initial={{ opacity: 1 }}
                    animate={{ opacity: 0 }}
                    exit={{ opacity: 0 }}
                    transition={{ duration: 0.4 }}
                  />
                )}
              </AnimatePresence>

              <div className="flex items-start justify-between mb-3">
                <div className="flex items-center gap-2.5">
                  <div className="text-2xl">{def.emoji}</div>
                  <div>
                    <div className="text-white font-black text-sm">{def.name}</div>
                    <div className="text-white/40 text-[11px] mt-0.5">{def.description}</div>
                  </div>
                </div>
                <div className="text-right shrink-0 ml-2">
                  {isMaxed ? (
                    <motion.div
                      animate={{ scale: [1, 1.05, 1] }}
                      transition={{ repeat: Infinity, duration: 2 }}
                      className="text-xs font-black bg-gradient-to-r from-yellow-500 to-amber-400 bg-clip-text text-transparent border border-yellow-500/40 px-2 py-0.5 rounded-full"
                    >
                      ✨ MAX
                    </motion.div>
                  ) : (
                    <div className="text-xs text-purple-300 font-bold">
                      Lv.{currentLevel} <span className="text-white/30">/ {def.maxLevel}</span>
                    </div>
                  )}
                </div>
              </div>

              {/* Value display */}
              <div className="flex items-center justify-between mb-2.5">
                <div className="flex items-center gap-1.5 text-xs">
                  <span className="text-purple-300 font-bold">{fmtVal(currentValue)}</span>
                  {!isMaxed && (
                    <>
                      <span className="text-white/20">→</span>
                      <span className="text-green-400 font-bold">{fmtVal(nextValue)}</span>
                    </>
                  )}
                </div>

                {!isMaxed && (
                  <motion.button
                    whileTap={{ scale: 0.88 }}
                    onClick={() => handleBuy(key)}
                    disabled={!canAfford}
                    className={`flex items-center gap-1.5 px-3.5 py-2 rounded-xl font-black text-xs transition-all shadow-lg ${
                      canAfford
                        ? `bg-gradient-to-r ${style.accent} text-white shadow-lg`
                        : "bg-white/5 text-white/25 cursor-not-allowed border border-white/8"
                    }`}
                  >
                    🏆 {formatNumber(cost)}
                  </motion.button>
                )}
              </div>

              {/* Progress bar */}
              <div className="h-2 bg-black/40 rounded-full overflow-hidden">
                <motion.div
                  className={`h-full bg-gradient-to-r ${style.accent} rounded-full`}
                  animate={{ width: `${pct}%` }}
                  transition={{ type: "tween", duration: 0.4 }}
                />
              </div>
              <div className="flex justify-between mt-1">
                <div className="flex gap-0.5">
                  {[...Array(Math.min(def.maxLevel, 10))].map((_, i) => (
                    <div
                      key={i}
                      className={`w-1 h-1 rounded-full ${i < currentLevel ? "bg-purple-400" : "bg-white/10"}`}
                    />
                  ))}
                </div>
                <span className="text-[9px] text-white/20">{Math.round(pct)}%</span>
              </div>
            </motion.div>
          );
        })}
      </div>
    </div>
  );
}
