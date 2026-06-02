import { motion } from "framer-motion";
import { useGame } from "../../context/GameContext";
import { formatNumber } from "../../utils/gameFormulas";

export default function CurrencyBar() {
  const { state } = useGame();
  const { score, coins, level } = state.player;
  const activeBoosters = state.boosters.filter((b) => b.expiresAt > Date.now());

  return (
    <div className="flex items-center justify-between px-3 py-2 bg-[#0d0720]/90 border-b border-purple-900/30">
      <div className="flex items-center gap-1.5">
        <span className="text-[10px] text-purple-400 font-bold uppercase tracking-wider">Lv.{level}</span>
      </div>

      <div className="flex items-center gap-3">
        <motion.div
          key={score}
          className="flex items-center gap-1"
          animate={{ scale: [1, 1.1, 1] }}
          transition={{ duration: 0.2 }}
        >
          <span className="text-blue-400 text-sm">🏆</span>
          <span className="text-white font-bold text-sm font-mono">{formatNumber(score)}</span>
        </motion.div>

        <motion.div
          key={coins}
          className="flex items-center gap-1"
          animate={{ scale: [1, 1.1, 1] }}
          transition={{ duration: 0.2 }}
        >
          <span className="text-yellow-400 text-sm">💰</span>
          <span className="text-yellow-400 font-bold text-sm font-mono">{coins}</span>
        </motion.div>
      </div>

      {activeBoosters.length > 0 && (
        <div className="flex items-center gap-1">
          {activeBoosters.map((b) => {
            const remaining = Math.ceil((b.expiresAt - Date.now()) / 1000);
            return (
              <div key={b.type} className="flex items-center gap-0.5 bg-orange-500/20 border border-orange-500/40 rounded-full px-1.5 py-0.5">
                <span className="text-[9px] text-orange-400 font-bold">⚡ {remaining}s</span>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
