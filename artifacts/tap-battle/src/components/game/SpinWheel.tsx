import { useState, useRef, useCallback } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { useGame } from "../../context/GameContext";
import { useAuth } from "../../context/AuthContext";
import { SPIN_SEGMENTS, pickSpinResult } from "../../data/spinWheel";
import { addBooster } from "../../utils/gameFormulas";
import type { ChestRarity, AdType } from "../../types";
import { rollChestRarity, generateChestReward } from "../../data/chests";
import AdModal from "./AdModal";

interface Props {
  onClose: () => void;
}

export default function SpinWheel({ onClose }: Props) {
  const { state, addCoins, addScore, addBoosterToState, dispatch } = useGame();
  const { playerStats, updatePlayerStats } = useAuth();
  const [spinning, setSpinning] = useState(false);
  const [rotation, setRotation] = useState(0);
  const [result, setResult] = useState<(typeof SPIN_SEGMENTS)[0] | null>(null);
  const [showAdSkip, setShowAdSkip] = useState(false);
  const prevRotRef = useRef(0);

  const today = new Date().toISOString().split("T")[0];
  const alreadySpun = playerStats?.lastSpinDate === today;

  const doSpin = useCallback(async () => {
    if (spinning) return;
    setSpinning(true);
    setResult(null);

    const picked = pickSpinResult();
    const segCount = SPIN_SEGMENTS.length;
    const segAngle = 360 / segCount;
    const pickedIndex = SPIN_SEGMENTS.indexOf(picked);
    const targetAngle = 360 * 5 + (360 - pickedIndex * segAngle - segAngle / 2);
    const newRot = prevRotRef.current + targetAngle + Math.random() * segAngle * 0.8;
    prevRotRef.current = newRot;
    setRotation(newRot);

    setTimeout(() => {
      setSpinning(false);
      setResult(picked);
      applyReward(picked);
      updatePlayerStats({ lastSpinDate: today });
    }, 3500);
  }, [spinning, today, updatePlayerStats]);

  function applyReward(seg: typeof SPIN_SEGMENTS[0]) {
    if (seg.type === "score") addScore(seg.value as number);
    else if (seg.type === "coins") addCoins(seg.value as number);
    else if (seg.type === "booster") {
      addBoosterToState({ type: seg.value as "damage_x2", multiplier: 2, expiresAt: Date.now() + 5 * 60 * 1000 });
    } else if (seg.type === "chest") {
      const { scoreReward, coinReward } = generateChestReward(seg.value as ChestRarity, state.currentLevel);
      addScore(scoreReward);
    }
  }

  const handleAdSkipComplete = useCallback(() => {
    setShowAdSkip(false);
    dispatch({ type: "AD_REWARD", adType: "skip_spin" });
    updatePlayerStats({ lastSpinDate: null });
    doSpin();
  }, [dispatch, updatePlayerStats, doSpin]);

  const segCount = SPIN_SEGMENTS.length;
  const segAngle = 360 / segCount;
  const r = 120;
  const cx = 140, cy = 140;

  function polarToXY(angle: number, radius: number) {
    const rad = ((angle - 90) * Math.PI) / 180;
    return { x: cx + radius * Math.cos(rad), y: cy + radius * Math.sin(rad) };
  }

  function segPath(i: number) {
    const start = i * segAngle;
    const end = start + segAngle;
    const s = polarToXY(start, r);
    const e = polarToXY(end, r);
    const largeArc = segAngle > 180 ? 1 : 0;
    return `M${cx},${cy} L${s.x},${s.y} A${r},${r},0,${largeArc},1,${e.x},${e.y} Z`;
  }

  function labelPos(i: number) {
    const angle = i * segAngle + segAngle / 2;
    return polarToXY(angle, r * 0.65);
  }

  return (
    <>
      {showAdSkip && (
        <AdModal
          adType={"skip_spin" as AdType}
          onComplete={handleAdSkipComplete}
          onClose={() => setShowAdSkip(false)}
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
            className="relative mx-4 w-full max-w-sm rounded-2xl border border-purple-500/40 p-6 text-center"
            style={{ background: "linear-gradient(135deg, #1a0a2e 0%, #0d0720 100%)" }}
            initial={{ scale: 0.8, y: 40 }}
            animate={{ scale: 1, y: 0 }}
            transition={{ type: "spring", bounce: 0.3 }}
          >
            <button onClick={onClose} className="absolute right-3 top-3 text-white/50 hover:text-white text-lg font-bold w-7 h-7 flex items-center justify-center rounded-full hover:bg-white/10 transition">✕</button>

            <div className="text-xl font-black text-yellow-400 mb-1">🎰 Daily Spin</div>
            <div className="text-xs text-white/50 mb-4">
              {alreadySpun ? "Sudah spin hari ini" : "Satu spin gratis per hari"}
            </div>

            <div className="flex justify-center mb-4 relative">
              <div className="absolute top-0 left-1/2 -translate-x-1/2 -translate-y-1 z-10">
                <div className="w-0 h-0 border-l-[10px] border-r-[10px] border-t-[20px] border-l-transparent border-r-transparent border-t-yellow-400" />
              </div>
              <motion.svg
                width={280} height={280}
                animate={{ rotate: rotation }}
                transition={{ duration: 3.5, ease: [0.2, 0.85, 0.5, 1] }}
                style={{ transformOrigin: "center" }}
              >
                {SPIN_SEGMENTS.map((seg, i) => {
                  const lp = labelPos(i);
                  return (
                    <g key={seg.label}>
                      <path d={segPath(i)} fill={seg.color} stroke="#1a0a2e" strokeWidth={2} />
                      <text x={lp.x} y={lp.y} textAnchor="middle" dominantBaseline="middle" fill="white" fontSize={9} fontWeight="bold" transform={`rotate(${i * segAngle + segAngle / 2}, ${lp.x}, ${lp.y})`}>
                        {seg.label}
                      </text>
                    </g>
                  );
                })}
                <circle cx={cx} cy={cy} r={16} fill="#1a0a2e" stroke="#ffd700" strokeWidth={3} />
                <text x={cx} y={cy} textAnchor="middle" dominantBaseline="middle" fill="#ffd700" fontSize={14} fontWeight="bold">⭐</text>
              </motion.svg>
            </div>

            {result && (
              <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="mb-4 p-3 rounded-xl bg-white/5 border border-white/10">
                <div className="text-sm text-white/70">Kamu menang:</div>
                <div className="text-lg font-black text-yellow-400">{result.label}</div>
              </motion.div>
            )}

            <div className="space-y-2">
              <motion.button
                whileTap={{ scale: 0.95 }}
                onClick={doSpin}
                disabled={spinning || alreadySpun}
                className={`w-full py-3 rounded-xl font-black text-sm transition ${
                  alreadySpun || spinning
                    ? "bg-white/10 text-white/30 cursor-not-allowed"
                    : "bg-gradient-to-r from-yellow-500 to-orange-500 text-black"
                }`}
              >
                {spinning ? "Spinning..." : alreadySpun ? "Sudah Spin Hari Ini" : "SPIN!"}
              </motion.button>

              {alreadySpun && !spinning && (
                <motion.button
                  whileTap={{ scale: 0.95 }}
                  onClick={() => setShowAdSkip(true)}
                  className="w-full py-3 rounded-xl font-black text-black text-sm bg-gradient-to-r from-purple-500 to-violet-600 flex items-center justify-center gap-2"
                >
                  📺 Tonton Iklan → Spin Lagi + Koin
                </motion.button>
              )}
            </div>
          </motion.div>
        </motion.div>
      </AnimatePresence>
    </>
  );
}
