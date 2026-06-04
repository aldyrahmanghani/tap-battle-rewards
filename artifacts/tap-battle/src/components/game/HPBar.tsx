import { motion } from "framer-motion";
import { useGame } from "../../context/GameContext";
import { formatNumber, getBossTimerSeconds } from "../../utils/gameFormulas";

export default function HPBar() {
  const { state } = useGame();
  const monster = state.currentMonster;
  if (!monster) return null;

  const pct = Math.max(0, Math.min(1, monster.currentHp / monster.maxHp));
  const isBoss = monster.monster.isBoss;
  const isLow = pct < 0.25;
  const isCritical = pct < 0.1;

  const barGradient = isCritical
    ? "from-red-600 via-red-500 to-rose-400"
    : isLow
    ? "from-orange-600 via-red-500 to-orange-400"
    : pct < 0.5
    ? "from-yellow-600 via-yellow-500 to-amber-400"
    : isBoss
    ? "from-red-700 via-red-500 to-rose-400"
    : "from-emerald-600 via-green-500 to-teal-400";

  const glowColor = isCritical
    ? "rgba(239,68,68,0.8)"
    : isLow
    ? "rgba(249,115,22,0.6)"
    : pct < 0.5
    ? "rgba(234,179,8,0.5)"
    : isBoss
    ? "rgba(220,38,38,0.6)"
    : "rgba(34,197,94,0.4)";

  return (
    <div className={`w-full px-3 py-2.5 ${isBoss ? "bg-red-950/30" : "bg-[#0d0720]/50"}`}>
      {/* Name row */}
      <div className="flex justify-between items-center mb-1.5">
        <div className="flex items-center gap-1.5 min-w-0">
          {isBoss && (
            <motion.span
              animate={{ scale: [1, 1.15, 1] }}
              transition={{ repeat: Infinity, duration: 1 }}
              className="text-[10px] font-black bg-red-600 text-white px-1.5 py-0.5 rounded-full shrink-0"
            >
              BOSS
            </motion.span>
          )}
          <span className="text-sm font-bold text-white/90 truncate">
            {monster.monster.emoji} {monster.monster.name}
          </span>
        </div>
        <span className="text-[11px] text-white/50 font-mono shrink-0 ml-2">
          {formatNumber(Math.max(0, monster.currentHp))} / {formatNumber(monster.maxHp)}
        </span>
      </div>

      {/* HP bar */}
      <div
        className="h-4 bg-black/50 rounded-full overflow-hidden border border-white/8 relative"
        style={{ boxShadow: isLow ? `inset 0 0 10px ${glowColor}` : undefined }}
      >
        <motion.div
          className={`h-full bg-gradient-to-r ${barGradient} rounded-full relative overflow-hidden`}
          animate={{ width: `${pct * 100}%` }}
          transition={{ type: "tween", duration: 0.18 }}
          style={{ boxShadow: `0 0 12px ${glowColor}` }}
        >
          {/* Shimmer sweep */}
          <motion.div
            className="absolute inset-0 bg-gradient-to-r from-transparent via-white/25 to-transparent skew-x-12"
            animate={{ x: ["-100%", "200%"] }}
            transition={{ repeat: Infinity, duration: 2.5, ease: "linear" }}
          />
        </motion.div>

        {/* Segment tick marks */}
        {[25, 50, 75].map((tick) => (
          <div
            key={tick}
            className="absolute top-0 bottom-0 w-px bg-black/30"
            style={{ left: `${tick}%` }}
          />
        ))}

        {/* Critical pulse overlay */}
        {isCritical && (
          <motion.div
            className="absolute inset-0 bg-red-500/20 rounded-full"
            animate={{ opacity: [0, 0.5, 0] }}
            transition={{ repeat: Infinity, duration: 0.6 }}
          />
        )}
      </div>

      {/* Boss timer */}
      {isBoss && state.bossBattle.active && !monster.isDefeated && (
        <div className="mt-2">
          <div className="flex justify-between items-center mb-1">
            <span className="text-[10px] font-bold text-red-400 uppercase tracking-wider">
              ⏱ Boss Timer
            </span>
            <span
              className={`text-xs font-black font-mono ${
                state.bossBattle.timeLeft <= 10 ? "text-red-400 animate-pulse" : "text-orange-300"
              }`}
            >
              {state.bossBattle.timeLeft}s
            </span>
          </div>
          <div className="h-2 bg-black/50 rounded-full overflow-hidden border border-red-500/30">
            <motion.div
              className="h-full bg-gradient-to-r from-red-600 via-orange-500 to-yellow-500"
              animate={{ width: `${(state.bossBattle.timeLeft / getBossTimerSeconds()) * 100}%` }}
              transition={{ type: "tween", duration: 0.3 }}
            />
          </div>
          {state.bossBattle.timeLeft <= 10 && (
            <motion.p
              animate={{ opacity: [0.5, 1, 0.5] }}
              transition={{ repeat: Infinity, duration: 0.6 }}
              className="text-[9px] text-red-400 mt-0.5 font-bold"
            >
              Kalahkan sebelum waktu habis untuk bonus loot!
            </motion.p>
          )}
        </div>
      )}

      {/* Sub-row */}
      <div className="flex justify-between mt-1">
        <span className="text-[10px] text-purple-300/80 font-semibold">
          {monster.monster.worldName} · Lv.{monster.level}
        </span>
        <div className="flex items-center gap-1.5">
          {isLow && !monster.isDefeated && (
            <motion.span
              animate={{ opacity: [0.5, 1, 0.5] }}
              transition={{ repeat: Infinity, duration: 0.7 }}
              className="text-[10px] text-red-400 font-bold uppercase tracking-wider"
            >
              LOW HP!
            </motion.span>
          )}
          <span className="text-[10px] text-white/30 uppercase tracking-wide capitalize">
            {monster.monster.tier}
          </span>
        </div>
      </div>
    </div>
  );
}
