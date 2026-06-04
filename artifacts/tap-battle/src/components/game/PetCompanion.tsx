import { motion } from "framer-motion";
import { useGame } from "../../context/GameContext";
import { PET_DEFINITIONS } from "../../data/pets";

export default function PetCompanion() {
  const { state } = useGame();
  const { pet } = state;

  if (!pet.unlocked || state.round.phase !== "playing") return null;

  const def = PET_DEFINITIONS[pet.id];
  if (!def) return null;

  return (
    <motion.div
      className="absolute bottom-16 left-4 z-20 pointer-events-none flex flex-col items-center"
      animate={{ y: [0, -4, 0] }}
      transition={{ repeat: Infinity, duration: 2, ease: "easeInOut" }}
    >
      <motion.div
        className="text-3xl drop-shadow-[0_0_8px_rgba(249,115,22,0.6)]"
        animate={{ scale: [1, 1.05, 1] }}
        transition={{ repeat: Infinity, duration: 1.2 }}
      >
        {def.emoji}
      </motion.div>
      <div className="mt-0.5 px-1.5 py-0.5 rounded-full bg-black/50 border border-orange-500/30">
        <span className="text-[9px] font-bold text-orange-300">Lv.{pet.level}</span>
      </div>
    </motion.div>
  );
}
