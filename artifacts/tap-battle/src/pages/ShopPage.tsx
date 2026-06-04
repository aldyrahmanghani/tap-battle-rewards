import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { useGame } from "../context/GameContext";
import {
  UPGRADE_DEFINITIONS,
  getUpgradeCost,
  getUpgradeValue,
} from "../data/upgrades";
import { PET_DEFINITIONS, getPetDamage, getPetAttackInterval } from "../data/pets";
import { formatNumber, getRoundDurationSeconds } from "../utils/gameFormulas";
import type { UpgradeState } from "../types";

const UPGRADE_ORDER: (keyof UpgradeState)[] = ["damage", "roundDuration", "bonusChance"];

const CARD_STYLES: Record<keyof UpgradeState, { border: string; glow: string; accent: string }> = {
  damage: { border: "border-red-700/50", glow: "shadow-red-900/30", accent: "from-red-700 to-rose-600" },
  roundDuration: { border: "border-cyan-700/50", glow: "shadow-cyan-900/30", accent: "from-cyan-600 to-blue-600" },
  bonusChance: { border: "border-yellow-700/50", glow: "shadow-yellow-900/30", accent: "from-yellow-600 to-orange-500" },
};

export default function ShopPage() {
  const { state, buyUpgrade, upgradePet, getPetUpgradeCost } = useGame();
  const { coins } = state.player;
  const [justBought, setJustBought] = useState<string | null>(null);

  const petDef = PET_DEFINITIONS[state.pet.id];
  const petCost = getPetUpgradeCost();
  const canAffordPet = coins >= petCost;

  function handleBuyPet() {
    upgradePet();
    setJustBought("pet");
    setTimeout(() => setJustBought(null), 600);
  }

  function handleBuy(key: keyof UpgradeState) {
    buyUpgrade(key);
    setJustBought(key);
    setTimeout(() => setJustBought(null), 600);
  }

  function fmtVal(key: keyof UpgradeState, level: number): string {
    if (key === "roundDuration") {
      return `${getRoundDurationSeconds(level)} dtk`;
    }
    if (key === "bonusChance") {
      return `${Math.round((0.1 + level * 0.02) * 100)}%`;
    }
    return formatNumber(getUpgradeValue(key, level));
  }

  return (
    <div className="flex flex-col flex-1 overflow-y-auto bg-[#0a0618]">
      <div className="relative px-4 pt-4 pb-3 border-b border-purple-900/30">
        <h1 className="text-xl font-black text-white">🛒 Upgrade</h1>
        <div className="flex items-center gap-1.5 mt-1">
          <span className="text-lg">💰</span>
          <span className="text-yellow-400 font-black text-base">{coins.toLocaleString()}</span>
          <span className="text-white/40 text-xs ml-1">Koin tersedia</span>
        </div>
        <p className="text-[11px] text-white/40 mt-2">
          Dapatkan koin dari hasil ronde. Skor terbaik: {formatNumber(state.player.score)}
        </p>
      </div>

      <div className="px-4 pt-4 pb-6 space-y-3">
        {/* Pet upgrade */}
        {petDef && state.pet.unlocked && (
          <motion.div
            animate={justBought === "pet" ? { scale: [1, 1.03, 1] } : {}}
            className="rounded-2xl border p-4 relative overflow-hidden border-orange-700/50 shadow-lg shadow-orange-900/30"
            style={{
              background:
                "linear-gradient(135deg, rgba(40,20,10,0.95) 0%, rgba(10,6,24,0.98) 100%)",
            }}
          >
            <div className="flex items-start justify-between mb-3">
              <div className="flex items-center gap-2.5">
                <div className="text-2xl">{petDef.emoji}</div>
                <div>
                  <div className="text-white font-black text-sm">{petDef.name}</div>
                  <div className="text-white/40 text-[11px] mt-0.5">{petDef.description}</div>
                </div>
              </div>
              <div className="text-xs text-orange-300 font-bold">Lv.{state.pet.level}</div>
            </div>
            <div className="flex items-center justify-between mb-2.5 text-xs">
              <div className="space-y-0.5 text-white/60">
                <div>
                  DMG:{" "}
                  <span className="text-orange-300 font-bold">
                    {getPetDamage(state.pet.id, state.pet.level)}
                  </span>
                  {" → "}
                  <span className="text-green-400 font-bold">
                    {getPetDamage(state.pet.id, state.pet.level + 1)}
                  </span>
                </div>
                <div>
                  Interval:{" "}
                  <span className="text-cyan-300 font-bold">
                    {(getPetAttackInterval(state.pet.id, state.pet.level) / 1000).toFixed(1)}s
                  </span>
                </div>
              </div>
              <motion.button
                whileTap={{ scale: 0.88 }}
                onClick={handleBuyPet}
                disabled={!canAffordPet}
                className={`flex items-center gap-1 px-3.5 py-2 rounded-xl font-black text-xs ${
                  canAffordPet
                    ? "bg-gradient-to-r from-orange-600 to-red-600 text-white"
                    : "bg-white/5 text-white/25 cursor-not-allowed"
                }`}
              >
                💰 {formatNumber(petCost)}
              </motion.button>
            </div>
          </motion.div>
        )}

        {UPGRADE_ORDER.map((key) => {
          const def = UPGRADE_DEFINITIONS[key];
          const currentLevel = state.upgrades[key];
          const cost = getUpgradeCost(key, currentLevel);
          const canAfford = coins >= cost;
          const isMaxed = currentLevel >= def.maxLevel;
          const pct = (currentLevel / def.maxLevel) * 100;
          const style = CARD_STYLES[key];
          const bought = justBought === key;

          return (
            <motion.div
              key={key}
              animate={bought ? { scale: [1, 1.03, 1] } : {}}
              className={`rounded-2xl border p-4 relative overflow-hidden ${style.border} shadow-lg ${style.glow}`}
              style={{
                background:
                  "linear-gradient(135deg, rgba(20,10,40,0.95) 0%, rgba(10,6,24,0.98) 100%)",
              }}
            >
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
                <div className="text-xs text-purple-300 font-bold shrink-0">
                  {isMaxed ? "MAX" : `Lv.${currentLevel}`}
                </div>
              </div>

              <div className="flex items-center justify-between mb-2.5">
                <div className="flex items-center gap-1.5 text-xs">
                  <span className="text-purple-300 font-bold">{fmtVal(key, currentLevel)}</span>
                  {!isMaxed && (
                    <>
                      <span className="text-white/20">→</span>
                      <span className="text-green-400 font-bold">{fmtVal(key, currentLevel + 1)}</span>
                    </>
                  )}
                </div>
                {!isMaxed && (
                  <motion.button
                    whileTap={{ scale: 0.88 }}
                    onClick={() => handleBuy(key)}
                    disabled={!canAfford}
                    className={`flex items-center gap-1 px-3.5 py-2 rounded-xl font-black text-xs ${
                      canAfford
                        ? `bg-gradient-to-r ${style.accent} text-white`
                        : "bg-white/5 text-white/25 cursor-not-allowed"
                    }`}
                  >
                    💰 {formatNumber(cost)}
                  </motion.button>
                )}
              </div>

              <div className="h-2 bg-black/40 rounded-full overflow-hidden">
                <motion.div
                  className={`h-full bg-gradient-to-r ${style.accent} rounded-full`}
                  animate={{ width: `${pct}%` }}
                  transition={{ type: "tween", duration: 0.4 }}
                />
              </div>
            </motion.div>
          );
        })}
      </div>
    </div>
  );
}
