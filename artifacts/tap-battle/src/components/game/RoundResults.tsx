import { useState, useCallback } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { useGame } from "../../context/GameContext";
import { formatNumber } from "../../utils/gameFormulas";
import AdModal from "./AdModal";

export default function RoundResults() {
  const { state, claimRoundReward } = useGame();
  const { round } = state;
  const [showAd, setShowAd] = useState(false);
  const [claimed, setClaimed] = useState(false);

  const handleClaimNormal = useCallback(() => {
    if (claimed) return;
    setClaimed(true);
    claimRoundReward(1);
  }, [claimed, claimRoundReward]);

  const handleAdComplete = useCallback(() => {
    setShowAd(false);
    if (claimed) return;
    setClaimed(true);
    claimRoundReward(2);
  }, [claimed, claimRoundReward]);

  if (round.phase !== "ended" || round.rewardClaimed) return null;

  return (
    <>
      {showAd && (
        <AdModal
          adType="round_double"
          onComplete={handleAdComplete}
          onClose={() => setShowAd(false)}
        />
      )}
      <AnimatePresence>
        <motion.div
          className="fixed inset-0 z-[55] flex items-center justify-center bg-black/85 backdrop-blur-sm px-4"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
        >
          <motion.div
            className="w-full max-w-sm rounded-2xl border border-purple-500/40 p-6 text-center"
            style={{ background: "linear-gradient(135deg, #1a0a2e 0%, #0d0720 100%)" }}
            initial={{ scale: 0.85, y: 24 }}
            animate={{ scale: 1, y: 0 }}
            transition={{ type: "spring", bounce: 0.35 }}
          >
            <div className="text-5xl mb-3">🏁</div>
            <h2 className="text-xl font-black text-white mb-1">Ronde Selesai!</h2>
            <p className="text-white/50 text-xs mb-4">Skor ronde dikonversi menjadi koin</p>

            <div className="rounded-xl bg-white/5 border border-white/10 p-4 mb-5 space-y-2">
              <div className="flex justify-between text-sm">
                <span className="text-white/60">Skor ronde</span>
                <span className="text-blue-300 font-bold">🏆 {formatNumber(round.score)}</span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-white/60">Koin didapat</span>
                <span className="text-yellow-400 font-black text-lg">
                  💰 {round.pendingCoins.toLocaleString()}
                </span>
              </div>
            </div>

            <div className="space-y-2">
              <motion.button
                whileTap={{ scale: 0.96 }}
                onClick={handleClaimNormal}
                disabled={claimed}
                className="w-full py-3.5 rounded-xl font-black text-white bg-gradient-to-r from-purple-600 to-violet-700 disabled:opacity-50"
              >
                Klaim Hadiah
              </motion.button>
              <motion.button
                whileTap={{ scale: 0.96 }}
                onClick={() => setShowAd(true)}
                disabled={claimed}
                className="w-full py-3.5 rounded-xl font-black text-black bg-gradient-to-r from-yellow-400 to-orange-500 disabled:opacity-50 flex items-center justify-center gap-2"
              >
                <span>📺</span>
                <span>×2 Koin (Iklan)</span>
              </motion.button>
              <p className="text-[10px] text-white/30 pt-1">
                Bonus iklan: {round.pendingCoins * 2} koin total
              </p>
            </div>
          </motion.div>
        </motion.div>
      </AnimatePresence>
    </>
  );
}
