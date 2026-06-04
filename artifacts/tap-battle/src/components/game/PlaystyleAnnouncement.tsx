import { useEffect, useState } from "react";
import { useAuth } from "../../context/AuthContext";
import { usePlaystyleProfile } from "../../context/PlaystyleProfileContext";
import { generatePlaystyleAnnouncement } from "../../systems/phase3/playstyleProfile";

interface PlaystyleAnnouncementProps {
  isVisible: boolean;
  onClose: () => void;
}

export function PlaystyleAnnouncement({ isVisible, onClose }: PlaystyleAnnouncementProps) {
  const { playerStats } = useAuth();
  const { profile } = usePlaystyleProfile();
  const [announcement, setAnnouncement] = useState("");

  useEffect(() => {
    if (isVisible && playerStats) {
      setAnnouncement(generatePlaystyleAnnouncement(profile, playerStats.displayName || "Player"));
    }
  }, [isVisible, profile, playerStats]);

  if (!isVisible) return null;

  return (
    <div className="fixed inset-0 flex items-center justify-center z-50 bg-black/50">
      <div className="bg-[#0a0a1a] border-2 border-blue-500 rounded-2xl p-6 max-w-md mx-4 shadow-2xl">
        <div className="text-center">
          <div className="text-4xl mb-3">🔍</div>
          <h3 className="text-blue-300 font-bold text-lg mb-2">PLAYSTYLE ANALYSIS COMPLETE</h3>
          <p className="text-white/90 text-xs whitespace-pre-line mb-4">{announcement}</p>
          <button
            onClick={onClose}
            className="px-6 py-2 rounded-xl bg-blue-700 text-white font-bold text-sm hover:bg-blue-600 transition-colors"
          >
            Continue
          </button>
        </div>
      </div>
    </div>
  );
}
