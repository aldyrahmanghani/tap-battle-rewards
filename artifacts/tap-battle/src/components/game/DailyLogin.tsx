import { motion, AnimatePresence } from "framer-motion";
import { useGame } from "../../context/GameContext";
import { useAuth } from "../../context/AuthContext";
import { DAILY_LOGIN_REWARDS } from "../../data/dailyLogin";
import { generateChestReward } from "../../data/chests";
import type { ChestRarity } from "../../types";

interface Props {
  onClose: () => void;
}

export default function DailyLogin({ onClose }: Props) {
  const { addCoins, addScore, addBoosterToState, state } = useGame();
  const { playerStats, updatePlayerStats } = useAuth();

  const streak = playerStats?.loginStreak ?? 1;
  const claimedDay = playerStats?.loginStreakDay ?? 0;
  const todayDay = ((streak - 1) % 7) + 1;
  const alreadyClaimed = claimedDay === todayDay;

  async function claimReward() {
    if (alreadyClaimed) return onClose();
    const reward = DAILY_LOGIN_REWARDS[todayDay - 1];
    if (!reward) return onClose();
    addCoins(reward.coins);
    if (reward.chestRarity) {
      const { scoreReward, coinReward } = generateChestReward(reward.chestRarity as ChestRarity, state.currentLevel);
      addScore(scoreReward);
      addCoins(coinReward);
    }
    if (reward.booster) {
      addBoosterToState({ type: reward.booster, multiplier: 2, expiresAt: Date.now() + 5 * 60 * 1000 });
    }
    await updatePlayerStats({ loginStreakDay: todayDay });
    onClose();
  }

  return (
    <AnimatePresence>
      <motion.div
        className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
      >
        <motion.div
          className="mx-4 w-full max-w-sm rounded-2xl border border-yellow-500/40 p-6"
          style={{ background: "linear-gradient(135deg, #1a0a2e 0%, #0d0720 100%)" }}
          initial={{ scale: 0.8, y: 40 }}
          animate={{ scale: 1, y: 0 }}
          transition={{ type: "spring", bounce: 0.3 }}
        >
          <div className="text-center mb-4">
            <div className="text-xl font-black text-yellow-400">🎁 Daily Login Reward</div>
            <div className="text-xs text-white/50 mt-1">Day {todayDay} of 7 • Streak: {streak} days</div>
          </div>

          <div className="grid grid-cols-7 gap-1 mb-5">
            {DAILY_LOGIN_REWARDS.map((r) => {
              const isToday = r.day === todayDay;
              const isPast = r.day < todayDay;
              return (
                <div
                  key={r.day}
                  className={`rounded-lg p-1 text-center border ${
                    isToday
                      ? "border-yellow-400 bg-yellow-500/20"
                      : isPast
                      ? "border-white/10 bg-white/5 opacity-60"
                      : "border-white/10 bg-white/5 opacity-40"
                  }`}
                >
                  <div className="text-xs font-bold text-white/70">D{r.day}</div>
                  <div className="text-lg">{r.chestRarity ? "📦" : r.booster ? "⚡" : "💰"}</div>
                  <div className="text-[10px] text-yellow-400 font-bold">{r.coins}</div>
                </div>
              );
            })}
          </div>

          {(() => {
            const reward = DAILY_LOGIN_REWARDS[todayDay - 1];
            if (!reward) return null;
            return (
              <div className="text-center mb-4 p-3 rounded-xl bg-yellow-500/10 border border-yellow-500/30">
                <div className="text-sm text-white/70 mb-1">Today's Reward:</div>
                <div className="text-base font-bold text-yellow-400">{reward.description}</div>
                <div className="text-sm text-white/80">+{reward.coins} Coins</div>
                {reward.chestRarity && <div className="text-sm text-purple-400">+ {reward.chestRarity} Chest</div>}
                {reward.booster && <div className="text-sm text-orange-400">+ {reward.booster.replace(/_/g, " ")}</div>}
              </div>
            );
          })()}

          <motion.button
            whileTap={{ scale: 0.95 }}
            onClick={claimReward}
            className={`w-full py-3 rounded-xl font-black text-sm ${
              alreadyClaimed
                ? "bg-white/10 text-white/40"
                : "bg-gradient-to-r from-yellow-500 to-orange-500 text-black"
            }`}
          >
            {alreadyClaimed ? "Already Claimed" : "CLAIM REWARD"}
          </motion.button>
        </motion.div>
      </motion.div>
    </AnimatePresence>
  );
}
