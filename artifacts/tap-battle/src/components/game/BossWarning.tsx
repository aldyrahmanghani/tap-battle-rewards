import { useEffect, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { useGame } from "../../context/GameContext";
import MonsterSprite from "./MonsterSprite";
import { getBossTimerSeconds } from "../../utils/gameFormulas";

export default function BossWarning() {
  const { state, dismissBossWarning } = useGame();
  const [countdown, setCountdown] = useState(3);

  useEffect(() => {
    if (!state.showBossWarning) { setCountdown(3); return; }
    setCountdown(3);
    const id = setInterval(() => {
      setCountdown((c) => {
        if (c <= 1) { clearInterval(id); dismissBossWarning(); return 0; }
        return c - 1;
      });
    }, 1000);
    return () => clearInterval(id);
  }, [state.showBossWarning]);

  if (!state.showBossWarning || !state.currentMonster) return null;
  const monster = state.currentMonster.monster;

  return (
    <AnimatePresence>
      <motion.div
        className="fixed inset-0 z-50 flex items-center justify-center cursor-pointer overflow-hidden"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        onClick={dismissBossWarning}
        style={{ background: "radial-gradient(ellipse at center, #3b000088 0%, #000000f0 70%)" }}
      >
        {/* Shockwave rings */}
        {[0, 1, 2].map((i) => (
          <motion.div
            key={`ring-${i}`}
            className="absolute rounded-full border-2 border-red-500/30"
            initial={{ width: 50, height: 50, opacity: 0.8 }}
            animate={{ width: 600, height: 600, opacity: 0 }}
            transition={{ duration: 1.2, delay: i * 0.25, ease: "easeOut" }}
          />
        ))}

        {/* Lightning bolts (decorative) */}
        {[...Array(6)].map((_, i) => (
          <motion.div
            key={`bolt-${i}`}
            className="absolute w-px bg-gradient-to-b from-red-400/60 to-transparent"
            style={{
              height: `${60 + Math.random() * 80}px`,
              left: `${10 + i * 15}%`,
              top: `${5 + (i % 3) * 12}%`,
              transform: `rotate(${-20 + i * 8}deg)`,
            }}
            animate={{ opacity: [0, 1, 0, 1, 0], scaleY: [0.5, 1, 0.7, 1, 0.5] }}
            transition={{ duration: 0.4, delay: 0.1 + i * 0.05, repeat: 2 }}
          />
        ))}

        <div className="relative text-center px-6 pointer-events-none z-10">
          {/* Boss appeared text */}
          <motion.div
            initial={{ letterSpacing: "0.5em", opacity: 0, y: -20 }}
            animate={{ letterSpacing: "0.15em", opacity: 1, y: 0 }}
            transition={{ duration: 0.5, ease: "easeOut" }}
            className="text-red-400 font-black text-xs tracking-widest uppercase mb-4"
          >
            ⚠️ &nbsp; BOSS APPEARED &nbsp; ⚠️
          </motion.div>

          <motion.div
            initial={{ scale: 0, rotate: -20 }}
            animate={{ scale: [0, 1.5, 1.15, 1.25], rotate: ["-20deg", "10deg", "-5deg", "0deg"] }}
            transition={{ duration: 0.7, ease: "backOut" }}
            className="mb-4 flex justify-center"
            style={{ filter: "drop-shadow(0 0 40px rgba(255,50,50,0.9)) drop-shadow(0 0 80px rgba(200,0,0,0.5))" }}
          >
            <MonsterSprite monster={monster} size="lg" isBoss />
          </motion.div>

          {/* Monster name */}
          <motion.div
            initial={{ y: 40, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            transition={{ delay: 0.35, type: "spring", bounce: 0.4 }}
            className="text-4xl font-black text-white mb-1 tracking-tight"
            style={{ textShadow: "0 0 30px rgba(255,100,100,0.8)" }}
          >
            {monster.name}
          </motion.div>

          {/* World name */}
          <motion.div
            initial={{ y: 30, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            transition={{ delay: 0.5 }}
            className="text-red-400 font-bold text-base mb-1"
          >
            {monster.worldName}
          </motion.div>

          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.7 }}
            className="text-yellow-400/70 text-xs mb-4 font-semibold tracking-widest uppercase"
          >
            Level {state.currentLevel} Boss · {getBossTimerSeconds()}s limit
          </motion.div>

          {/* Countdown */}
          <motion.div
            initial={{ opacity: 0, scale: 0.8 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: 0.8 }}
            className="flex flex-col items-center gap-2"
          >
            <div className="flex items-center gap-2 text-white/50 text-xs font-semibold">
              <motion.span
                key={countdown}
                initial={{ scale: 1.5, opacity: 0.5 }}
                animate={{ scale: 1, opacity: 1 }}
                className="text-white text-2xl font-black text-white/80"
              >
                {countdown}
              </motion.span>
            </div>
            <motion.div
              animate={{ opacity: [0.4, 0.9, 0.4] }}
              transition={{ repeat: Infinity, duration: 1.2 }}
              className="text-white/40 text-xs tracking-widest uppercase"
            >
              Tap untuk lanjut
            </motion.div>
          </motion.div>
        </div>

        {/* Corner vignette flares */}
        <div className="absolute top-0 left-0 w-32 h-32 bg-red-600/20 rounded-br-full blur-2xl pointer-events-none" />
        <div className="absolute bottom-0 right-0 w-32 h-32 bg-red-600/20 rounded-tl-full blur-2xl pointer-events-none" />
      </motion.div>
    </AnimatePresence>
  );
}
