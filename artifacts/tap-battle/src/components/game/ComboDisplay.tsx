import { motion } from "framer-motion";
import { useGame } from "../../context/GameContext";
import { getComboMultiplier } from "../../utils/gameFormulas";

export default function ComboDisplay() {
  const { state } = useGame();
  const { comboCount } = state;
  const monster = state.currentMonster;

  if (!monster || monster.isDefeated || comboCount < 2 || state.round.phase !== "playing") {
    return null;
  }

  const mult = getComboMultiplier(comboCount);
  const pct = Math.min(100, ((comboCount - 1) / 50) * 100);
  const isHot = comboCount >= 10;
  const isFire = comboCount >= 25;

  return (
    <motion.div
      key={comboCount}
      initial={{ scale: 1.3, opacity: 0 }}
      animate={{ scale: 1, opacity: 1 }}
      className="absolute top-3 left-3 z-20 pointer-events-none"
    >
      <div
        className={`rounded-2xl px-3 py-2 border backdrop-blur-sm ${
          isFire
            ? "bg-orange-500/25 border-orange-400/60 shadow-[0_0_20px_rgba(249,115,22,0.5)]"
            : isHot
              ? "bg-yellow-500/20 border-yellow-400/50 shadow-[0_0_15px_rgba(234,179,8,0.4)]"
              : "bg-purple-500/15 border-purple-400/30"
        }`}
      >
        <div className="flex items-baseline gap-1.5">
          <motion.span
            animate={isHot ? { scale: [1, 1.08, 1] } : {}}
            transition={{ repeat: Infinity, duration: 0.5 }}
            className={`font-black text-lg leading-none ${
              isFire ? "text-orange-300" : isHot ? "text-yellow-300" : "text-yellow-400"
            }`}
          >
            {comboCount}
          </motion.span>
          <span className="text-[10px] font-bold text-white/60 uppercase tracking-wider">Combo</span>
          <span className="text-xs font-black text-green-400 ml-1">×{mult.toFixed(2)}</span>
        </div>
        <div className="mt-1.5 h-1.5 w-24 bg-black/40 rounded-full overflow-hidden">
          <motion.div
            className={`h-full rounded-full ${
              isFire
                ? "bg-gradient-to-r from-orange-500 to-red-500"
                : "bg-gradient-to-r from-yellow-500 to-orange-400"
            }`}
            animate={{ width: `${pct}%` }}
            transition={{ type: "tween", duration: 0.15 }}
          />
        </div>
      </div>
    </motion.div>
  );
}
