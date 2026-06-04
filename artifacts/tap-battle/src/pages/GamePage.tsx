import { useCallback } from "react";
import MonsterBattle from "../components/game/MonsterBattle";
import BossWarning from "../components/game/BossWarning";
import RoundResults from "../components/game/RoundResults";
import SkillBar from "../components/game/SkillBar";
import { useGame } from "../context/GameContext";
import { formatNumber, getRoundDurationSeconds } from "../utils/gameFormulas";
import { motion } from "framer-motion";

export default function GamePage() {
  const { state, startRound, toggleMute } = useGame();
  const { round, upgrades } = state;
  const duration = getRoundDurationSeconds(upgrades.roundDuration);
  const isPlaying = round.phase === "playing";
  const isIdle = round.phase === "idle";

  const timerPct =
    isPlaying && duration > 0 ? (round.timeLeft / duration) * 100 : 0;

  return (
    <div className="flex flex-col flex-1 overflow-hidden">
      <div className="flex items-center justify-between px-3 pt-2 pb-1.5 border-b border-purple-900/30 bg-[#0d0720]/80">
        <div className="flex flex-col gap-0.5 min-w-0">
          {isPlaying ? (
            <>
              <span className="text-xs text-orange-400 font-bold">
                ⏱️ {round.timeLeft}s
              </span>
              <span className="text-[11px] text-white/70">
                Skor ronde: <span className="text-blue-300 font-bold">{formatNumber(round.score)}</span>
              </span>
            </>
          ) : (
            <span className="text-xs text-purple-300 font-bold">
              Ronde {duration}s · Tap & hancurkan
            </span>
          )}
        </div>
        <button
          onClick={toggleMute}
          className="text-white/50 hover:text-white text-xl leading-none transition shrink-0"
          title="Suara"
        >
          {state.isMuted ? "🔇" : "🔊"}
        </button>
      </div>

      {isPlaying && (
        <div className="h-1 bg-black/40 mx-3 -mt-0.5 rounded-full overflow-hidden">
          <motion.div
            className="h-full bg-gradient-to-r from-orange-500 to-yellow-400"
            animate={{ width: `${timerPct}%` }}
            transition={{ type: "tween", duration: 0.3 }}
          />
        </div>
      )}

      <MonsterBattle />

      {isPlaying && <SkillBar />}

      {state.activeEffects.rageUntil > Date.now() && isPlaying && (
        <div className="px-3 py-1 bg-red-900/30 border-t border-red-500/20 flex items-center justify-center gap-2">
          <motion.span
            animate={{ scale: [1, 1.15, 1] }}
            transition={{ repeat: Infinity, duration: 0.5 }}
            className="text-sm"
          >
            💢
          </motion.span>
          <span className="text-red-300 text-xs font-bold">RAGE MODE — Damage ×2</span>
        </div>
      )}

      {state.boosters.filter((b) => b.expiresAt > Date.now()).length > 0 && (
        <div className="flex gap-2 px-3 py-1 overflow-x-auto bg-black/20">
          {state.boosters
            .filter((b) => b.expiresAt > Date.now())
            .map((b) => {
              const remaining = Math.ceil((b.expiresAt - Date.now()) / 1000);
              return (
                <div
                  key={b.type}
                  className="flex items-center gap-1 bg-orange-500/20 border border-orange-500/40 rounded-full px-2 py-0.5 whitespace-nowrap shrink-0"
                >
                  <span className="text-[11px] text-orange-400 font-bold">
                    ⚡ {remaining}s
                  </span>
                </div>
              );
            })}
        </div>
      )}

      {isIdle && (
        <div className="px-3 py-4 border-t border-purple-900/20 bg-[#0d0720]/60">
          <motion.button
            whileTap={{ scale: 0.96 }}
            onClick={startRound}
            className="w-full py-4 rounded-2xl font-black text-lg text-white bg-gradient-to-r from-purple-600 via-violet-600 to-fuchsia-600 shadow-lg shadow-purple-900/40"
          >
            ▶ MULAI RONDE
          </motion.button>
          <p className="text-center text-[10px] text-white/35 mt-2">
            Hancurkan objek · kumpulkan skor · tukar jadi koin
          </p>
        </div>
      )}

      <RoundResults />
      <BossWarning />
    </div>
  );
}
