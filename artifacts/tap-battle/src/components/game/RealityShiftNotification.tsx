import { useEffect, useState } from "react";
import { useRealityShift } from "../../context/RealityShiftContext";

interface RealityShiftNotificationProps {
  onClose: () => void;
}

export function RealityShiftNotification({ onClose }: RealityShiftNotificationProps) {
  const { currentShift, isShiftActive, getNotification } = useRealityShift();
  const [isVisible, setIsVisible] = useState(false);
  const [notification, setNotification] = useState("");

  useEffect(() => {
    if (isShiftActive && currentShift) {
      const newNotification = getNotification();
      if (newNotification && newNotification !== notification) {
        setNotification(newNotification);
        setIsVisible(true);
      }
    }
  }, [isShiftActive, currentShift, getNotification, notification]);

  const handleClose = () => {
    setIsVisible(false);
    onClose();
  };

  if (!isVisible) return null;

  return (
    <div className="fixed top-44 left-1/2 transform -translate-x-1/2 z-50">
      <div className="bg-[#1a0a2e] border-2 border-purple-500 rounded-xl p-4 max-w-md mx-4 shadow-2xl animate-pulse">
        <div className="flex items-start gap-3">
          <div className="text-3xl">🌀</div>
          <div className="flex-1">
            <h3 className="text-purple-400 font-bold text-sm mb-1">REALITY SHIFT</h3>
            <pre className="text-white/90 text-xs whitespace-pre-wrap">{notification}</pre>
          </div>
          <button
            onClick={handleClose}
            className="text-white/50 hover:text-white text-xl leading-none"
          >
            ×
          </button>
        </div>
      </div>
    </div>
  );
}
