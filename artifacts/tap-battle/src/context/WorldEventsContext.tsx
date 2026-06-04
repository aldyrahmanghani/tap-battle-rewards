import { createContext, useContext, useState, useCallback, useEffect, ReactNode } from "react";
import { useAuth } from "./AuthContext";
import type {
  EcologicalState,
  WorldEvent,
} from "../systems/phase3/worldEvents";
import {
  createInitialEcologicalState,
  checkEventTriggers,
  updateSpeciesPopulation,
  applyWorldEventEffect,
  generateWorldEventNotification,
  isEventExpired,
  resolveEvent,
} from "../systems/phase3/worldEvents";

interface WorldEventsContextValue {
  ecologicalState: EcologicalState;
  activeEvents: WorldEvent[];
  eventHistory: WorldEvent[];
  recordSpeciesKill: (speciesId: string) => void;
  checkForEvents: () => WorldEvent | null;
  applyEventEffect: (baseValue: number, target: string) => number;
  resolveEventById: (eventId: string) => void;
  getActiveEventNotification: () => string | null;
}

const WorldEventsContext = createContext<WorldEventsContextValue | null>(null);

export function WorldEventsProvider({ children }: { children: ReactNode }) {
  const { playerStats, updatePlayerStats } = useAuth();
  const [ecologicalState, setEcologicalState] = useState<EcologicalState>(createInitialEcologicalState());
  const [activeEvents, setActiveEvents] = useState<WorldEvent[]>([]);
  const [eventHistory, setEventHistory] = useState<WorldEvent[]>([]);
  const [syncPending, setSyncPending] = useState(false);
  const [isReady, setIsReady] = useState(false);

  // Load ecological state and events from player stats on mount
  useEffect(() => {
    try {
      // Load from player stats if available
      // This will be implemented when we add worldMemory to PlayerStats
      setIsReady(true);
    } catch (error) {
      console.error("Failed to load world events state:", error);
      setIsReady(true); // Still mark as ready to prevent blocking
    }
  }, []);

  // Sync to Firestore when state changes
  useEffect(() => {
    if (!isReady) return;
    if (syncPending) {
      const syncTimeout = setTimeout(async () => {
        try {
          // Save ecological state and events to player stats
          // This will be implemented when we add worldMemory to PlayerStats
          setSyncPending(false);
        } catch (error) {
          console.error("Failed to sync world events:", error);
          // Continue with local state even if sync fails
        }
      }, 1000); // Debounce sync
      return () => clearTimeout(syncTimeout);
    }
    return undefined;
  }, [syncPending, ecologicalState, activeEvents, updatePlayerStats, isReady]);

  // Check for expired events periodically
  useEffect(() => {
    const interval = setInterval(() => {
      setActiveEvents(prev => {
        const updated = prev.filter(event => !isEventExpired(event));
        if (updated.length !== prev.length) {
          setSyncPending(true);
        }
        return updated;
      });
    }, 60000); // Check every minute
    return () => clearInterval(interval);
  }, []);

  const recordSpeciesKill = useCallback((speciesId: string) => {
    setEcologicalState(prev => {
      const updated = updateSpeciesPopulation(prev, speciesId, 1);
      setSyncPending(true);
      return updated;
    });
  }, []);

  const checkForEvents = useCallback((): WorldEvent | null => {
    if (!playerStats) return null;
    
    const event = checkEventTriggers(ecologicalState, playerStats);
    if (event) {
      setActiveEvents(prev => [...prev, event]);
      setEventHistory(prev => [...prev, event]);
      setSyncPending(true);
    }
    return event;
  }, [ecologicalState, playerStats]);

  const applyEventEffect = useCallback((baseValue: number, target: string): number => {
    return applyWorldEventEffect(baseValue, target, activeEvents);
  }, [activeEvents]);

  const resolveEventById = useCallback((eventId: string) => {
    setActiveEvents(prev => {
      const updated = prev.map(event => 
        event.id === eventId ? resolveEvent(event) : event
      );
      setSyncPending(true);
      return updated;
    });
  }, []);

  const getActiveEventNotification = useCallback((): string | null => {
    if (activeEvents.length === 0) return null;
    const latestEvent = activeEvents[activeEvents.length - 1];
    return generateWorldEventNotification(latestEvent);
  }, [activeEvents]);

  return (
    <WorldEventsContext.Provider
      value={{
        ecologicalState,
        activeEvents,
        eventHistory,
        recordSpeciesKill,
        checkForEvents,
        applyEventEffect,
        resolveEventById,
        getActiveEventNotification,
      }}
    >
      {children}
    </WorldEventsContext.Provider>
  );
}

export function useWorldEvents() {
  const ctx = useContext(WorldEventsContext);
  if (!ctx) throw new Error("useWorldEvents must be used inside WorldEventsProvider");
  return ctx;
}
