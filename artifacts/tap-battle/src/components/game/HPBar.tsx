import { motion } from "framer-motion";
import { useGame } from "../../context/GameContext";
import { formatNumber } from "../../utils/gameFormulas";

export default function HPBar() {
  const { state } = useGame();
  const monster = state.currentMonster;
  if (!monster) return null;

  const pct = Math.max(0, monster.currentHp / monster.maxHp);
  const isBoss = monster.monster.isBoss;

  const barColor =
    pct > 0.6
      ? isBoss
        ? "from-red-600 to-red-400"
        : "from-green-600 to-emerald-400"
      : pct > 0.3
      ? "from-yellow-600 to-yellow-400"
      : "from-red-700 to-red-500";

  return (
    <div className="w-full px-4 py-2">
      <div className="flex justify-between items-center mb-1">
        <span className="text-sm font-bold text-white/90 truncate max-w-[60%]">
          {monster.monster.emoji} {monster.monster.name}
          {isBoss && (
            <span className="ml-2 text-xs bg-red-600 text-white px-1.5 py-0.5 rounded-full font-bold">
              BOSS
            </span>
          )}
        </span>
        <span className="text-xs text-white/70 font-mono">
          {formatNumber(Math.max(0, monster.currentHp))} / {formatNumber(monster.maxHp)}
        </span>
      </div>
      <div className="h-4 bg-black/40 rounded-full overflow-hidden border border-white/10 relative">
        <motion.div
          className={`h-full bg-gradient-to-r ${barColor} rounded-full`}
          animate={{ width: `${pct * 100}%` }}
          transition={{ type: "tween", duration: 0.15 }}
        />
        {isBoss && (
          <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/10 to-transparent animate-shimmer" />
        )}
      </div>
      <div className="flex justify-between mt-1">
        <span className="text-xs text-purple-300 font-semibold">
          {monster.monster.worldName} — Level {monster.level}
        </span>
        <span className="text-xs text-white/50 uppercase text-[10px] tracking-wide">
          {monster.monster.tier}
        </span>
      </div>
    </div>
  );
}
