import { useEffect, useState } from "react";
import { useMonsterMemory } from "../../context/MonsterMemoryContext";
import { generateAdaptationNotification } from "../../systems/phase3/monsterMemory";

interface AdaptationNotificationProps {
  speciesId: string;
  isVisible: boolean;
  onClose: () => void;
}

export function AdaptationNotification({ speciesId, isVisible, onClose }: AdaptationNotificationProps) {
  const { getMonsterMemory } = useMonsterMemory();
  const [notification, setNotification] = useState("");

  useEffect(() => {
    if (isVisible) {
      const memory = getMonsterMemory(speciesId);
      const adaptation = memory.adaptation.adaptations[memory.adaptation.adaptations.length - 1];
      if (adaptation) {
        setNotification(generateAdaptationNotification(memory, adaptation));
      }
    }
  }, [isVisible, speciesId, getMonsterMemory]);

  if (!isVisible) return null;

  return (
    <div className="fixed top-20 left-1/2 transform -translate-x-1/2 z-50">
      <div className="bg-[#1a0a0a] border-2 border-red-500 rounded-xl p-4 max-w-md mx-4 shadow-2xl animate-pulse">
        <div className="flex items-start gap-3">
          <div className="text-3xl">⚠️</div>
          <div className="flex-1">
            <h3 className="text-red-400 font-bold text-sm mb-1">ADAPTATION DETECTED</h3>
            <p className="text-white/90 text-xs whitespace-pre-line">{notification}</p>
          </div>
          <button
            onClick={onClose}
            className="text-white/50 hover:text-white text-xl leading-none"
          >
            ×
          </button>
        </div>
      </div>
    </div>
  );
}
