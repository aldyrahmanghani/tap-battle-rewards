import { createContext, useContext, useState, useCallback, useEffect, ReactNode } from "react";
import { useAuth } from "./AuthContext";
import type { OfflineSession } from "../systems/phase3/offlineSimulation";
import { simulateOfflineSession, generateOfflineReport } from "../systems/phase3/offlineSimulation";

interface OfflineSimulationContextValue {
  offlineSession: OfflineSession | null;
  hasUnprocessedOfflineTime: boolean;
  processOfflineTime: (startTime: number, endTime: number) => void;
  getOfflineReport: () => string;
  clearOfflineSession: () => void;
}

const OfflineSimulationContext = createContext<OfflineSimulationContextValue | null>(null);

export function OfflineSimulationProvider({ children }: { children: ReactNode }) {
  const { playerStats, updatePlayerStats } = useAuth();
  const [offlineSession, setOfflineSession] = useState<OfflineSession | null>(null);
  const [hasUnprocessedOfflineTime, setHasUnprocessedOfflineTime] = useState(false);
  const [isReady, setIsReady] = useState(false);

  // Check for offline time on mount
  useEffect(() => {
    try {
      if (playerStats?.lastLoginDate) {
        const lastLogin = new Date(playerStats.lastLoginDate).getTime();
        const now = Date.now();
        const offlineDuration = now - lastLogin;
        
        // If offline for more than 1 hour, trigger offline simulation
        if (offlineDuration > 3600000) {
          setHasUnprocessedOfflineTime(true);
        }
      }
      setIsReady(true);
    } catch (error) {
      console.error("Failed to check offline time:", error);
      setIsReady(true); // Still mark as ready to prevent blocking
    }
  }, [playerStats?.lastLoginDate]);

  const processOfflineTime = useCallback((startTime: number, endTime: number) => {
    if (!playerStats) return;
    
    const petLevel = playerStats.pet?.level || 0;
    const petId = playerStats.pet?.id || "default";
    
    const session = simulateOfflineSession(startTime, endTime, petLevel, petId);
    setOfflineSession(session);
    setHasUnprocessedOfflineTime(false);
    
    // Apply rewards to player stats
    let totalGoldReward = 0;
    for (const reward of session.rewards) {
      if (reward.type === "gold") {
        totalGoldReward += reward.amount;
      }
    }
    
    if (totalGoldReward > 0) {
      updatePlayerStats({
        coins: (playerStats.coins || 0) + totalGoldReward,
      });
    }
  }, [playerStats, updatePlayerStats]);

  const getOfflineReport = useCallback((): string => {
    if (!offlineSession) return "No offline session data available.";
    return generateOfflineReport(offlineSession);
  }, [offlineSession]);

  const clearOfflineSession = useCallback(() => {
    setOfflineSession(null);
  }, []);

  return (
    <OfflineSimulationContext.Provider
      value={{
        offlineSession,
        hasUnprocessedOfflineTime,
        processOfflineTime,
        getOfflineReport,
        clearOfflineSession,
      }}
    >
      {children}
    </OfflineSimulationContext.Provider>
  );
}

export function useOfflineSimulation() {
  const ctx = useContext(OfflineSimulationContext);
  if (!ctx) throw new Error("useOfflineSimulation must be used inside OfflineSimulationProvider");
  return ctx;
}
