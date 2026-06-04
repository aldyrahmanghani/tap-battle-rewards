import { useEffect, useState } from "react";
import { useSoulCapturePetRecruitment } from "../../context/SoulCapturePetRecruitmentContext";

interface SoulCaptureNotificationProps {
  onClose: () => void;
}

export function SoulCaptureNotification({ onClose }: SoulCaptureNotificationProps) {
  const { captureHistory, getCaptureNotification } = useSoulCapturePetRecruitment();
  const [notification, setNotification] = useState("");
  const [isVisible, setIsVisible] = useState(false);

  useEffect(() => {
    if (captureHistory.length > 0) {
      const latestAttempt = captureHistory[captureHistory.length - 1];
      const newNotification = getCaptureNotification(latestAttempt);
      if (newNotification && newNotification !== notification) {
        setNotification(newNotification);
        setIsVisible(true);
      }
    }
  }, [captureHistory, getCaptureNotification, notification]);

  const handleClose = () => {
    setIsVisible(false);
    onClose();
  };

  if (!isVisible) return null;

  const isSuccess = notification.includes("SUCCESS");

  return (
    <div className="fixed top-56 left-1/2 transform -translate-x-1/2 z-50">
      <div className={`bg-[#1a0a2e] border-2 ${isSuccess ? "border-purple-500" : "border-red-500"} rounded-xl p-4 max-w-md mx-4 shadow-2xl animate-bounce`}>
        <div className="flex items-start gap-3">
          <div className="text-3xl">{isSuccess ? "✨" : "💔"}</div>
          <div className="flex-1">
            <h3 className={`${isSuccess ? "text-purple-400" : "text-red-400"} font-bold text-sm mb-1`}>
              {isSuccess ? "SOUL CAPTURE SUCCESS" : "SOUL CAPTURE FAILED"}
            </h3>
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
