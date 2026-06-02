import { motion, AnimatePresence } from "framer-motion";
import { useGame } from "../../context/GameContext";

export default function BossWarning() {
  const { state, dismissBossWarning } = useGame();
  if (!state.showBossWarning || !state.currentMonster) return null;
  const monster = state.currentMonster.monster;

  return (
    <AnimatePresence>
      <motion.div
        className="fixed inset-0 z-50 flex items-center justify-center"
        style={{ background: "radial-gradient(circle, #7f0000cc, #000000ee)" }}
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        onClick={dismissBossWarning}
      >
        <div className="text-center px-6 pointer-events-none">
          <motion.div
            className="text-red-500 font-black tracking-widest text-sm uppercase mb-3 opacity-90"
            animate={{ opacity: [0.5, 1, 0.5] }}
            transition={{ repeat: Infinity, duration: 1 }}
          >
            ⚠️ Warning ⚠️
          </motion.div>

          <motion.div
            initial={{ scale: 0 }}
            animate={{ scale: [0, 1.3, 1] }}
            transition={{ duration: 0.6, ease: "backOut" }}
            className="text-9xl mb-4"
          >
            {monster.emoji}
          </motion.div>

          <motion.div
            initial={{ y: 30, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            transition={{ delay: 0.3 }}
            className="text-3xl font-black text-red-400 mb-1"
          >
            {monster.name}
          </motion.div>

          <motion.div
            initial={{ y: 30, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            transition={{ delay: 0.5 }}
            className="text-lg font-bold text-yellow-400 mb-6"
          >
            BOSS ENCOUNTER!
          </motion.div>

          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: [0, 1, 0] }}
            transition={{ delay: 1, repeat: Infinity, duration: 1.2 }}
            className="text-white/60 text-sm"
          >
            Tap anywhere to continue
          </motion.div>
        </div>
      </motion.div>
    </AnimatePresence>
  );
}
