import { motion, AnimatePresence } from "framer-motion";
import { useGame } from "../../context/GameContext";
import { CHEST_COLORS, CHEST_EMOJIS } from "../../data/chests";
import { formatNumber } from "../../utils/gameFormulas";

export default function LuckyChest() {
  const { state, claimLuckyChest, dismissLuckyChest } = useGame();
  if (!state.showLuckyChest || !state.luckyChestData) return null;
  const chest = state.luckyChestData;
  const color = CHEST_COLORS[chest.rarity];
  const emoji = CHEST_EMOJIS[chest.rarity];

  return (
    <AnimatePresence>
      <motion.div
        className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
      >
        <motion.div
          className="relative mx-4 w-full max-w-sm rounded-2xl border-2 p-6 text-center overflow-hidden"
          style={{ borderColor: "#ffd700", background: "linear-gradient(135deg, #1a0a2e 0%, #0d0720 100%)" }}
          initial={{ scale: 0.3, rotate: -10 }}
          animate={{ scale: 1, rotate: 0 }}
          transition={{ type: "spring", bounce: 0.5 }}
        >
          <motion.div
            className="absolute inset-0 opacity-20"
            animate={{ background: ["radial-gradient(circle at 30% 30%, #ffd70040, transparent)", "radial-gradient(circle at 70% 70%, #ffd70040, transparent)"] }}
            transition={{ repeat: Infinity, duration: 2, repeatType: "reverse" }}
          />

          <button
            onClick={dismissLuckyChest}
            className="absolute right-3 top-3 text-white/50 hover:text-white text-lg font-bold z-10 w-7 h-7 flex items-center justify-center rounded-full hover:bg-white/10 transition"
          >
            ✕
          </button>

          <motion.div
            className="text-2xl font-black text-yellow-400 mb-1"
            animate={{ scale: [1, 1.05, 1] }}
            transition={{ repeat: Infinity, duration: 1.5 }}
          >
            ✨ LUCKY CHEST FOUND! ✨
          </motion.div>

          <motion.div
            className="text-7xl my-4 select-none"
            animate={{ rotate: [0, 360], scale: [1, 1.2, 1] }}
            transition={{ rotate: { duration: 3, repeat: Infinity, ease: "linear" }, scale: { duration: 1, repeat: Infinity } }}
          >
            {emoji}
          </motion.div>

          <div className="text-lg font-bold capitalize mb-3" style={{ color }}>
            {chest.rarity} Chest
          </div>

          <div className="text-sm text-white/70 mb-5 space-y-1">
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
              onClick={claimLuckyChest}
              className="py-3 rounded-xl font-black text-black text-sm"
              style={{ background: "linear-gradient(135deg, #ffd700, #ff8c00)" }}
            >
              CLAIM
            </motion.button>
            <button
              onClick={dismissLuckyChest}
              className="py-3 rounded-xl font-semibold text-white/50 text-sm border border-white/10 hover:bg-white/5 transition"
            >
              Skip
            </button>
          </div>
        </motion.div>
      </motion.div>
    </AnimatePresence>
  );
}
