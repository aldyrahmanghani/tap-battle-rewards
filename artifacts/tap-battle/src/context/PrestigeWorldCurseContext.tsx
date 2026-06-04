import { createContext, useContext, useState, useCallback, useEffect, ReactNode } from "react";
import { useAuth } from "./AuthContext";
import type { PrestigeChoice, WorldCurse, PrestigeState } from "../systems/phase3/prestigeWorldCurse";
import {
  getPrestigeChoices,
  calculatePrestigeBonus,
  calculateCursePenalty,
  triggerWorldCurse,
  isCurseActive,
  applyCurseModifier as applyCurseModifierFn,
  generatePrestigeConfirmation,
  generateCurseNotification,
} from "../systems/phase3/prestigeWorldCurse";

interface PrestigeWorldCurseContextValue {
  prestigeState: PrestigeState;
  prestigeChoices: PrestigeChoice[];
  activeCurses: WorldCurse[];
  performPrestige: (choiceId: string) => void;
  applyPrestigeBonus: (baseValue: number, choiceId: string) => number;
  applyCurseModifier: (baseValue: number, target: string) => number;
  getPrestigeConfirmation: (choiceId: string) => string;
  getCurseNotification: (curse: WorldCurse) => string;
}

const PrestigeWorldCurseContext = createContext<PrestigeWorldCurseContextValue | null>(null);

export function PrestigeWorldCurseProvider({ children }: { children: ReactNode }) {
  const { playerStats, updatePlayerStats } = useAuth();
  const [prestigeState, setPrestigeState] = useState<PrestigeState>({
    level: 0,
    totalPrestiges: 0,
    activeCurses: [],
    lastPrestigeTime: 0,
  });
  const [isReady, setIsReady] = useState(false);

  // Load prestige state from player stats
  useEffect(() => {
    try {
      // Load from player stats if available
      // This will be implemented when we add prestigeState to PlayerStats
      setIsReady(true);
    } catch (error) {
      console.error("Failed to load prestige state:", error);
      setIsReady(true); // Still mark as ready to prevent blocking
    }
  }, []);

  const performPrestige = useCallback((choiceId: string) => {
    if (!playerStats) return;

    const newLevel = prestigeState.level + 1;
    const curse = triggerWorldCurse(newLevel);

    const newState: PrestigeState = {
      level: newLevel,
      totalPrestiges: prestigeState.totalPrestiges + 1,
      activeCurses: curse ? [...prestigeState.activeCurses, curse] : prestigeState.activeCurses,
      lastPrestigeTime: Date.now(),
    };

    setPrestigeState(newState);

    // Reset player stats (except prestige-related data)
    const resetStats = {
      ...playerStats,
      level: 1,
      score: 0,
      coins: 0,
      monstersDefeated: 0,
      bossesDefeated: 0,
      chestsOpened: 0,
      prestigeState: newState,
    };

    updatePlayerStats(resetStats);
  }, [playerStats, prestigeState, updatePlayerStats]);

  const applyPrestigeBonus = useCallback((baseValue: number, choiceId: string): number => {
    const bonus = calculatePrestigeBonus(choiceId, prestigeState.level);
    return baseValue * (1 + bonus);
  }, [prestigeState.level]);

  const applyCurseModifier = useCallback((baseValue: number, target: string): number => {
    return applyCurseModifierFn(baseValue, target, prestigeState.activeCurses);
  }, [prestigeState.activeCurses]);

  const getPrestigeConfirmation = useCallback((choiceId: string): string => {
    const choice = getPrestigeChoices().find(c => c.id === choiceId);
    if (!choice) return "";
    return generatePrestigeConfirmation(choice);
  }, []);

  const getCurseNotification = useCallback((curse: WorldCurse): string => {
    return generateCurseNotification(curse);
  }, []);

  // Clean up expired curses periodically
  useEffect(() => {
    const interval = setInterval(() => {
      setPrestigeState(prev => ({
        ...prev,
        activeCurses: prev.activeCurses.filter(curse => isCurseActive(curse)),
      }));
    }, 60000); // Check every minute
    return () => clearInterval(interval);
  }, []);

  return (
    <PrestigeWorldCurseContext.Provider
      value={{
        prestigeState,
        prestigeChoices: getPrestigeChoices(),
        activeCurses: prestigeState.activeCurses,
        performPrestige,
        applyPrestigeBonus,
        applyCurseModifier,
        getPrestigeConfirmation,
        getCurseNotification,
      }}
    >
      {children}
    </PrestigeWorldCurseContext.Provider>
  );
}

export function usePrestigeWorldCurse() {
  const ctx = useContext(PrestigeWorldCurseContext);
  if (!ctx) throw new Error("usePrestigeWorldCurse must be used inside PrestigeWorldCurseProvider");
  return ctx;
}
