import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { useGame } from "../../context/GameContext";
import { SKILL_DEFINITIONS } from "../../data/skills";
import type { SkillId } from "../../types";

const SKILL_ORDER: SkillId[] = ["fireball", "rage", "critical_strike"];

function CooldownRing({ pct, color }: { pct: number; color: string }) {
  const r = 22;
  const circ = 2 * Math.PI * r;
  return (
    <svg className="absolute inset-0 w-full h-full -rotate-90" viewBox="0 0 48 48">
      <circle cx="24" cy="24" r={r} fill="none" stroke="rgba(255,255,255,0.1)" strokeWidth="3" />
      <circle
        cx="24"
        cy="24"
        r={r}
        fill="none"
        stroke={color}
        strokeWidth="3"
        strokeDasharray={circ}
        strokeDashoffset={circ * (1 - pct)}
        strokeLinecap="round"
        className="transition-all duration-100"
      />
    </svg>
  );
}

export default function SkillBar() {
  const { state, useSkill } = useGame();
  const [, tick] = useState(0);

  useEffect(() => {
    if (state.round.phase !== "playing") return;
    const id = setInterval(() => tick((n) => n + 1), 100);
    return () => clearInterval(id);
  }, [state.round.phase]);

  if (state.round.phase !== "playing") return null;

  const now = Date.now();
  const rageActive = state.activeEffects.rageUntil > now;
  const critsLeft = state.activeEffects.guaranteedCritsLeft;

  return (
    <div className="flex justify-center gap-3 px-3 py-2 bg-black/30 border-t border-purple-900/20">
      {SKILL_ORDER.map((id) => {
        const def = SKILL_DEFINITIONS[id];
        const readyAt = state.skillCooldowns[id] ?? 0;
        const onCooldown = now < readyAt;
        const remaining = onCooldown ? Math.ceil((readyAt - now) / 1000) : 0;
        const pct = onCooldown ? 1 - (readyAt - now) / def.cooldownMs : 1;
        const isActive =
          (id === "rage" && rageActive) || (id === "critical_strike" && critsLeft > 0);

        return (
          <motion.button
            key={id}
            whileTap={onCooldown ? {} : { scale: 0.9 }}
            onClick={() => !onCooldown && useSkill(id)}
            disabled={onCooldown}
            className={`relative w-12 h-12 rounded-xl flex items-center justify-center text-xl border transition ${
              isActive
                ? "border-white/50 bg-white/15 shadow-[0_0_12px_rgba(255,255,255,0.3)]"
                : onCooldown
                  ? "border-white/10 bg-black/40 opacity-70"
                  : "border-white/20 bg-white/5 hover:bg-white/10"
            }`}
            title={def.description}
          >
            {onCooldown && <CooldownRing pct={pct} color={def.color} />}
            <span className="relative z-10">{def.emoji}</span>
            {onCooldown && (
              <span className="absolute inset-0 flex items-center justify-center text-[10px] font-black text-white/80 z-20">
                {remaining}
              </span>
            )}
            {isActive && id === "rage" && (
              <motion.span
                className="absolute -top-1 -right-1 w-2.5 h-2.5 rounded-full bg-red-500"
                animate={{ scale: [1, 1.4, 1] }}
                transition={{ repeat: Infinity, duration: 0.6 }}
              />
            )}
            {isActive && id === "critical_strike" && critsLeft > 0 && (
              <span className="absolute -top-1 -right-1 min-w-[16px] h-4 px-0.5 rounded-full bg-yellow-500 text-[9px] font-black text-black flex items-center justify-center">
                {critsLeft}
              </span>
            )}
          </motion.button>
        );
      })}
    </div>
  );
}
