import { useRef, useCallback, useState, useEffect } from "react";
import { motion, AnimatePresence, useAnimation } from "framer-motion";
import { useGame } from "../../context/GameContext";
import HPBar from "./HPBar";
import DamageText from "./DamageText";

interface Particle {
  id: string;
  x: number;
  y: number;
  angle: number;
  color: string;
  size: number;
}

const PARTICLE_COLORS = ["#a855f7", "#ec4899", "#f59e0b", "#34d399", "#60a5fa", "#fff"];

export default function MonsterBattle() {
  const { state, tap } = useGame();
  const monster = state.currentMonster;
  const areaRef = useRef<HTMLDivElement>(null);
  const monsterControls = useAnimation();
  const containerControls = useAnimation();
  const [particles, setParticles] = useState<Particle[]>([]);
  const prevDefeated = useRef(false);

  const pct = monster ? Math.max(0, monster.currentHp / monster.maxHp) : 1;
  const isLowHp = pct < 0.2 && pct > 0;
  const isBoss = monster?.monster.isBoss ?? false;

  // Screen shake on death
  useEffect(() => {
    if (monster?.isDefeated && !prevDefeated.current) {
      prevDefeated.current = true;
      containerControls.start({
        x: [0, -12, 12, -10, 10, -6, 6, 0],
        transition: { duration: 0.5, ease: "easeInOut" },
      });
    }
    if (!monster?.isDefeated) prevDefeated.current = false;
  }, [monster?.isDefeated, containerControls]);

  const spawnParticles = useCallback((x: number, y: number, isCrit: boolean) => {
    const count = isCrit ? 12 : 6;
    const newParticles: Particle[] = Array.from({ length: count }, (_, i) => ({
      id: `${Date.now()}-${i}`,
      x,
      y,
      angle: (360 / count) * i + Math.random() * 30,
      color: isCrit ? "#f87171" : PARTICLE_COLORS[Math.floor(Math.random() * PARTICLE_COLORS.length)],
      size: isCrit ? 5 + Math.random() * 4 : 3 + Math.random() * 3,
    }));
    setParticles((p) => [...p.slice(-24), ...newParticles]);
    setTimeout(() => {
      setParticles((p) => p.filter((pt) => !newParticles.find((np) => np.id === pt.id)));
    }, 700);
  }, []);

  const handleTap = useCallback(
    (e: React.TouchEvent | React.MouseEvent) => {
      if (!monster || monster.isDefeated) return;
      const rect = areaRef.current?.getBoundingClientRect();
      if (!rect) return;
      let x: number, y: number;
      if ("touches" in e) {
        x = e.touches[0]?.clientX ?? rect.left + rect.width / 2;
        y = e.touches[0]?.clientY ?? rect.top + rect.height / 2;
      } else {
        x = (e as React.MouseEvent).clientX;
        y = (e as React.MouseEvent).clientY;
      }
      tap(x, y);
      spawnParticles(x, y, state.comboCount >= 3);

      monsterControls.start({
        scale: [1, 0.92, 1.05, 1],
        transition: { duration: 0.15 },
      });
    },
    [monster, tap, spawnParticles, monsterControls, state.comboCount]
  );

  const WORLD_BG: Record<number, string> = {
    1: "from-green-900/40 to-emerald-950/60",
    2: "from-green-800/50 to-teal-950/70",
    3: "from-stone-900/60 to-stone-950/80",
    4: "from-yellow-900/40 to-amber-950/70",
    5: "from-blue-900/50 to-sky-950/80",
    6: "from-red-900/50 to-orange-950/80",
    7: "from-blue-900/60 to-cyan-950/80",
    8: "from-sky-800/40 to-indigo-950/70",
    9: "from-indigo-900/60 to-violet-950/80",
    10: "from-purple-900/60 to-fuchsia-950/80",
  };
  const worldBg = WORLD_BG[monster?.monster.world ?? 1] ?? "from-purple-900/40 to-slate-950/70";

  if (!monster) return null;

  return (
    <motion.div className="flex flex-col flex-1 select-none" animate={containerControls}>
      <HPBar />

      <div
        ref={areaRef}
        className={`flex-1 flex items-center justify-center cursor-pointer bg-gradient-to-b ${worldBg} relative overflow-hidden`}
        onTouchStart={handleTap}
        onClick={handleTap}
        style={{ touchAction: "none", userSelect: "none", WebkitUserSelect: "none" }}
      >
        {isBoss && (
          <motion.div
            className="absolute inset-0 pointer-events-none"
            animate={{ opacity: [0.15, 0.35, 0.15] }}
            transition={{ repeat: Infinity, duration: 1.5 }}
            style={{ background: "radial-gradient(ellipse at center, rgba(200,0,0,0.3) 0%, transparent 70%)" }}
          />
        )}

        {isLowHp && (
          <motion.div
            className="absolute inset-0 pointer-events-none"
            animate={{ opacity: [0, 0.25, 0] }}
            transition={{ repeat: Infinity, duration: 0.6 }}
            style={{ background: "rgba(255,0,0,0.15)" }}
          />
        )}

        <div className="absolute inset-0 pointer-events-none">
          {[...Array(8)].map((_, i) => (
            <div
              key={i}
              className="absolute rounded-full bg-white/10 animate-pulse"
              style={{
                left: `${8 + i * 12}%`,
                top: `${15 + (i % 3) * 28}%`,
                width: i % 2 === 0 ? 2 : 3,
                height: i % 2 === 0 ? 2 : 3,
                animationDelay: `${i * 0.25}s`,
              }}
            />
          ))}
        </div>

        {/* Click particles */}
        <AnimatePresence>
          {particles.map((p) => {
            const rad = (p.angle * Math.PI) / 180;
            const dist = 40 + Math.random() * 30;
            return (
              <motion.div
                key={p.id}
                className="absolute rounded-full pointer-events-none"
                style={{
                  left: p.x,
                  top: p.y,
                  width: p.size,
                  height: p.size,
                  backgroundColor: p.color,
                  position: "fixed",
                  zIndex: 998,
                  transform: "translate(-50%, -50%)",
                }}
                initial={{ opacity: 1, x: 0, y: 0, scale: 1 }}
                animate={{ opacity: 0, x: Math.cos(rad) * dist, y: Math.sin(rad) * dist, scale: 0 }}
                exit={{}}
                transition={{ duration: 0.6, ease: "easeOut" }}
              />
            );
          })}
        </AnimatePresence>

        {/* Throttle warning */}
        {state.isThrottled && (
          <motion.div
            className="absolute top-4 left-1/2 -translate-x-1/2 z-10 bg-red-900/80 border border-red-500/60 px-3 py-1.5 rounded-full"
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
          >
            <span className="text-red-400 text-xs font-bold">⚠️ Tap terlalu cepat!</span>
          </motion.div>
        )}

        <AnimatePresence mode="wait">
          <motion.div
            key={monster.monster.id + state.currentLevel}
            initial={{ scale: 0.5, opacity: 0 }}
            animate={monsterControls}
            exit={{ scale: 0, opacity: 0, y: 30 }}
            transition={{ opacity: { duration: 0.3 } }}
            className="flex flex-col items-center pointer-events-none"
          >
            <motion.div
              animate={{
                scale: monster.isDefeated ? 0 : isLowHp ? [1, 1.08, 0.96, 1.04, 1] : [1, isBoss ? 1.04 : 1.02, 1],
                opacity: monster.isDefeated ? 0 : 1,
                y: isBoss ? [0, -10, 0] : [0, -5, 0],
                rotate: isLowHp ? [0, -2, 2, -1, 0] : 0,
              }}
              transition={{
                scale: monster.isDefeated
                  ? { duration: 0.3 }
                  : { repeat: Infinity, duration: isLowHp ? 0.8 : isBoss ? 1.2 : 2, ease: "easeInOut" },
                y: { repeat: Infinity, duration: isBoss ? 1.2 : 2, ease: "easeInOut" },
                opacity: { duration: 0.3 },
                rotate: isLowHp ? { repeat: Infinity, duration: 0.5 } : {},
              }}
            >
              <div
                className="pointer-events-none"
                style={{
                  fontSize: isBoss ? "130px" : "100px",
                  lineHeight: 1,
                  filter: isLowHp
                    ? "drop-shadow(0 0 20px rgba(255,30,30,0.8)) drop-shadow(0 0 40px rgba(255,0,0,0.5))"
                    : isBoss
                    ? "drop-shadow(0 0 20px rgba(255,50,50,0.6)) drop-shadow(0 0 40px rgba(255,0,0,0.3))"
                    : "drop-shadow(0 0 10px rgba(120,80,255,0.4))",
                }}
              >
                {monster.monster.emoji}
              </div>
            </motion.div>

            {isLowHp && !monster.isDefeated && (
              <motion.div
                animate={{ opacity: [0.6, 1, 0.6] }}
                transition={{ repeat: Infinity, duration: 0.8 }}
                className="text-red-400 text-xs font-black tracking-widest mt-2"
              >
                ⚠️ ENRAGE!
              </motion.div>
            )}
          </motion.div>
        </AnimatePresence>

        {/* Combo counter */}
        {state.comboCount >= 3 && !monster.isDefeated && (
          <motion.div
            key={state.comboCount}
            initial={{ scale: 1.4, opacity: 1 }}
            animate={{ scale: 1, opacity: 0.9 }}
            className="absolute top-14 right-4 bg-yellow-500/20 border border-yellow-500/40 rounded-xl px-2 py-1 pointer-events-none"
          >
            <div className="text-yellow-400 font-black text-sm">{state.comboCount}x COMBO!</div>
          </motion.div>
        )}

        <div className="absolute bottom-4 left-1/2 -translate-x-1/2 pointer-events-none">
          <motion.div
            animate={{ opacity: [0.4, 0.9, 0.4] }}
            transition={{ repeat: Infinity, duration: 1.5 }}
            className="text-white/50 text-xs tracking-widest uppercase font-semibold"
          >
            {monster.isDefeated ? "Defeated! ✓" : "TAP TO ATTACK"}
          </motion.div>
        </div>

        <DamageText />
      </div>
    </motion.div>
  );
}
