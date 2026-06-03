import { useState, useCallback, useEffect } from "react";
import MonsterBattle from "../components/game/MonsterBattle";
import ChestPopup from "../components/game/ChestPopup";
import LuckyChest from "../components/game/LuckyChest";
import BossWarning from "../components/game/BossWarning";
import SpinWheel from "../components/game/SpinWheel";
import DailyLogin from "../components/game/DailyLogin";
import DailyGiftModal from "../components/game/DailyGiftModal";
import AdModal from "../components/game/AdModal";
import { useGame } from "../context/GameContext";
import { useAuth } from "../context/AuthContext";
import { isGiftAvailable } from "../data/dailyGift";
import { formatNumber } from "../utils/gameFormulas";
import { motion, AnimatePresence } from "framer-motion";
import type { AdType } from "../types";

type ActiveAd = { type: AdType; label: string } | null;

export default function GamePage() {
  const { state, toggleMute, dispatch } = useGame();
  const { playerStats } = useAuth();
  const [showSpin, setShowSpin] = useState(false);
  const [showDailyLogin, setShowDailyLogin] = useState(false);
  const [showDailyGift, setShowDailyGift] = useState(false);
  const [activeAd, setActiveAd] = useState<ActiveAd>(null);

  const giftAvailable = isGiftAvailable(playerStats?.lastGiftDate);

  // Auto-show Daily Gift once per day on first game page load
  useEffect(() => {
    if (giftAvailable && playerStats) {
      const key = `gift_shown_${new Date().toISOString().split("T")[0]}`;
      if (!sessionStorage.getItem(key)) {
        sessionStorage.setItem(key, "1");
        const t = setTimeout(() => setShowDailyGift(true), 1200);
        return () => clearTimeout(t);
      }
    }
    return undefined;
  }, [giftAvailable, playerStats?.uid]);

  const activeBoosters = state.boosters.filter((b) => b.expiresAt > Date.now());

  const handleAdComplete = useCallback(() => {
    if (!activeAd) return;
    dispatch({ type: "AD_REWARD", adType: activeAd.type });
    setActiveAd(null);
  }, [activeAd, dispatch]);

  const adButtons: { type: AdType; emoji: string; label: string; sublabel: string }[] = [
    { type: "double_loot", emoji: "💰", label: "Double Loot", sublabel: "+150 Koin" },
    { type: "double_damage", emoji: "⚔️", label: "2x DMG 60s", sublabel: "+80 Koin" },
    { type: "bonus_coins", emoji: "🎁", label: "Bonus Coins", sublabel: "+300 Koin" },
  ];

  return (
    <div className="flex flex-col flex-1 overflow-hidden">
      {/* Top bar */}
      <div className="flex items-center justify-between px-3 pt-2 pb-1.5 border-b border-purple-900/30 bg-[#0d0720]/80">
        <div className="flex items-center gap-2">
          <span className="text-xs text-purple-300 font-bold">
            Dunia {Math.ceil(state.currentLevel / 10)}
          </span>
          <span className="text-white/30">·</span>
          <span className="text-xs text-white/60">Level {state.currentLevel}</span>
        </div>
        <div className="flex items-center gap-3">
          <button
            onClick={() => setShowDailyGift(true)}
            className="relative text-xl leading-none"
            title="Hadiah Harian"
          >
            🎁
            {giftAvailable && (
              <span className="absolute -top-1 -right-1 w-2.5 h-2.5 bg-red-500 rounded-full border border-[#0d0720]" />
            )}
          </button>
          <button onClick={() => setShowDailyLogin(true)} className="text-xl leading-none" title="Login Bonus">📅</button>
          <button onClick={() => setShowSpin(true)} className="text-xl leading-none" title="Daily Spin">🎰</button>
          <button onClick={toggleMute} className="text-white/50 hover:text-white text-xl leading-none transition">
            {state.isMuted ? "🔇" : "🔊"}
          </button>
        </div>
      </div>

      {/* Monster battle area */}
      <MonsterBattle />

      {/* Active boosters */}
      {activeBoosters.length > 0 && (
        <div className="flex gap-2 px-3 py-1.5 overflow-x-auto bg-black/20">
          {activeBoosters.map((b) => {
            const remaining = Math.ceil((b.expiresAt - Date.now()) / 1000);
            return (
              <div key={b.type} className="flex items-center gap-1 bg-orange-500/20 border border-orange-500/40 rounded-full px-2 py-0.5 whitespace-nowrap shrink-0">
                <span className="text-[11px] text-orange-400 font-bold">⚡ {b.type.replace(/_/g, " ")} {remaining}s</span>
              </div>
            );
          })}
        </div>
      )}

      {/* Ad Buttons */}
      <div className="grid grid-cols-3 gap-2 px-3 py-2 bg-[#0d0720]/60 border-t border-purple-900/20">
        {adButtons.map((btn) => (
          <motion.button
            key={btn.type}
            whileTap={{ scale: 0.92 }}
            onClick={() => setActiveAd({ type: btn.type, label: btn.label })}
            className="flex flex-col items-center gap-0.5 py-2 rounded-xl bg-gradient-to-b from-purple-800/40 to-violet-900/40 border border-purple-700/30 hover:border-purple-500/50 transition"
          >
            <div className="flex items-center gap-1">
              <span className="text-base">{btn.emoji}</span>
              <span className="text-[9px] text-white/50">📺</span>
            </div>
            <span className="text-[11px] text-white font-bold leading-tight">{btn.label}</span>
            <span className="text-[10px] text-yellow-400 font-semibold">{btn.sublabel}</span>
          </motion.button>
        ))}
      </div>

      {/* Modals */}
      {activeAd && (
        <AdModal
          adType={activeAd.type}
          onComplete={handleAdComplete}
          onClose={() => setActiveAd(null)}
        />
      )}
      {showSpin && <SpinWheel onClose={() => setShowSpin(false)} />}
      {showDailyLogin && <DailyLogin onClose={() => setShowDailyLogin(false)} />}
      {showDailyGift && <DailyGiftModal onClose={() => setShowDailyGift(false)} />}
      <ChestPopup />
      <LuckyChest />
      <BossWarning />
    </div>
  );
}
