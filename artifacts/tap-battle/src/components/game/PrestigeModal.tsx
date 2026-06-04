import { useState } from "react";
import { usePrestigeWorldCurse } from "../../context/PrestigeWorldCurseContext";

interface PrestigeModalProps {
  isVisible: boolean;
  onClose: () => void;
}

export function PrestigeModal({ isVisible, onClose }: PrestigeModalProps) {
  const { prestigeChoices, performPrestige, getPrestigeConfirmation } = usePrestigeWorldCurse();
  const [selectedChoice, setSelectedChoice] = useState<string | null>(null);
  const [showConfirmation, setShowConfirmation] = useState(false);

  if (!isVisible) return null;

  const handleChoiceSelect = (choiceId: string) => {
    setSelectedChoice(choiceId);
    setShowConfirmation(true);
  };

  const handleConfirm = () => {
    if (selectedChoice) {
      performPrestige(selectedChoice);
      setShowConfirmation(false);
      setSelectedChoice(null);
      onClose();
    }
  };

  const handleCancel = () => {
    setShowConfirmation(false);
    setSelectedChoice(null);
  };

  if (showConfirmation && selectedChoice) {
    const confirmation = getPrestigeConfirmation(selectedChoice);
    return (
      <div className="fixed inset-0 flex items-center justify-center z-50 bg-black/50">
        <div className="bg-[#1a0a0a] border-2 border-red-500 rounded-2xl p-6 max-w-md mx-4 shadow-2xl">
          <div className="text-center">
            <div className="text-4xl mb-3">⚠️</div>
            <h3 className="text-red-400 font-bold text-lg mb-4">PRESTIGE CONFIRMATION</h3>
            <pre className="text-white/90 text-xs whitespace-pre-wrap bg-black/30 p-4 rounded-lg mb-4 text-left">
              {confirmation}
            </pre>
            <div className="flex gap-3 justify-center">
              <button
                onClick={handleCancel}
                className="px-6 py-2 rounded-xl bg-gray-700 text-white font-bold text-sm hover:bg-gray-600 transition-colors"
              >
                Cancel
              </button>
              <button
                onClick={handleConfirm}
                className="px-6 py-2 rounded-xl bg-red-700 text-white font-bold text-sm hover:bg-red-600 transition-colors"
              >
                Confirm Prestige
              </button>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="fixed inset-0 flex items-center justify-center z-50 bg-black/50">
      <div className="bg-[#1a1a2e] border-2 border-yellow-500 rounded-2xl p-6 max-w-md mx-4 shadow-2xl max-h-[80vh] overflow-y-auto">
        <div className="text-center">
          <div className="text-4xl mb-3">⭐</div>
          <h3 className="text-yellow-400 font-bold text-lg mb-4">PRESTIGE CHOICES</h3>
          <p className="text-white/70 text-xs mb-4">Choose a path for your next prestige. Each choice grants permanent bonuses but also inflicts a permanent curse on the world.</p>
          
          <div className="space-y-3">
            {prestigeChoices.map((choice) => (
              <button
                key={choice.id}
                onClick={() => handleChoiceSelect(choice.id)}
                className="w-full text-left p-4 rounded-xl bg-black/30 border border-yellow-500/30 hover:border-yellow-500 hover:bg-yellow-500/10 transition-all"
              >
                <h4 className="text-yellow-300 font-bold text-sm mb-1">{choice.name}</h4>
                <p className="text-white/80 text-xs mb-2">{choice.description}</p>
                <div className="text-xs">
                  <span className="text-green-400">✓ {choice.benefit}</span>
                  <br />
                  <span className="text-red-400">✗ {choice.curse}</span>
                </div>
              </button>
            ))}
          </div>
          
          <button
            onClick={onClose}
            className="mt-4 px-6 py-2 rounded-xl bg-gray-700 text-white font-bold text-sm hover:bg-gray-600 transition-colors"
          >
            Cancel
          </button>
        </div>
      </div>
    </div>
  );
}
