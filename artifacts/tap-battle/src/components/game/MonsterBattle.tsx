import { useRef, useCallback } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { useGame } from "../../context/GameContext";
import HPBar from "./HPBar";
import DamageText from "./DamageText";

export default function MonsterBattle() {
  const { state, tap } = useGame();
  const monster = state.currentMonster;
  const areaRef = useRef<HTMLDivElement>(null);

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
    },
    [monster, tap]
  );

  if (!monster) return null;

  const isBoss = monster.monster.isBoss ?? false;
  const pct = Math.max(0, monster.currentHp / monster.maxHp);
  const tintOpacity = (1 - pct) * 0.3;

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
  const worldBg = WORLD_BG[monster.monster.world] ?? "from-purple-900/40 to-slate-950/70";

  return (
    <div className="flex flex-col flex-1 select-none">
      <HPBar />

      <div
        ref={areaRef}
        className={`flex-1 flex items-center justify-center cursor-pointer bg-gradient-to-b ${worldBg} relative overflow-hidden`}
        onTouchStart={handleTap}
        onClick={handleTap}
        style={{ touchAction: "none", userSelect: "none", WebkitUserSelect: "none" }}
      >
        {isBoss && (
          <div
            className="absolute inset-0 pointer-events-none"
            style={{ background: `rgba(180,0,0,${tintOpacity * 0.5})` }}
          />
        )}

        <div className="absolute inset-0 pointer-events-none">
          {[...Array(6)].map((_, i) => (
            <div
              key={i}
              className="absolute w-1 h-1 rounded-full bg-white/20 animate-pulse"
              style={{
                left: `${15 + i * 15}%`,
                top: `${10 + (i % 3) * 30}%`,
                animationDelay: `${i * 0.3}s`,
                width: i % 2 === 0 ? "2px" : "3px",
                height: i % 2 === 0 ? "2px" : "3px",
              }}
            />
          ))}
        </div>

        <AnimatePresence mode="wait">
          <motion.div
            key={monster.monster.id + state.currentLevel}
            initial={{ scale: 0.5, opacity: 0 }}
            animate={{
              scale: monster.isDefeated ? 0 : [1, isBoss ? 1.04 : 1.02, 1],
              opacity: monster.isDefeated ? 0 : 1,
              y: isBoss ? [0, -8, 0] : [0, -4, 0],
            }}
            exit={{ scale: 0, opacity: 0, y: 30 }}
            transition={{
              scale: monster.isDefeated
                ? { duration: 0.3 }
                : { repeat: Infinity, duration: isBoss ? 1.2 : 2, ease: "easeInOut" },
              y: { repeat: Infinity, duration: isBoss ? 1.2 : 2, ease: "easeInOut" },
              opacity: { duration: 0.3 },
            }}
            className="flex flex-col items-center pointer-events-none"
          >
            <div
              className="pointer-events-none"
              style={{
                fontSize: isBoss ? "130px" : "100px",
                lineHeight: 1,
                filter: isBoss
                  ? "drop-shadow(0 0 20px rgba(255,50,50,0.6)) drop-shadow(0 0 40px rgba(255,0,0,0.3))"
                  : "drop-shadow(0 0 10px rgba(120,80,255,0.4))",
              }}
            >
              {monster.monster.emoji}
            </div>
          </motion.div>
        </AnimatePresence>

        <div className="absolute bottom-4 left-1/2 -translate-x-1/2 pointer-events-none">
          <motion.div
            animate={{ opacity: [0.4, 0.9, 0.4] }}
            transition={{ repeat: Infinity, duration: 1.5 }}
            className="text-white/50 text-xs tracking-widest uppercase font-semibold"
          >
            {monster.isDefeated ? "Defeated!" : "TAP TO ATTACK"}
          </motion.div>
        </div>

        <DamageText />
      </div>
    </div>
  );
}
