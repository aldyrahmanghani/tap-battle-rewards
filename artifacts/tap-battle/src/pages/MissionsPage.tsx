import { motion } from "framer-motion";
import { useGame } from "../context/GameContext";
import { formatNumber } from "../utils/gameFormulas";

export default function MissionsPage() {
  const { state, claimMission } = useGame();
  const { dailyMissions } = state;

  const today = new Date().toISOString().split("T")[0];

  return (
    <div className="flex flex-col flex-1 overflow-y-auto bg-[#0a0618]">
      <div className="px-4 pt-4 pb-3 border-b border-purple-900/30">
        <h1 className="text-xl font-black text-white">📋 Daily Missions</h1>
        <div className="text-xs text-white/40 mt-1">Resets daily at midnight • {today}</div>
      </div>

      <div className="px-4 pt-4 pb-6 space-y-3">
        {dailyMissions.map((mission) => {
          const progress = Math.min(mission.progress / mission.target, 1);
          const canClaim = mission.completed && !mission.claimed;

          return (
            <motion.div
              key={mission.id}
              className={`rounded-2xl border p-4 ${
                mission.claimed
                  ? "border-white/8 bg-white/3 opacity-60"
                  : canClaim
                  ? "border-yellow-500/50 bg-yellow-900/10"
                  : "border-purple-900/40 bg-white/3"
              }`}
              style={{ background: mission.claimed ? "rgba(255,255,255,0.02)" : "rgba(30,10,60,0.5)" }}
            >
              <div className="flex items-start justify-between mb-3">
                <div>
                  <div className={`font-bold text-sm ${mission.claimed ? "text-white/40 line-through" : "text-white"}`}>
                    {mission.description}
                  </div>
                  <div className="text-xs text-white/40 mt-0.5">
                    {mission.progress} / {mission.target}
                    {mission.completed && !mission.claimed && (
                      <span className="ml-2 text-yellow-400 font-semibold">✓ Complete!</span>
                    )}
                    {mission.claimed && (
                      <span className="ml-2 text-green-400 font-semibold">✓ Claimed</span>
                    )}
                  </div>
                </div>

                {canClaim ? (
                  <motion.button
                    whileTap={{ scale: 0.9 }}
                    onClick={() => claimMission(mission.id)}
                    className="px-3 py-1.5 rounded-xl bg-gradient-to-r from-yellow-500 to-orange-500 text-black font-black text-xs shrink-0 ml-2"
                  >
                    CLAIM
                  </motion.button>
                ) : mission.claimed ? (
                  <div className="text-green-400 text-lg shrink-0 ml-2">✅</div>
                ) : null}
              </div>

              <div className="h-1.5 bg-black/30 rounded-full overflow-hidden mb-2">
                <motion.div
                  className="h-full rounded-full bg-gradient-to-r from-purple-600 to-violet-400"
                  animate={{ width: `${progress * 100}%` }}
                  transition={{ type: "tween", duration: 0.4 }}
                />
              </div>

              <div className="flex items-center gap-3 text-xs text-white/50">
                {mission.rewardScore > 0 && (
                  <span>🏆 {formatNumber(mission.rewardScore)}</span>
                )}
                {mission.rewardCoins > 0 && (
                  <span>💰 {mission.rewardCoins}</span>
                )}
                {mission.rewardChestRarity && (
                  <span className="capitalize">📦 {mission.rewardChestRarity} chest</span>
                )}
              </div>
            </motion.div>
          );
        })}
      </div>
    </div>
  );
}
