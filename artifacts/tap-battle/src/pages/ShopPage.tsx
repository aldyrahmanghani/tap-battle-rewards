import { motion } from "framer-motion";
import { useGame } from "../context/GameContext";
import { UPGRADE_DEFINITIONS, getUpgradeCost, getUpgradeValue } from "../data/upgrades";
import { formatNumber } from "../utils/gameFormulas";
import type { UpgradeState } from "../types";

const UPGRADE_ORDER: (keyof UpgradeState)[] = [
  "damage",
  "critChance",
  "critDamage",
  "autoDamage",
  "scoreMultiplier",
];

export default function ShopPage() {
  const { state, buyUpgrade } = useGame();
  const { score, coins } = state.player;

  return (
    <div className="flex flex-col flex-1 overflow-y-auto bg-[#0a0618]">
      <div className="px-4 pt-4 pb-2">
        <h1 className="text-xl font-black text-white">⚔️ Upgrade Shop</h1>
        <div className="flex items-center gap-3 mt-1">
          <span className="text-sm text-white/60">🏆 <span className="text-white font-semibold">{formatNumber(score)}</span> Score</span>
          <span className="text-sm text-white/60">💰 <span className="text-yellow-400 font-semibold">{coins}</span> Coins</span>
        </div>
      </div>

      <div className="px-4 pb-6 space-y-3">
        {UPGRADE_ORDER.map((key) => {
          const def = UPGRADE_DEFINITIONS[key];
          if (!def) return null;
          const currentLevel = state.upgrades[key];
          const cost = getUpgradeCost(key, currentLevel);
          const currentValue = getUpgradeValue(key, currentLevel);
          const nextValue = getUpgradeValue(key, currentLevel + 1);
          const canAfford = score >= cost;
          const isMaxed = currentLevel >= def.maxLevel;

          return (
            <motion.div
              key={key}
              className="rounded-2xl border border-purple-900/40 p-4 bg-white/3"
              style={{ background: "rgba(30,10,60,0.5)" }}
              whileTap={{ scale: canAfford && !isMaxed ? 0.98 : 1 }}
            >
              <div className="flex items-start justify-between mb-2">
                <div className="flex items-center gap-2">
                  <span className="text-2xl">{def.emoji}</span>
                  <div>
                    <div className="text-white font-bold text-sm">{def.name}</div>
                    <div className="text-white/50 text-xs">{def.description}</div>
                  </div>
                </div>
                <div className="text-right">
                  <div className="text-xs text-purple-300 font-bold">Lv. {currentLevel}</div>
                  {!isMaxed && (
                    <div className="text-xs text-white/40">/{def.maxLevel}</div>
                  )}
                </div>
              </div>

              <div className="flex items-center justify-between">
                <div className="text-xs text-white/60">
                  <span className="text-purple-300 font-semibold">
                    {key === "critChance"
                      ? `${Math.min(currentValue * 2, 90)}%`
                      : key === "critDamage" || key === "scoreMultiplier"
                      ? `${currentValue}%`
                      : formatNumber(currentValue)}
                  </span>
                  {!isMaxed && (
                    <>
                      {" → "}
                      <span className="text-green-400 font-semibold">
                        {key === "critChance"
                          ? `${Math.min(nextValue * 2, 90)}%`
                          : key === "critDamage" || key === "scoreMultiplier"
                          ? `${nextValue}%`
                          : formatNumber(nextValue)}
                      </span>
                    </>
                  )}
                </div>

                {isMaxed ? (
                  <div className="px-4 py-1.5 rounded-xl bg-yellow-500/20 border border-yellow-500/40 text-yellow-400 text-xs font-bold">
                    MAX
                  </div>
                ) : (
                  <motion.button
                    whileTap={{ scale: 0.9 }}
                    onClick={() => buyUpgrade(key)}
                    disabled={!canAfford}
                    className={`flex items-center gap-1.5 px-4 py-2 rounded-xl font-bold text-sm transition-all ${
                      canAfford
                        ? "bg-gradient-to-r from-purple-600 to-violet-600 text-white shadow-lg shadow-purple-900/40"
                        : "bg-white/5 text-white/30 cursor-not-allowed"
                    }`}
                  >
                    🏆 {formatNumber(cost)}
                  </motion.button>
                )}
              </div>

              <div className="mt-2 h-1.5 bg-black/30 rounded-full overflow-hidden">
                <motion.div
                  className="h-full bg-gradient-to-r from-purple-600 to-violet-400 rounded-full"
                  animate={{ width: `${Math.min((currentLevel / def.maxLevel) * 100, 100)}%` }}
                  transition={{ type: "tween", duration: 0.3 }}
                />
              </div>
            </motion.div>
          );
        })}
      </div>
    </div>
  );
}
