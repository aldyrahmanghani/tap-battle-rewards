import { useState, useEffect, useCallback } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { useGame } from "../../context/GameContext";
import { CHEST_COLORS, CHEST_EMOJIS } from "../../data/chests";
import { formatNumber } from "../../utils/gameFormulas";
import AdModal from "./AdModal";
import type { AdType } from "../../types";

type Phase = "locked" | "opening" | "open";

export default function ChestPopup() {
  const { state, claimChest, dismissChest, dispatch } = useGame();
  const chest = state.pendingChest;
  const [phase, setPhase] = useState<Phase>("locked");
  const [countdown, setCountdown] = useState(3);
  const [showAd, setShowAd] = useState(false);

  useEffect(() => {
    if (chest) setPhase("locked");
  }, [chest?.rarity]);

  useEffect(() => {
    if (phase !== "opening") return;
    setCountdown(3);
    const interval = setInterval(() => {
      setCountdown((c) => {
        if (c <= 1) {
          clearInterval(interval);
          setPhase("open");
          return 0;
        }
        return c - 1;
      });
    }, 1000);
    return () => clearInterval(interval);
  }, [phase]);

  const handleAdComplete = useCallback(() => {
    setShowAd(false);
    setPhase("open");
    dispatch({ type: "AD_REWARD", adType: "instant_chest" });
  }, [dispatch]);

  if (!chest) return null;

  const color = CHEST_COLORS[chest.rarity];
  const emoji = CHEST_EMOJIS[chest.rarity];

  return (
    <>
      {showAd && (
        <AdModal
          adType={"instant_chest" as AdType}
          onComplete={handleAdComplete}
          onClose={() => setShowAd(false)}
        />
      )}
      <AnimatePresence>
        <motion.div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 backdrop-blur-sm"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
        >
          <motion.div
            className="relative mx-4 w-full max-w-sm rounded-2xl border-2 p-6 text-center overflow-hidden"
            style={{ borderColor: color, background: "linear-gradient(135deg, #1a0a2e 0%, #0d0720 100%)" }}
            initial={{ scale: 0.5, y: 50 }}
            animate={{ scale: 1, y: 0 }}
            transition={{ type: "spring", bounce: 0.4 }}
          >
            <div
              className="absolute inset-0 pointer-events-none"
              style={{
                background: `radial-gradient(ellipse at top, ${color}18 0%, transparent 60%)`,
              }}
            />

            <div className="text-xs font-bold tracking-widest uppercase mb-1" style={{ color }}>
              {chest.rarity} Chest
            </div>

            {phase === "locked" && (
              <motion.div
                animate={{ rotate: [-3, 3, -3], y: [0, -6, 0] }}
                transition={{ repeat: Infinity, duration: 1.2, ease: "easeInOut" }}
                className="text-7xl my-5 select-none"
              >
                🔒
              </motion.div>
            )}

            {phase === "opening" && (
              <div className="relative my-5">
                <motion.div
                  className="text-7xl select-none"
                  animate={{ rotate: [-5, 5, -5], scale: [1, 1.05, 1] }}
                  transition={{ repeat: Infinity, duration: 0.4 }}
                >
                  {emoji}
                </motion.div>
                <div className="absolute inset-0 flex items-center justify-center">
                  <div className="w-16 h-16 rounded-full bg-black/50 flex items-center justify-center">
                    <span className="text-white font-black text-3xl">{countdown}</span>
                  </div>
                </div>
              </div>
            )}

            {phase === "open" && (
              <motion.div
                initial={{ scale: 0.5, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                transition={{ type: "spring", bounce: 0.5 }}
                className="text-7xl my-5 select-none"
              >
                {emoji}
              </motion.div>
            )}

            <div className="text-lg font-black capitalize mb-3" style={{ color }}>
              {phase === "locked" ? "Peti Terkunci!" : phase === "opening" ? "Membuka..." : `${chest.rarity} Chest!`}
            </div>

            {phase === "open" && (
              <motion.div
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                className="text-sm text-white/70 mb-4 space-y-1.5 bg-white/5 rounded-xl p-3"
              >
                <div>🏆 <span className="text-white font-semibold">{formatNumber(chest.scoreReward)}</span> Score</div>
                {chest.booster && (
                  <div>⚡ <span className="text-orange-400 font-semibold capitalize">{chest.booster.replace(/_/g, " ")}</span> Booster!</div>
                )}
              </motion.div>
            )}

            {phase === "locked" && (
              <div className="space-y-2 mt-4">
                <motion.button
                  whileTap={{ scale: 0.95 }}
                  onClick={() => setPhase("opening")}
                  className="w-full py-3 rounded-xl font-bold text-white text-sm border border-white/20 hover:bg-white/5 transition flex items-center justify-center gap-2"
                >
                  <span>⏱️</span> Buka Sekarang <span className="text-white/50">(tunggu 3 detik)</span>
                </motion.button>
                <motion.button
                  whileTap={{ scale: 0.95 }}
                  onClick={() => setShowAd(true)}
                  className="w-full py-3 rounded-xl font-black text-black text-sm shadow-lg flex items-center justify-center gap-2"
                  style={{ background: `linear-gradient(135deg, ${color}, #f59e0b)` }}
                >
                  📺 Tonton Iklan → Buka Instan
                </motion.button>
                <button
                  onClick={dismissChest}
                  className="w-full py-2 text-white/40 text-xs hover:text-white/60 transition"
                >
                  Lewati
                </button>
              </div>
            )}

            {phase === "open" && (
              <motion.button
                whileTap={{ scale: 0.95 }}
                onClick={claimChest}
                className="w-full py-3.5 rounded-xl font-black text-white text-sm shadow-lg"
                style={{ background: `linear-gradient(135deg, ${color}, #7c3aed)` }}
              >
                KLAIM REWARD!
              </motion.button>
            )}
          </motion.div>
        </motion.div>
      </AnimatePresence>
    </>
  );
}
