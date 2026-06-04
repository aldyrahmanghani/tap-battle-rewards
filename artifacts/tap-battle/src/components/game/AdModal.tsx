import { useState, useEffect, useCallback } from "react";
import { motion, AnimatePresence } from "framer-motion";
import type { AdType } from "../../types";

interface AdReward {
  coins: number;
  boosterType?: string;
  boosterDuration?: number;
  label: string;
}

const AD_REWARDS: Record<AdType, AdReward> = {
  double_loot: { coins: 150, label: "💰 +150 Koin" },
  double_damage: { coins: 80, boosterType: "damage_x2", boosterDuration: 60, label: "💰 +80 Koin + ⚔️ 2x DMG 60s" },
  skip_spin: { coins: 50, label: "💰 +50 Koin + 🎰 Spin Lagi" },
  instant_chest: { coins: 60, label: "💰 +60 Koin + Buka Peti Instan" },
  bonus_coins: { coins: 300, label: "💰 +300 Koin Bonus!" },
  daily_gift: { coins: 50, label: "🎁 Hadiah Harian Diklaim!" },
  round_double: { coins: 0, label: "💰 Hadiah ronde ×2!" },
};

const AD_TITLES: Record<AdType, string> = {
  double_loot: "Double Loot",
  double_damage: "Double Damage",
  skip_spin: "Skip Spin Cooldown",
  instant_chest: "Buka Peti Instan",
  bonus_coins: "Bonus Coins",
  daily_gift: "Hadiah Harian",
  round_double: "Gandakan Koin Ronde",
};

interface Props {
  adType: AdType;
  onComplete: (reward: AdReward) => void;
  onClose: () => void;
}

const AD_DURATION = 5;

export default function AdModal({ adType, onComplete, onClose }: Props) {
  const [phase, setPhase] = useState<"watching" | "done">("watching");
  const [remaining, setRemaining] = useState(AD_DURATION);
  const [claimed, setClaimed] = useState(false);

  const reward = AD_REWARDS[adType];

  useEffect(() => {
    if (phase !== "watching") return;
    const interval = setInterval(() => {
      setRemaining((r) => {
        if (r <= 1) {
          clearInterval(interval);
          setPhase("done");
          return 0;
        }
        return r - 1;
      });
    }, 1000);
    return () => clearInterval(interval);
  }, [phase]);

  const handleClaim = useCallback(() => {
    if (claimed) return;
    setClaimed(true);
    onComplete(reward);
  }, [claimed, reward, onComplete]);

  return (
    <AnimatePresence>
      <motion.div
        className="fixed inset-0 z-[60] flex items-center justify-center bg-black/90"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
      >
        <motion.div
          className="relative mx-4 w-full max-w-xs rounded-2xl overflow-hidden border border-yellow-500/40"
          style={{ background: "linear-gradient(135deg, #1a0a2e 0%, #0a0618 100%)" }}
          initial={{ scale: 0.8, y: 30 }}
          animate={{ scale: 1, y: 0 }}
          transition={{ type: "spring", bounce: 0.3 }}
        >
          {phase === "watching" ? (
            <div className="p-6 text-center">
              <div className="text-xs text-white/40 font-semibold uppercase tracking-wider mb-2">
                Tonton Iklan
              </div>
              <div className="text-lg font-black text-white mb-1">{AD_TITLES[adType]}</div>

              <div className="relative my-6">
                <div className="w-24 h-24 mx-auto rounded-full bg-yellow-500/10 border-2 border-yellow-500/30 flex items-center justify-center">
                  <div className="text-5xl">📺</div>
                </div>
                <motion.div
                  className="absolute inset-0 rounded-full border-4 border-yellow-400"
                  style={{ margin: "auto", width: 96, height: 96 }}
                  animate={{ opacity: [0.3, 0.8, 0.3], scale: [0.95, 1.05, 0.95] }}
                  transition={{ repeat: Infinity, duration: 1.5 }}
                />
              </div>

              <div className="relative w-full h-2 bg-white/10 rounded-full overflow-hidden mb-4">
                <motion.div
                  className="absolute inset-y-0 left-0 bg-gradient-to-r from-yellow-500 to-orange-500 rounded-full"
                  animate={{ width: `${((AD_DURATION - remaining) / AD_DURATION) * 100}%` }}
                  transition={{ type: "tween" }}
                />
              </div>

              <div className="text-white/60 text-sm">
                Selesai dalam <span className="text-yellow-400 font-black">{remaining}s</span>
              </div>

              <div className="mt-3 text-xs text-white/30">Jangan tutup jendela ini</div>
            </div>
          ) : (
            <div className="p-6 text-center">
              <motion.div
                initial={{ scale: 0 }}
                animate={{ scale: 1 }}
                transition={{ type: "spring", bounce: 0.5 }}
                className="text-6xl mb-4"
              >
                🎉
              </motion.div>
              <div className="text-xl font-black text-white mb-2">Reward Diterima!</div>
              <div className="text-lg font-bold text-yellow-400 mb-6">{reward.label}</div>

              <motion.button
                whileTap={{ scale: 0.95 }}
                onClick={handleClaim}
                disabled={claimed}
                className="w-full py-3.5 rounded-xl font-black text-black bg-gradient-to-r from-yellow-400 to-orange-500 shadow-lg shadow-yellow-900/30 disabled:opacity-60"
              >
                {claimed ? "Diklaim! ✓" : "KLAIM REWARD"}
              </motion.button>
            </div>
          )}

          {phase === "watching" && (
            <button
              onClick={onClose}
              className="absolute top-3 right-3 w-6 h-6 rounded-full bg-white/10 text-white/40 text-xs flex items-center justify-center hover:bg-white/20 transition"
            >
              ✕
            </button>
          )}
        </motion.div>
      </motion.div>
    </AnimatePresence>
  );
}

export type { AdReward };
export { AD_REWARDS };
