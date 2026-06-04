import { useEffect, useState } from "react";
import { useOfflineSimulation } from "../../context/OfflineSimulationContext";

interface OfflineReportProps {
  onClose: () => void;
}

export function OfflineReport({ onClose }: OfflineReportProps) {
  const { hasUnprocessedOfflineTime, offlineSession, getOfflineReport, clearOfflineSession } = useOfflineSimulation();
  const [isVisible, setIsVisible] = useState(false);
  const [report, setReport] = useState("");

  useEffect(() => {
    if (hasUnprocessedOfflineTime && offlineSession) {
      setReport(getOfflineReport());
      setIsVisible(true);
    }
  }, [hasUnprocessedOfflineTime, offlineSession, getOfflineReport]);

  const handleClose = () => {
    setIsVisible(false);
    clearOfflineSession();
    onClose();
  };

  if (!isVisible) return null;

  return (
    <div className="fixed inset-0 flex items-center justify-center z-50 bg-black/50">
      <div className="bg-[#1a1a2e] border-2 border-blue-500 rounded-2xl p-6 max-w-md mx-4 shadow-2xl max-h-[80vh] overflow-y-auto">
        <div className="text-center">
          <div className="text-4xl mb-3">⏰</div>
          <h3 className="text-blue-300 font-bold text-lg mb-4">Offline Progress Report</h3>
          <pre className="text-white/90 text-xs text-left whitespace-pre-wrap bg-black/30 p-4 rounded-lg mb-4">
            {report}
          </pre>
          <button
            onClick={handleClose}
            className="px-6 py-2 rounded-xl bg-blue-700 text-white font-bold text-sm hover:bg-blue-600 transition-colors"
          >
            Claim Rewards
          </button>
        </div>
      </div>
    </div>
  );
}
