import { motion, AnimatePresence } from "framer-motion";
import { useGame } from "../context/GameContext";
import { formatNumber } from "../utils/gameFormulas";
import type { MissionType } from "../types";

const MISSION_ICONS: Record<MissionType, string> = {
  kill_monsters: "⚔️",
  kill_bosses: "👹",
  open_chests: "📦",
  reach_level: "⚡",
  tap_count: "👆",
  watch_ads: "📺",
};

const MISSION_COLORS: Record<MissionType, { bar: string; border: string; badge: string }> = {
  kill_monsters: { bar: "from-red-600 to-rose-500",     border: "border-red-800/40",    badge: "bg-red-900/40 text-red-400" },
  kill_bosses:   { bar: "from-orange-600 to-amber-500", border: "border-orange-800/40", badge: "bg-orange-900/40 text-orange-400" },
  open_chests:   { bar: "from-purple-600 to-violet-500",border: "border-purple-800/40", badge: "bg-purple-900/40 text-purple-400" },
  reach_level:   { bar: "from-cyan-600 to-blue-500",    border: "border-cyan-800/40",   badge: "bg-cyan-900/40 text-cyan-400" },
  tap_count:     { bar: "from-green-600 to-emerald-500",border: "border-green-800/40",  badge: "bg-green-900/40 text-green-400" },
  watch_ads:     { bar: "from-yellow-500 to-amber-400", border: "border-yellow-800/40", badge: "bg-yellow-900/40 text-yellow-400" },
};

export default function MissionsPage() {
  const { state, claimMission } = useGame();
  const { dailyMissions } = state;

  const completed = dailyMissions.filter((m) => m.completed && m.claimed).length;
  const claimable = dailyMissions.filter((m) => m.completed && !m.claimed).length;
  const total = dailyMissions.length;
  const totalPct = (completed / total) * 100;
  const today = new Date().toLocaleDateString("id-ID", { day: "numeric", month: "long" });

  return (
    <div className="flex flex-col flex-1 overflow-hidden bg-[#0a0618]">
      {/* Header */}
      <div className="relative px-4 pt-4 pb-4 border-b border-purple-900/30 overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-b from-emerald-900/10 to-transparent pointer-events-none" />

        <div className="flex items-start justify-between relative z-10 mb-3">
          <div>
            <h1 className="text-xl font-black text-white">📋 Misi Harian</h1>
            <div className="text-xs text-white/40 mt-0.5">Reset tengah malam · {today}</div>
          </div>
          <div className="text-right">
            <div className="text-lg font-black text-emerald-400">{completed}<span className="text-white/40 font-normal text-sm">/{total}</span></div>
            <div className="text-[10px] text-white/40">Selesai</div>
          </div>
        </div>

        {/* Overall progress */}
        <div className="h-2 bg-black/40 rounded-full overflow-hidden relative z-10">
          <motion.div
            className="h-full bg-gradient-to-r from-emerald-600 to-teal-400 rounded-full relative"
            animate={{ width: `${totalPct}%` }}
            transition={{ type: "tween", duration: 0.6 }}
          >
            <motion.div
              className="absolute inset-0 bg-white/20 rounded-full"
              animate={{ x: ["-100%", "200%"] }}
              transition={{ repeat: Infinity, duration: 2, ease: "linear" }}
            />
          </motion.div>
        </div>

        {claimable > 0 && (
          <motion.div
            initial={{ opacity: 0, y: -8 }}
            animate={{ opacity: 1, y: 0 }}
            className="mt-2 text-xs text-yellow-400 font-bold flex items-center gap-1 relative z-10"
          >
            <motion.span animate={{ scale: [1, 1.2, 1] }} transition={{ repeat: Infinity, duration: 1 }}>⭐</motion.span>
            {claimable} misi siap diklaim!
          </motion.div>
        )}
      </div>

      <div className="flex-1 overflow-y-auto px-4 pt-3 pb-6 space-y-2.5">
        {dailyMissions.map((mission, i) => {
          const progress = Math.min(mission.progress / mission.target, 1);
          const canClaim = mission.completed && !mission.claimed;
          const style = MISSION_COLORS[mission.type] ?? MISSION_COLORS.kill_monsters;

          return (
            <motion.div
              key={mission.id}
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.04 }}
              className={`rounded-2xl border p-4 relative overflow-hidden ${
                mission.claimed
                  ? "border-white/6 opacity-50"
                  : canClaim
                  ? `${style.border} shadow-md`
                  : `${style.border} opacity-90`
              }`}
              style={{
                background: canClaim
                  ? "linear-gradient(135deg, rgba(40,20,10,0.9) 0%, rgba(10,6,24,0.95) 100%)"
                  : "linear-gradient(135deg, rgba(20,10,40,0.8) 0%, rgba(10,6,24,0.95) 100%)",
              }}
            >
              {/* Claimable glow ring */}
              {canClaim && (
                <motion.div
                  className="absolute inset-0 rounded-2xl border border-yellow-500/30"
                  animate={{ opacity: [0.3, 0.8, 0.3] }}
                  transition={{ repeat: Infinity, duration: 1.5 }}
                />
              )}

              <div className="flex items-start gap-3 mb-3">
                {/* Icon badge */}
                <div className={`w-10 h-10 rounded-xl flex items-center justify-center text-xl shrink-0 ${style.badge}`}>
                  {MISSION_ICONS[mission.type]}
                </div>

                <div className="flex-1 min-w-0">
                  <div className={`font-bold text-sm leading-snug ${mission.claimed ? "text-white/40 line-through" : "text-white"}`}>
                    {mission.description}
                  </div>
                  <div className="text-white/40 text-xs mt-0.5 flex items-center gap-1.5">
                    <span>{mission.progress} / {mission.target}</span>
                    {canClaim && <span className="text-yellow-400 font-bold">· Siap diklaim!</span>}
                    {mission.claimed && <span className="text-emerald-400 font-bold">· Selesai ✓</span>}
                  </div>
                </div>

                {/* Action button */}
                {canClaim ? (
                  <motion.button
                    whileTap={{ scale: 0.88 }}
                    onClick={() => claimMission(mission.id)}
                    className="px-3 py-2 rounded-xl bg-gradient-to-r from-yellow-500 to-orange-500 text-black font-black text-xs shrink-0 shadow-lg shadow-yellow-900/30"
                  >
                    KLAIM
                  </motion.button>
                ) : mission.claimed ? (
                  <div className="text-emerald-400 text-xl shrink-0">✅</div>
                ) : null}
              </div>

              {/* Progress bar */}
              <div className="h-1.5 bg-black/40 rounded-full overflow-hidden mb-2">
                <motion.div
                  className={`h-full bg-gradient-to-r ${style.bar} rounded-full`}
                  animate={{ width: `${progress * 100}%` }}
                  transition={{ type: "tween", duration: 0.5 }}
                />
              </div>

              {/* Rewards */}
              <div className="flex items-center gap-2 text-[11px] text-white/40">
                <span className="text-white/25">Reward:</span>
                {mission.rewardScore > 0 && <span className="text-blue-400">🏆 {formatNumber(mission.rewardScore)}</span>}
                {mission.rewardCoins > 0 && <span className="text-yellow-400">💰 {mission.rewardCoins}</span>}
                {mission.rewardChestRarity && (
                  <span className="capitalize text-purple-400">📦 {mission.rewardChestRarity}</span>
                )}
              </div>
            </motion.div>
          );
        })}
      </div>
    </div>
  );
}
