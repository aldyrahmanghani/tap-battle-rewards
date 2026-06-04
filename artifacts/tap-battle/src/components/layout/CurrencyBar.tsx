import { motion, AnimatePresence } from "framer-motion";
import { useGame } from "../../context/GameContext";
import { useNotifications } from "../../context/NotificationContext";
import { formatNumber } from "../../utils/gameFormulas";

export default function CurrencyBar() {
  const { state } = useGame();
  const { unreadCount, openPanel } = useNotifications();
  const { score, coins, level } = state.player;
  const { round } = state;
  const activeBoosters = state.boosters.filter((b) => b.expiresAt > Date.now());
  const displayScore = round.phase === "playing" ? round.score : score;

  return (
    <div className="flex items-center justify-between px-3 py-2 bg-[#0d0720]/90 border-b border-purple-900/30">
      {/* Level badge */}
      <div className="flex items-center gap-1.5">
        <span className="text-[10px] text-purple-400 font-bold uppercase tracking-wider">Lv.{level}</span>
        {activeBoosters.length > 0 && (
          <div className="flex items-center gap-0.5">
            {activeBoosters.slice(0, 2).map((b) => {
              const remaining = Math.ceil((b.expiresAt - Date.now()) / 1000);
              return (
                <div key={b.type} className="flex items-center gap-0.5 bg-orange-500/20 border border-orange-500/40 rounded-full px-1.5 py-0.5">
                  <span className="text-[9px] text-orange-400 font-bold">⚡{remaining}s</span>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Currencies */}
      <div className="flex items-center gap-3">
        <motion.div
          key={displayScore}
          className="flex items-center gap-1"
          animate={{ scale: [1, 1.1, 1] }}
          transition={{ duration: 0.2 }}
        >
          <span className="text-blue-400 text-sm">🏆</span>
          <span className="text-white font-bold text-sm font-mono">{formatNumber(displayScore)}</span>
          {round.phase === "playing" && (
            <span className="text-[9px] text-white/40">ronde</span>
          )}
        </motion.div>

        <motion.div
          key={coins}
          className="flex items-center gap-1"
          animate={{ scale: [1, 1.1, 1] }}
          transition={{ duration: 0.2 }}
        >
          <span className="text-yellow-400 text-sm">💰</span>
          <span className="text-yellow-400 font-bold text-sm font-mono">{coins.toLocaleString()}</span>
        </motion.div>
      </div>

      {/* Notification bell */}
      <button
        onClick={openPanel}
        className="relative w-8 h-8 flex items-center justify-center rounded-full hover:bg-white/8 transition-colors"
        aria-label="Notifikasi"
      >
        <motion.span
          className="text-lg leading-none"
          animate={unreadCount > 0 ? { rotate: [-8, 8, -8, 8, 0] } : {}}
          transition={{ duration: 0.5, repeat: Infinity, repeatDelay: 5 }}
        >
          🔔
        </motion.span>

        <AnimatePresence>
          {unreadCount > 0 && (
            <motion.span
              initial={{ scale: 0 }}
              animate={{ scale: 1 }}
              exit={{ scale: 0 }}
              className="absolute -top-0.5 -right-0.5 min-w-[16px] h-4 rounded-full bg-red-500 border-2 border-[#0d0720] flex items-center justify-center px-0.5"
            >
              <span className="text-white font-black text-[9px] leading-none">
                {unreadCount > 9 ? "9+" : unreadCount}
              </span>
            </motion.span>
          )}
        </AnimatePresence>
      </button>
    </div>
  );
}
