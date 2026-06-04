import { createContext, useContext, useState, useCallback, useEffect, ReactNode } from "react";
import { useAuth } from "./AuthContext";
import type { RealityShift } from "../systems/phase3/realityShift";
import {
  generateDailyRealityShift,
  isRealityShiftActive,
  applyRealityShiftModifier,
  generateRealityShiftNotification,
  getRealityShiftRemainingDuration,
} from "../systems/phase3/realityShift";

interface RealityShiftContextValue {
  currentShift: RealityShift | null;
  isShiftActive: boolean;
  remainingDuration: number;
  generateNewShift: () => void;
  applyModifier: (baseValue: number, target: string) => number;
  getNotification: () => string;
}

const RealityShiftContext = createContext<RealityShiftContextValue | null>(null);

export function RealityShiftProvider({ children }: { children: ReactNode }) {
  const { playerStats, updatePlayerStats } = useAuth();
  const [currentShift, setCurrentShift] = useState<RealityShift | null>(null);
  const [isReady, setIsReady] = useState(false);

  // Generate daily shift on mount
  useEffect(() => {
    try {
      if (playerStats?.lastLoginDate) {
        const today = new Date().toDateString();
        const lastLogin = new Date(playerStats.lastLoginDate).toDateString();
        
        // Generate new shift if it's a new day
        if (today !== lastLogin) {
          const newShift = generateDailyRealityShift();
          setCurrentShift(newShift);
        }
      }
      setIsReady(true);
    } catch (error) {
      console.error("Failed to generate reality shift:", error);
      setIsReady(true); // Still mark as ready to prevent blocking
    }
  }, [playerStats?.lastLoginDate]);

  const generateNewShift = useCallback(() => {
    const newShift = generateDailyRealityShift();
    setCurrentShift(newShift);
  }, []);

  const applyModifier = useCallback((baseValue: number, target: string): number => {
    return applyRealityShiftModifier(baseValue, target, currentShift);
  }, [currentShift]);

  const getNotification = useCallback((): string => {
    if (!currentShift) return "";
    return generateRealityShiftNotification(currentShift);
  }, [currentShift]);

  const isShiftActive = currentShift ? isRealityShiftActive(currentShift) : false;
  const remainingDuration = currentShift ? getRealityShiftRemainingDuration(currentShift) : 0;

  return (
    <RealityShiftContext.Provider
      value={{
        currentShift,
        isShiftActive,
        remainingDuration,
        generateNewShift,
        applyModifier,
        getNotification,
      }}
    >
      {children}
    </RealityShiftContext.Provider>
  );
}

export function useRealityShift() {
  const ctx = useContext(RealityShiftContext);
  if (!ctx) throw new Error("useRealityShift must be used inside RealityShiftProvider");
  return ctx;
}
