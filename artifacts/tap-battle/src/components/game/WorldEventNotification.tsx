import { useEffect, useState } from "react";
import { useWorldEvents } from "../../context/WorldEventsContext";

interface WorldEventNotificationProps {
  onClose: () => void;
}

export function WorldEventNotification({ onClose }: WorldEventNotificationProps) {
  const { getActiveEventNotification, activeEvents } = useWorldEvents();
  const [notification, setNotification] = useState<string | null>(null);
  const [isVisible, setIsVisible] = useState(false);

  useEffect(() => {
    if (activeEvents.length > 0) {
      const newNotification = getActiveEventNotification();
      if (newNotification && newNotification !== notification) {
        setNotification(newNotification);
        setIsVisible(true);
      }
    }
  }, [activeEvents, getActiveEventNotification, notification]);

  if (!isVisible || !notification) return null;

  return (
    <div className="fixed top-32 left-1/2 transform -translate-x-1/2 z-50">
      <div className="bg-[#0a1a0a] border-2 border-green-500 rounded-xl p-4 max-w-md mx-4 shadow-2xl animate-bounce">
        <div className="flex items-start gap-3">
          <div className="text-3xl">🌍</div>
          <div className="flex-1">
            <h3 className="text-green-400 font-bold text-sm mb-1">WORLD EVENT TRIGGERED</h3>
            <p className="text-white/90 text-xs whitespace-pre-line">{notification}</p>
          </div>
          <button
            onClick={() => {
              setIsVisible(false);
              onClose();
            }}
            className="text-white/50 hover:text-white text-xl leading-none"
          >
            ×
          </button>
        </div>
      </div>
    </div>
  );
}
