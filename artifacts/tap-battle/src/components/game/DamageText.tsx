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

  const driftX = (Math.random() - 0.5) * 50;

  const styleMap = {
    normal: {
      className: "text-white text-lg drop-shadow-[0_2px_4px_rgba(0,0,0,0.9)]",
      prefix: null,
    },
    combo: {
      className: "text-yellow-300 text-xl drop-shadow-[0_0_10px_rgba(255,215,0,0.9)]",
      prefix: "COMBO!",
    },
    crit: {
      className: "text-red-400 text-2xl drop-shadow-[0_0_12px_rgba(255,60,60,1)]",
      prefix: "CRIT!!",
    },
  };

  const style = styleMap[float.damageType] ?? styleMap.normal;

  return (
    <motion.div
      key={float.id}
      initial={{ opacity: 1, y: float.y, x: float.x, scale: float.damageType === "crit" ? 1.5 : float.damageType === "combo" ? 1.2 : 1 }}
      animate={{ opacity: 0, y: float.y - 90, x: float.x + driftX }}
      transition={{ duration: 0.9, ease: "easeOut" }}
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
