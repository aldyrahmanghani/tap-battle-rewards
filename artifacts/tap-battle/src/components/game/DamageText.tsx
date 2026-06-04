import { useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import type { DamageFloat } from "../../types";
import { useGame } from "../../context/GameContext";
import { formatNumber } from "../../utils/gameFormulas";

function DamageTextItem({ float }: { float: DamageFloat }) {
  const { dispatch } = useGame();

  useEffect(() => {
    const t = setTimeout(() => {
      dispatch({ type: "REMOVE_FLOAT", id: float.id });
    }, 900);
    return () => clearTimeout(t);
  }, [float.id, dispatch]);

  const driftX = (Math.random() - 0.5) * 60;
  const isBig = float.damageType === "crit" || float.damageType === "skill";

  const styleMap = {
    normal: {
      className: "text-white text-lg drop-shadow-[0_2px_4px_rgba(0,0,0,0.9)]",
      prefix: null as string | null,
    },
    combo: {
      className: "text-yellow-300 text-xl drop-shadow-[0_0_10px_rgba(255,215,0,0.9)]",
      prefix: "COMBO",
    },
    crit: {
      className: "text-red-400 text-2xl drop-shadow-[0_0_14px_rgba(255,60,60,1)]",
      prefix: "CRIT!",
    },
    skill: {
      className: "text-orange-400 text-2xl drop-shadow-[0_0_14px_rgba(249,115,22,0.9)]",
      prefix: "SKILL!",
    },
    pet: {
      className: "text-cyan-300 text-base drop-shadow-[0_0_8px_rgba(34,211,238,0.7)]",
      prefix: "🦊",
    },
  };

  const style = styleMap[float.damageType] ?? styleMap.normal;

  return (
    <motion.div
      key={float.id}
      initial={{
        opacity: 1,
        y: float.y,
        x: float.x,
        scale: isBig ? 1.6 : float.damageType === "combo" ? 1.25 : 1,
      }}
      animate={{ opacity: 0, y: float.y - (isBig ? 110 : 85), x: float.x + driftX, scale: isBig ? 1.2 : 0.9 }}
      transition={{ duration: 0.85, ease: "easeOut" }}
      style={{ position: "fixed", pointerEvents: "none", zIndex: 999, transform: "translate(-50%, -50%)" }}
      className={`font-black select-none ${style.className}`}
    >
      {style.prefix && (
        <div className="text-[10px] font-black text-center leading-none mb-0.5 opacity-90">
          {style.prefix}
        </div>
      )}
      -{formatNumber(float.damage)}
    </motion.div>
  );
}

export default function DamageText() {
  const { state } = useGame();
  return (
    <AnimatePresence>
      {state.damageFloats.map((f) => (
        <DamageTextItem key={f.id} float={f} />
      ))}
    </AnimatePresence>
  );
}
