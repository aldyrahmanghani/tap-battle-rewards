import { motion, AnimatePresence } from "framer-motion";
import { useGame } from "../../context/GameContext";
import { CHEST_COLORS, CHEST_EMOJIS } from "../../data/chests";
import { formatNumber } from "../../utils/gameFormulas";

export default function ChestPopup() {
  const { state, claimChest, dismissChest } = useGame();
  const chest = state.pendingChest;
  if (!chest) return null;

  const color = CHEST_COLORS[chest.rarity];
  const emoji = CHEST_EMOJIS[chest.rarity];

  return (
    <AnimatePresence>
      <motion.div
        className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 backdrop-blur-sm"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
      >
        <motion.div
          className="relative mx-4 w-full max-w-sm rounded-2xl border-2 p-6 text-center"
          style={{ borderColor: color, background: "linear-gradient(135deg, #1a0a2e 0%, #0d0720 100%)" }}
          initial={{ scale: 0.5, y: 50 }}
          animate={{ scale: 1, y: 0 }}
          transition={{ type: "spring", bounce: 0.4 }}
        >
          <button
            onClick={dismissChest}
            className="absolute right-3 top-3 text-white/50 hover:text-white text-lg font-bold leading-none w-7 h-7 flex items-center justify-center rounded-full hover:bg-white/10 transition"
          >
            ✕
          </button>

          <div className="text-xs font-bold tracking-widest uppercase mb-1" style={{ color }}>
            Bonus Reward
          </div>

          <motion.div
            className="text-7xl my-4 select-none"
            animate={{ rotate: [0, -8, 8, -8, 0], scale: [1, 1.1, 1] }}
            transition={{ repeat: Infinity, duration: 2, ease: "easeInOut" }}
          >
            {emoji}
          </motion.div>

          <div className="text-xl font-black capitalize mb-1" style={{ color }}>
            {chest.rarity} Chest
          </div>

          <div className="text-sm text-white/70 mb-4 space-y-1">
            <div>🏆 <span className="text-white font-semibold">{formatNumber(chest.scoreReward)}</span> Score</div>
            {chest.coinReward > 0 && (
              <div>💰 <span className="text-yellow-400 font-semibold">{chest.coinReward}</span> Coins</div>
            )}
            {chest.booster && (
              <div>⚡ <span className="text-orange-400 font-semibold capitalize">{chest.booster.replace(/_/g, " ")}</span> Booster!</div>
            )}
          </div>

          <div className="grid grid-cols-2 gap-3">
            <motion.button
              whileTap={{ scale: 0.95 }}
              onClick={claimChest}
              className="py-3 rounded-xl font-bold text-white text-sm shadow-lg"
              style={{ background: `linear-gradient(135deg, ${color}, #7c3aed)` }}
            >
              CLAIM
            </motion.button>
            <button
              onClick={dismissChest}
              className="py-3 rounded-xl font-semibold text-white/60 text-sm border border-white/10 hover:bg-white/5 transition"
            >
              Skip
            </button>
          </div>
        </motion.div>
      </motion.div>
    </AnimatePresence>
  );
}
