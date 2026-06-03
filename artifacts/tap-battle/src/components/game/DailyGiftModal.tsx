import { useState, useCallback } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { useGame } from "../../context/GameContext";
import { useAuth } from "../../context/AuthContext";
import {
  DAILY_GIFT_REWARDS,
  getGiftDay,
  isGiftAvailable,
  isGiftStreakBroken,
} from "../../data/dailyGift";
import AdModal from "./AdModal";
import type { AdType } from "../../types";

interface Props {
  onClose: () => void;
}

const DAY_COLORS = [
  "from-slate-600 to-slate-700",
  "from-blue-600 to-blue-700",
  "from-teal-600 to-teal-700",
  "from-violet-600 to-violet-700",
  "from-orange-500 to-orange-600",
  "from-pink-500 to-rose-600",
  "from-yellow-400 to-amber-500",
];

export default function DailyGiftModal({ onClose }: Props) {
  const { dispatch } = useGame();
  const { playerStats, updatePlayerStats } = useAuth();
  const [showAd, setShowAd] = useState(false);
  const [claimed, setClaimed] = useState(false);
  const [claimedCoins, setClaimedCoins] = useState(0);

  const giftStreak = playerStats?.giftStreak ?? 0;
  const lastGiftDate = playerStats?.lastGiftDate;
  const today = new Date().toISOString().split("T")[0];

  const streakBroken = isGiftStreakBroken(lastGiftDate);
  const effectiveStreak = streakBroken ? 0 : giftStreak;
  const currentDay = getGiftDay(effectiveStreak);
  const todayReward = DAILY_GIFT_REWARDS[currentDay - 1];
  const available = isGiftAvailable(lastGiftDate);

  const handleAdComplete = useCallback(async () => {
    setShowAd(false);
    if (!todayReward) return;

    const newStreak = streakBroken ? 1 : effectiveStreak + 1;
    dispatch({ type: "AD_REWARD", adType: "daily_gift" as AdType });
    // Give extra coins beyond base AdReward for the day's gift amount
    const baseAdCoins = 50; // daily_gift base in AD_REWARDS
    const extra = todayReward.coins - baseAdCoins;
    if (extra > 0) {
      dispatch({ type: "ADD_COINS", amount: extra });
    }

    await updatePlayerStats({
      lastGiftDate: today,
      giftStreak: newStreak,
      coins: (playerStats?.coins ?? 0) + todayReward.coins,
    });

    setClaimedCoins(todayReward.coins);
    setClaimed(true);
  }, [dispatch, effectiveStreak, streakBroken, todayReward, today, updatePlayerStats, playerStats?.coins]);

  return (
    <>
      {showAd && (
        <AdModal
          adType={"daily_gift" as AdType}
          onComplete={handleAdComplete}
          onClose={() => setShowAd(false)}
        />
      )}

      <AnimatePresence>
        <motion.div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
        >
          <motion.div
            className="mx-4 w-full max-w-sm rounded-2xl overflow-hidden border border-yellow-500/30"
            style={{ background: "linear-gradient(160deg, #1a0a2e 0%, #0d0720 100%)" }}
            initial={{ scale: 0.85, y: 40 }}
            animate={{ scale: 1, y: 0 }}
            transition={{ type: "spring", bounce: 0.35 }}
          >
            {/* Header */}
            <div className="relative px-5 pt-5 pb-4 text-center border-b border-white/8">
              <motion.div
                animate={{ rotate: [0, -10, 10, -5, 0], scale: [1, 1.1, 1] }}
                transition={{ repeat: Infinity, duration: 3, repeatDelay: 2 }}
                className="text-5xl mb-2"
              >
                🎁
              </motion.div>
              <div className="text-xl font-black text-white">Hadiah Harian</div>
              <div className="text-xs text-white/50 mt-1">
                {streakBroken
                  ? "⚠️ Streak terputus — mulai dari Hari 1 lagi"
                  : `Streak ${effectiveStreak} hari berturut-turut`}
              </div>
              <button
                onClick={onClose}
                className="absolute top-4 right-4 w-7 h-7 rounded-full bg-white/8 text-white/50 text-sm flex items-center justify-center hover:bg-white/15 transition"
              >
                ✕
              </button>
            </div>

            {/* 7-day grid */}
            <div className="grid grid-cols-7 gap-1.5 px-4 pt-4 pb-3">
              {DAILY_GIFT_REWARDS.map((gift) => {
                const isPast = gift.day < currentDay && !streakBroken;
                const isToday = gift.day === currentDay;
                const isFuture = gift.day > currentDay;
                const gradClass = DAY_COLORS[gift.day - 1];

                return (
                  <div key={gift.day} className="flex flex-col items-center gap-0.5">
                    <motion.div
                      animate={isToday && available ? { scale: [1, 1.06, 1] } : {}}
                      transition={{ repeat: Infinity, duration: 1.5 }}
                      className={`w-full aspect-square rounded-xl flex flex-col items-center justify-center border text-center relative overflow-hidden ${
                        isToday && available
                          ? `bg-gradient-to-b ${gradClass} border-yellow-400 shadow-lg shadow-yellow-900/30`
                          : isPast
                          ? "bg-green-900/30 border-green-700/40"
                          : isFuture
                          ? "bg-white/4 border-white/10 opacity-50"
                          : "bg-white/8 border-white/15"
                      }`}
                    >
                      {isPast && (
                        <div className="absolute inset-0 flex items-center justify-center bg-green-900/50">
                          <span className="text-green-400 text-lg">✓</span>
                        </div>
                      )}
                      <span className="text-base leading-none">{gift.emoji}</span>
                    </motion.div>
                    <div className="text-[9px] text-white/50 font-bold">D{gift.day}</div>
                    <div className="text-[9px] text-yellow-400 font-black leading-none">
                      {gift.coins >= 1000 ? `${gift.coins / 1000}K` : gift.coins}
                    </div>
                  </div>
                );
              })}
            </div>

            {/* Today's reward highlight */}
            {todayReward && (
              <div className="mx-4 mb-4 p-3.5 rounded-xl bg-yellow-500/10 border border-yellow-500/30 text-center">
                <div className="text-xs text-white/50 mb-1">Hadiah Hari {currentDay}:</div>
                <div className="text-3xl mb-1">{todayReward.emoji}</div>
                <div className="text-lg font-black text-yellow-400">
                  +{todayReward.coins.toLocaleString("id-ID")} Koin
                </div>
                {todayReward.highlight && (
                  <div className="text-xs text-yellow-300/80 font-semibold mt-1">🏆 Jackpot 7 hari!</div>
                )}
              </div>
            )}

            {/* Claimed success state */}
            {claimed && (
              <motion.div
                initial={{ opacity: 0, scale: 0.8 }}
                animate={{ opacity: 1, scale: 1 }}
                className="mx-4 mb-4 p-3 rounded-xl bg-green-900/30 border border-green-500/40 text-center"
              >
                <div className="text-green-400 font-black text-sm">
                  ✅ +{claimedCoins.toLocaleString("id-ID")} Koin diterima!
                </div>
                <div className="text-white/50 text-xs mt-0.5">Kembali besok untuk hari berikutnya</div>
              </motion.div>
            )}

            {/* Action button */}
            <div className="px-4 pb-5">
              {claimed || !available ? (
                <button
                  onClick={onClose}
                  className="w-full py-3.5 rounded-xl font-black text-sm bg-white/8 text-white/50 border border-white/10"
                >
                  {claimed ? "Kembali Besok 👋" : "Sudah Diklaim Hari Ini"}
                </button>
              ) : (
                <motion.button
                  whileTap={{ scale: 0.96 }}
                  onClick={() => setShowAd(true)}
                  className="w-full py-3.5 rounded-xl font-black text-black text-sm bg-gradient-to-r from-yellow-400 to-orange-500 shadow-lg shadow-yellow-900/30 flex items-center justify-center gap-2"
                >
                  <span>📺</span>
                  <span>Tonton Iklan → Klaim {todayReward?.coins.toLocaleString("id-ID")} Koin</span>
                </motion.button>
              )}

              {!claimed && available && (
                <div className="text-center text-[10px] text-white/25 mt-2">
                  Tonton iklan singkat untuk klaim hadiah harian
                </div>
              )}
            </div>
          </motion.div>
        </motion.div>
      </AnimatePresence>
    </>
  );
}
