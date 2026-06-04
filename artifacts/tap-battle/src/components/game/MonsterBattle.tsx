import { useRef, useCallback, useState, useEffect } from "react";
import { motion, AnimatePresence, useAnimation } from "framer-motion";
import { useGame } from "../../context/GameContext";
import HPBar from "./HPBar";
import DamageText from "./DamageText";
import MonsterSprite from "./MonsterSprite";
import ComboDisplay from "./ComboDisplay";
import PetCompanion from "./PetCompanion";
import LootDropDisplay from "./LootDropDisplay";
import FantasyBackground from "./FantasyBackground";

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
  const { state, tap, dispatch } = useGame();
  const monster = state.currentMonster;
  const areaRef = useRef<HTMLDivElement>(null);
  const monsterControls = useAnimation();
  const containerControls = useAnimation();
  const [particles, setParticles] = useState<Particle[]>([]);
  const [hitFlash, setHitFlash] = useState(false);
  const prevDefeated = useRef(false);
  const prevHitDamage = useRef(0);

  const pct = monster ? Math.max(0, monster.currentHp / monster.maxHp) : 1;
  const isLowHp = pct < 0.2 && pct > 0;
  const isBoss = monster?.monster.isBoss ?? false;
  const worldId = monster?.monster.world ?? 1;

  // Screen shake on hit
  useEffect(() => {
    if (!state.screenShake) return;
    const intensity = state.shakeIntensity;
    const pattern =
      intensity === "heavy"
        ? { x: [0, -10, 10, -8, 8, -4, 4, 0] }
        : { x: [0, -4, 4, -3, 3, 0] };
    containerControls.start({
      ...pattern,
      transition: { duration: intensity === "heavy" ? 0.4 : 0.25, ease: "easeInOut" },
    });
    dispatch({ type: "CLEAR_SHAKE" });
  }, [state.screenShake, state.shakeIntensity, containerControls, dispatch]);

  // Screen shake + flash on death
  useEffect(() => {
    if (monster?.isDefeated && !prevDefeated.current) {
      prevDefeated.current = true;
      containerControls.start({
        x: [0, -14, 14, -10, 10, -6, 6, 0],
        transition: { duration: 0.55, ease: "easeInOut" },
      });
    }
    if (!monster?.isDefeated) prevDefeated.current = false;
  }, [monster?.isDefeated, containerControls]);

  // Hit flash on damage
  useEffect(() => {
    if (state.lastHitDamage > 0 && state.lastHitDamage !== prevHitDamage.current) {
      prevHitDamage.current = state.lastHitDamage;
      setHitFlash(true);
      const t = setTimeout(() => setHitFlash(false), 120);
      return () => clearTimeout(t);
    }
    return undefined;
  }, [state.lastHitDamage]);

  const spawnParticles = useCallback((x: number, y: number, isCrit: boolean, isSkill = false) => {
    const count = isSkill ? 16 : isCrit ? 14 : 7;
    const newParticles: Particle[] = Array.from({ length: count }, (_, i) => ({
      id: `${Date.now()}-${i}`,
      x,
      y,
      angle: (360 / count) * i + Math.random() * 30,
      color: isSkill
        ? "#f97316"
        : isCrit
          ? "#f87171"
          : PARTICLE_COLORS[Math.floor(Math.random() * PARTICLE_COLORS.length)],
      size: isCrit || isSkill ? 5 + Math.random() * 5 : 3 + Math.random() * 3,
    }));
    setParticles((p) => [...p.slice(-30), ...newParticles]);
    setTimeout(() => {
      setParticles((p) => p.filter((pt) => !newParticles.find((np) => np.id === pt.id)));
    }, 700);
  }, []);

  const handleTap = useCallback(
    (e: React.TouchEvent | React.MouseEvent) => {
      if (!monster || monster.isDefeated || state.round.phase !== "playing") return;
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
      const lastFloat = state.damageFloats[state.damageFloats.length - 1];
      const isCrit = lastFloat?.isCrit ?? false;
      spawnParticles(x, y, isCrit);

      monsterControls.start({
        x: [0, (Math.random() - 0.5) * 12, 0],
        scale: [1, 0.88, 1.04, 1],
        transition: { duration: 0.18 },
      });
    },
    [monster, tap, spawnParticles, monsterControls, state.round.phase, state.damageFloats]
  );

  if (!monster) return null;

  return (
    <motion.div className="flex flex-col flex-1 select-none" animate={containerControls}>
      <HPBar />

      <div
        ref={areaRef}
        className="flex-1 flex items-center justify-center cursor-pointer relative overflow-hidden bg-[#050308]"
        onTouchStart={handleTap}
        onClick={handleTap}
        style={{ touchAction: "none", userSelect: "none", WebkitUserSelect: "none" }}
      >
        <FantasyBackground worldId={worldId} isBoss={isBoss} />

        {hitFlash && (
          <motion.div
            className="absolute inset-0 pointer-events-none z-[5] bg-white/15"
            initial={{ opacity: 0.4 }}
            animate={{ opacity: 0 }}
            transition={{ duration: 0.12 }}
          />
        )}

        {isBoss && state.bossBattle.active && state.bossBattle.timeLeft <= 10 && (
          <motion.div
            className="absolute inset-0 pointer-events-none z-[2]"
            animate={{ opacity: [0.1, 0.3, 0.1] }}
            transition={{ repeat: Infinity, duration: 0.5 }}
            style={{ background: "rgba(255,0,0,0.2)" }}
          />
        )}

        {isLowHp && (
          <motion.div
            className="absolute inset-0 pointer-events-none z-[2]"
            animate={{ opacity: [0, 0.2, 0] }}
            transition={{ repeat: Infinity, duration: 0.6 }}
            style={{ background: "rgba(255,0,0,0.12)" }}
          />
        )}

        <ComboDisplay />
        <PetCompanion />

        <AnimatePresence>
          {particles.map((p) => {
            const rad = (p.angle * Math.PI) / 180;
            const dist = 45 + Math.random() * 35;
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
                transition={{ duration: 0.55, ease: "easeOut" }}
              />
            );
          })}
        </AnimatePresence>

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
            initial={{ scale: 0.4, opacity: 0, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ scale: 0.6, opacity: 0, y: 40 }}
            transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
            className="flex flex-col items-center pointer-events-none z-10"
          >
            <motion.div animate={monsterControls}>
              <motion.div
                animate={{
                  scale: monster.isDefeated ? 0 : isLowHp ? [1, 1.06, 0.98, 1.03, 1] : [1, isBoss ? 1.05 : 1.025, 1],
                  opacity: monster.isDefeated ? 0 : 1,
                  y: isBoss ? [0, -12, 0] : [0, -6, 0],
                  rotate: isLowHp ? [0, -2, 2, -1, 0] : 0,
                }}
                transition={{
                  scale: monster.isDefeated
                    ? { duration: 0.35 }
                    : { repeat: Infinity, duration: isLowHp ? 0.75 : isBoss ? 1.1 : 2.2, ease: "easeInOut" },
                  y: { repeat: Infinity, duration: isBoss ? 1.1 : 2.2, ease: "easeInOut" },
                  opacity: { duration: 0.35 },
                  rotate: isLowHp ? { repeat: Infinity, duration: 0.5 } : {},
                }}
              >
                <MonsterSprite
                  monster={monster.monster}
                  size={isBoss ? "lg" : "md"}
                  isBoss={isBoss}
                  isLowHp={isLowHp}
                  className={
                    isLowHp
                      ? "drop-shadow-[0_0_20px_rgba(255,30,30,0.8)]"
                      : isBoss
                        ? "drop-shadow-[0_0_24px_rgba(255,50,50,0.65)]"
                        : "drop-shadow-[0_0_14px_rgba(120,80,255,0.5)]"
                  }
                />
              </motion.div>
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

        <div className="absolute bottom-4 left-1/2 -translate-x-1/2 pointer-events-none z-10">
          <motion.div
            animate={{ opacity: [0.35, 0.85, 0.35] }}
            transition={{ repeat: Infinity, duration: 1.5 }}
            className="text-white/50 text-xs tracking-widest uppercase font-semibold"
          >
            {monster.isDefeated
              ? "Hancur! ✓"
              : state.round.phase === "playing"
                ? "TAP!"
                : "Mulai ronde dulu"}
          </motion.div>
        </div>

        <DamageText />
        <LootDropDisplay />
      </div>
    </motion.div>
  );
}
