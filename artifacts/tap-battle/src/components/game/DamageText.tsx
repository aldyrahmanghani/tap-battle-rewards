import { useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import type { DamageFloat } from "../../types";
import { useGame } from "../../context/GameContext";
import { formatNumber } from "../../utils/gameFormulas";

interface Props {
  float: DamageFloat;
}

function DamageTextItem({ float }: Props) {
  const { dispatch } = useGame();

  useEffect(() => {
    const t = setTimeout(() => {
      dispatch({ type: "REMOVE_FLOAT", id: float.id });
    }, 900);
    return () => clearTimeout(t);
  }, [float.id, dispatch]);

  return (
    <motion.div
      key={float.id}
      initial={{ opacity: 1, y: float.y, x: float.x, scale: float.isCrit ? 1.4 : 1 }}
      animate={{ opacity: 0, y: float.y - 80, x: float.x + (Math.random() * 40 - 20) }}
      transition={{ duration: 0.9, ease: "easeOut" }}
      style={{ position: "fixed", pointerEvents: "none", zIndex: 999, transform: "translate(-50%, -50%)" }}
      className={`font-black select-none ${
        float.isCrit
          ? "text-yellow-300 drop-shadow-[0_0_8px_rgba(255,215,0,0.8)]"
          : "text-white drop-shadow-[0_0_4px_rgba(0,0,0,0.8)]"
      } ${float.isCrit ? "text-2xl" : "text-lg"}`}
    >
      {float.isCrit && <span className="text-xs mr-1 text-yellow-400">CRIT!</span>}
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
