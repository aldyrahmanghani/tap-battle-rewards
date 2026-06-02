import { useState } from "react";
import MonsterBattle from "../components/game/MonsterBattle";
import ChestPopup from "../components/game/ChestPopup";
import LuckyChest from "../components/game/LuckyChest";
import BossWarning from "../components/game/BossWarning";
import SpinWheel from "../components/game/SpinWheel";
import DailyLogin from "../components/game/DailyLogin";
import { useGame } from "../context/GameContext";
import { useAuth } from "../context/AuthContext";
import { getUpgradeCost } from "../data/upgrades";
import { formatNumber } from "../utils/gameFormulas";
import { motion } from "framer-motion";

export default function GamePage() {
  const { state, toggleMute } = useGame();
  const { playerStats } = useAuth();
  const [showSpin, setShowSpin] = useState(false);
  const [showDailyLogin, setShowDailyLogin] = useState(false);

  const activeBoosters = state.boosters.filter((b) => b.expiresAt > Date.now());

  return (
    <div className="flex flex-col flex-1 overflow-hidden">
      <div className="flex items-center justify-between px-3 pt-2 pb-1 border-b border-purple-900/30 bg-[#0d0720]/80">
        <div className="flex items-center gap-2">
          <span className="text-xs text-purple-300 font-bold">World {Math.ceil(state.currentLevel / 10)}</span>
          <span className="text-white/30">·</span>
          <span className="text-xs text-white/60">Lvl {state.currentLevel}</span>
        </div>
        <div className="flex items-center gap-2">
          <button
            onClick={() => setShowDailyLogin(true)}
            className="text-yellow-400 text-lg leading-none"
            title="Daily Login"
          >🎁</button>
          <button
            onClick={() => setShowSpin(true)}
            className="text-yellow-400 text-lg leading-none"
            title="Daily Spin"
          >🎰</button>
          <button
            onClick={toggleMute}
            className="text-white/50 hover:text-white text-lg leading-none transition"
          >
            {state.isMuted ? "🔇" : "🔊"}
          </button>
        </div>
      </div>

      <MonsterBattle />

      {activeBoosters.length > 0 && (
        <div className="flex gap-2 px-3 pb-2 overflow-x-auto">
          {activeBoosters.map((b) => {
            const remaining = Math.ceil((b.expiresAt - Date.now()) / 1000);
            return (
              <div key={b.type} className="flex items-center gap-1 bg-orange-500/20 border border-orange-500/40 rounded-full px-2 py-1 whitespace-nowrap">
                <span className="text-xs text-orange-400 font-bold">⚡ {b.type.replace(/_/g, " ")} — {remaining}s</span>
              </div>
            );
          })}
        </div>
      )}

      {showSpin && <SpinWheel onClose={() => setShowSpin(false)} />}
      {showDailyLogin && <DailyLogin onClose={() => setShowDailyLogin(false)} />}
      <ChestPopup />
      <LuckyChest />
      <BossWarning />
    </div>
  );
}
