import { useEffect, useState } from "react";
import { useAuth } from "../../context/AuthContext";
import { useMonsterMemory } from "../../context/MonsterMemoryContext";

interface MonsterDialogProps {
  monsterId: string;
  isVisible: boolean;
  onClose: () => void;
}

export function MonsterDialog({ monsterId, isVisible, onClose }: MonsterDialogProps) {
  const { playerStats } = useAuth();
  const { getMonsterDialog, getMonsterDisplayName } = useMonsterMemory();
  const [dialog, setDialog] = useState("");
  const [displayName, setDisplayName] = useState("");

  useEffect(() => {
    if (isVisible && playerStats) {
      setDialog(getMonsterDialog(monsterId, playerStats.displayName || "Player"));
      setDisplayName(getMonsterDisplayName(monsterId));
    }
  }, [isVisible, monsterId, playerStats, getMonsterDialog, getMonsterDisplayName]);

  if (!isVisible) return null;

  return (
    <div className="fixed inset-0 flex items-center justify-center z-50 bg-black/50">
      <div className="bg-[#1a1033] border-2 border-purple-500 rounded-2xl p-6 max-w-sm mx-4 shadow-2xl">
        <div className="text-center">
          <div className="text-4xl mb-3">🗣️</div>
          <h3 className="text-purple-300 font-bold text-lg mb-2">{displayName}</h3>
          <p className="text-white/90 text-sm italic mb-4">"{dialog}"</p>
          <button
            onClick={onClose}
            className="px-6 py-2 rounded-xl bg-purple-700 text-white font-bold text-sm hover:bg-purple-600 transition-colors"
          >
            Continue
          </button>
        </div>
      </div>
    </div>
  );
}
