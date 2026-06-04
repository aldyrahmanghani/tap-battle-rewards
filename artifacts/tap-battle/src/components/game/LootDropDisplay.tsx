import { useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { useGame } from "../../context/GameContext";
import { CHEST_COLORS, CHEST_EMOJIS } from "../../data/chests";
import { formatNumber } from "../../utils/gameFormulas";
import type { LootDrop } from "../../types";

export default function LootDropDisplay() {
  const { state, dispatch } = useGame();

  return (
    <AnimatePresence>
      {state.lootDrops.map((loot) => (
        <LootItem
          key={loot.id}
          loot={loot}
          onDone={() => dispatch({ type: "REMOVE_LOOT", id: loot.id })}
        />
      ))}
    </AnimatePresence>
  );
}

function LootItem({ loot, onDone }: { loot: LootDrop; onDone: () => void }) {
  const color = CHEST_COLORS[loot.rarity];
  const emoji = CHEST_EMOJIS[loot.rarity];

  useEffect(() => {
    const t = setTimeout(onDone, 3200);
    return () => clearTimeout(t);
  }, [onDone]);

  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.5, y: 0 }}
      animate={{ opacity: 1, scale: 1, y: -80 }}
      exit={{ opacity: 0, scale: 0.8 }}
      transition={{ duration: 0.8, ease: "easeOut" }}
      className="fixed z-[997] pointer-events-none"
      style={{
        left: loot.x || "50%",
        top: loot.y || "45%",
        transform: "translate(-50%, -50%)",
      }}
    >
      <div
        className="rounded-2xl px-4 py-3 border-2 text-center shadow-lg backdrop-blur-sm"
        style={{
          borderColor: color,
          background: `linear-gradient(135deg, ${color}22 0%, rgba(0,0,0,0.85) 100%)`,
          boxShadow: `0 0 24px ${color}66`,
        }}
      >
        <motion.div
          animate={{ rotate: [-5, 5, -5], scale: [1, 1.1, 1] }}
          transition={{ repeat: Infinity, duration: 0.6 }}
          className="text-4xl mb-1"
        >
          {emoji}
        </motion.div>
        <div className="text-xs font-black uppercase tracking-wider" style={{ color }}>
          {loot.rarity}
        </div>
        <div className="text-[10px] text-white/70 mt-1 space-y-0.5">
          {loot.scoreBonus > 0 && <div>🏆 +{formatNumber(loot.scoreBonus)}</div>}
          {loot.coinBonus > 0 && <div>💰 +{loot.coinBonus}</div>}
        </div>
      </div>
    </motion.div>
  );
}
