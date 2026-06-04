import { createContext, useContext, useState, useCallback, useEffect, ReactNode } from "react";
import type { MonsterMemory } from "../types";
import { useAuth } from "./AuthContext";
import {
  createInitialMonsterMemory,
  recordEncounter,
  recordDefeat,
  checkAdaptation,
  applyAdaptation,
  generateMonsterDialog,
  generateAdaptationNotification,
  setAsNemesis,
  updateNemesis,
  getMonsterDisplayName as getMonsterDisplayNameFromMemory,
  calculateAdaptationModifier,
} from "../systems/phase3/monsterMemory";

interface MonsterMemoryContextValue {
  monsterMemories: Record<string, MonsterMemory>;
  getMonsterMemory: (speciesId: string) => MonsterMemory;
  recordMonsterEncounter: (speciesId: string, damageDealt?: number) => void;
  recordMonsterDefeat: (
    speciesId: string,
    damageType: string,
    timeToKill: number,
    isSpamClick: boolean
  ) => void;
  getMonsterDialog: (speciesId: string, playerName: string) => string;
  getMonsterDisplayName: (speciesId: string) => string;
  getDamageModifier: (speciesId: string, damageType: string, isSpamClick: boolean) => number;
  setMonsterAsNemesis: (speciesId: string) => void;
  updateNemesisStatus: (speciesId: string, defeated: boolean) => void;
}

const MonsterMemoryContext = createContext<MonsterMemoryContextValue | null>(null);

export function MonsterMemoryProvider({ children }: { children: ReactNode }) {
  const { playerStats, updateMonsterMemory } = useAuth();
  const [monsterMemories, setMonsterMemories] = useState<Record<string, MonsterMemory>>({});
  const [syncPending, setSyncPending] = useState(false);
  const [isReady, setIsReady] = useState(false);

  // Load monster memories from player stats on mount
  useEffect(() => {
    try {
      if (playerStats?.monsterMemory) {
        setMonsterMemories(playerStats.monsterMemory);
      }
      setIsReady(true);
    } catch (error) {
      console.error("Failed to load monster memories:", error);
      setIsReady(true); // Still mark as ready to prevent blocking
    }
  }, [playerStats?.monsterMemory]);

  // Sync to Firestore when memories change
  useEffect(() => {
    if (!isReady) return;
    if (syncPending && Object.keys(monsterMemories).length !== 0) {
      const syncTimeout = setTimeout(async () => {
        for (const [speciesId, memory] of Object.entries(monsterMemories)) {
          try {
            await updateMonsterMemory(speciesId, memory);
          } catch (error) {
            console.error("Failed to sync monster memory:", error);
            // Continue with other memories even if one fails
          }
        }
        setSyncPending(false);
      }, 1000); // Debounce sync
      return () => clearTimeout(syncTimeout);
    }
    return undefined;
  }, [syncPending, monsterMemories, updateMonsterMemory, isReady]);

  const getMonsterMemory = useCallback((speciesId: string): MonsterMemory => {
    if (!monsterMemories[speciesId]) {
      return createInitialMonsterMemory(speciesId);
    }
    return monsterMemories[speciesId];
  }, [monsterMemories]);

  const recordMonsterEncounter = useCallback((speciesId: string, damageDealt: number = 0) => {
    setMonsterMemories(prev => {
      const memory = prev[speciesId] || createInitialMonsterMemory(speciesId);
      const updated = recordEncounter(memory, damageDealt);
      setSyncPending(true);
      return { ...prev, [speciesId]: updated };
    });
  }, []);

  const recordMonsterDefeat = useCallback((
    speciesId: string,
    damageType: string,
    timeToKill: number,
    isSpamClick: boolean
  ) => {
    setMonsterMemories(prev => {
      const memory = prev[speciesId] || createInitialMonsterMemory(speciesId);
      let updated = recordDefeat(memory, damageType, timeToKill, isSpamClick);
      
      // Check for adaptation
      const adaptation = checkAdaptation(updated);
      if (adaptation) {
        updated = applyAdaptation(updated, adaptation);
        // TODO: Show adaptation notification to player
        console.log(generateAdaptationNotification(updated, adaptation));
      }
      
      setSyncPending(true);
      return { ...prev, [speciesId]: updated };
    });
  }, []);

  const getMonsterDialog = useCallback((speciesId: string, playerName: string): string => {
    const memory = getMonsterMemory(speciesId);
    return generateMonsterDialog(memory, playerName);
  }, [getMonsterMemory]);

  const getMonsterDisplayName = useCallback((speciesId: string): string => {
    const memory = getMonsterMemory(speciesId);
    return getMonsterDisplayNameFromMemory(memory);
  }, [getMonsterMemory]);

  const getDamageModifier = useCallback((
    speciesId: string,
    damageType: string,
    isSpamClick: boolean
  ): number => {
    const memory = getMonsterMemory(speciesId);
    return calculateAdaptationModifier(memory, damageType, isSpamClick);
  }, [getMonsterMemory]);

  const setMonsterAsNemesis = useCallback((speciesId: string) => {
    setMonsterMemories(prev => {
      const memory = prev[speciesId] || createInitialMonsterMemory(speciesId);
      const updated = setAsNemesis(memory);
      setSyncPending(true);
      return { ...prev, [speciesId]: updated };
    });
  }, []);

  const updateNemesisStatus = useCallback((speciesId: string, defeated: boolean) => {
    setMonsterMemories(prev => {
      const memory = prev[speciesId];
      if (!memory) return prev;
      const updated = updateNemesis(memory, defeated);
      setSyncPending(true);
      return { ...prev, [speciesId]: updated };
    });
  }, []);

  return (
    <MonsterMemoryContext.Provider
      value={{
        monsterMemories,
        getMonsterMemory,
        recordMonsterEncounter,
        recordMonsterDefeat,
        getMonsterDialog,
        getMonsterDisplayName,
        getDamageModifier,
        setMonsterAsNemesis,
        updateNemesisStatus,
      }}
    >
      {children}
    </MonsterMemoryContext.Provider>
  );
}

export function useMonsterMemory() {
  const ctx = useContext(MonsterMemoryContext);
  if (!ctx) throw new Error("useMonsterMemory must be used inside MonsterMemoryProvider");
  return ctx;
}
