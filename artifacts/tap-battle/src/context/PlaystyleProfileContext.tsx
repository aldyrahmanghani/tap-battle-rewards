import { createContext, useContext, useState, useCallback, useEffect, ReactNode } from "react";
import type { PlaystyleProfile } from "../types";
import { useAuth } from "./AuthContext";
import {
  createInitialPlaystyleProfile,
  recordKill,
  recordChestOpen,
  recordSkillUsage,
  recordPlayTime,
  recordOfflineTime,
  recordCriticalHit,
  recordSkip,
  updatePlaystyleClassification,
  generatePlaystyleAnnouncement,
  applyAdjustment,
  updateSpeciesAffinity,
  getAffinityDescription,
} from "../systems/phase3/playstyleProfile";

interface PlaystyleProfileContextValue {
  profile: PlaystyleProfile;
  recordKill: (isBoss: boolean, timeSinceLastKill: number, damageSource: "tap" | "pet" | "skill") => void;
  recordChestOpen: () => void;
  recordSkillUsage: (skillId: string) => void;
  recordPlayTime: (seconds: number) => void;
  recordOfflineTime: (seconds: number) => void;
  recordCriticalHit: () => void;
  recordSkip: () => void;
  updateClassification: () => void;
  getAnnouncement: (playerName: string) => string;
  applyAdjustment: (adjustmentType: string, baseValue: number) => number;
  updateSpeciesAffinity: (speciesId: string, delta: number) => void;
  getAffinityDescription: (speciesId: string) => string;
}

const PlaystyleProfileContext = createContext<PlaystyleProfileContextValue | null>(null);

export function PlaystyleProfileProvider({ children }: { children: ReactNode }) {
  const { playerStats, updatePlaystyleProfile } = useAuth();
  const [profile, setProfile] = useState<PlaystyleProfile>(createInitialPlaystyleProfile());
  const [syncPending, setSyncPending] = useState(false);
  const [isReady, setIsReady] = useState(false);

  // Load profile from player stats on mount
  useEffect(() => {
    try {
      if (playerStats?.playstyleProfile) {
        setProfile(playerStats.playstyleProfile);
      }
      setIsReady(true);
    } catch (error) {
      console.error("Failed to load playstyle profile:", error);
      setIsReady(true); // Still mark as ready to prevent blocking
    }
  }, [playerStats?.playstyleProfile]);

  // Sync to Firestore when profile changes
  useEffect(() => {
    if (!isReady) return;
    if (syncPending) {
      const syncTimeout = setTimeout(async () => {
        try {
          await updatePlaystyleProfile(profile);
        } catch (error) {
          console.error("Failed to sync playstyle profile:", error);
          // Continue with local state even if sync fails
        }
        setSyncPending(false);
      }, 1000); // Debounce sync
      return () => clearTimeout(syncTimeout);
    }
    return undefined;
  }, [syncPending, profile, updatePlaystyleProfile, isReady]);

  const recordKillHandler = useCallback((
    isBoss: boolean,
    timeSinceLastKill: number,
    damageSource: "tap" | "pet" | "skill"
  ) => {
    setProfile(prev => {
      const updated = recordKill(prev, isBoss, timeSinceLastKill, damageSource);
      setSyncPending(true);
      return updated;
    });
  }, []);

  const recordChestOpenHandler = useCallback(() => {
    setProfile(prev => {
      const updated = recordChestOpen(prev);
      setSyncPending(true);
      return updated;
    });
  }, []);

  const recordSkillUsageHandler = useCallback((skillId: string) => {
    setProfile(prev => {
      const updated = recordSkillUsage(prev, skillId);
      setSyncPending(true);
      return updated;
    });
  }, []);

  const recordPlayTimeHandler = useCallback((seconds: number) => {
    setProfile(prev => {
      const updated = recordPlayTime(prev, seconds);
      setSyncPending(true);
      return updated;
    });
  }, []);

  const recordOfflineTimeHandler = useCallback((seconds: number) => {
    setProfile(prev => {
      const updated = recordOfflineTime(prev, seconds);
      setSyncPending(true);
      return updated;
    });
  }, []);

  const recordCriticalHitHandler = useCallback(() => {
    setProfile(prev => {
      const updated = recordCriticalHit(prev);
      setSyncPending(true);
      return updated;
    });
  }, []);

  const recordSkipHandler = useCallback(() => {
    setProfile(prev => {
      const updated = recordSkip(prev);
      setSyncPending(true);
      return updated;
    });
  }, []);

  const updateClassificationHandler = useCallback(() => {
    setProfile(prev => {
      const updated = updatePlaystyleClassification(prev);
      setSyncPending(true);
      return updated;
    });
  }, []);

  const getAnnouncementHandler = useCallback((playerName: string): string => {
    return generatePlaystyleAnnouncement(profile, playerName);
  }, [profile]);

  const applyAdjustmentHandler = useCallback((adjustmentType: string, baseValue: number): number => {
    return applyAdjustment(profile, adjustmentType, baseValue);
  }, [profile]);

  const updateSpeciesAffinityHandler = useCallback((speciesId: string, delta: number) => {
    setProfile(prev => {
      const updated = updateSpeciesAffinity(prev, speciesId, delta);
      setSyncPending(true);
      return updated;
    });
  }, []);

  const getAffinityDescriptionHandler = useCallback((speciesId: string): string => {
    return getAffinityDescription(profile, speciesId);
  }, [profile]);

  return (
    <PlaystyleProfileContext.Provider
      value={{
        profile,
        recordKill: recordKillHandler,
        recordChestOpen: recordChestOpenHandler,
        recordSkillUsage: recordSkillUsageHandler,
        recordPlayTime: recordPlayTimeHandler,
        recordOfflineTime: recordOfflineTimeHandler,
        recordCriticalHit: recordCriticalHitHandler,
        recordSkip: recordSkipHandler,
        updateClassification: updateClassificationHandler,
        getAnnouncement: getAnnouncementHandler,
        applyAdjustment: applyAdjustmentHandler,
        updateSpeciesAffinity: updateSpeciesAffinityHandler,
        getAffinityDescription: getAffinityDescriptionHandler,
      }}
    >
      {children}
    </PlaystyleProfileContext.Provider>
  );
}

export function usePlaystyleProfile() {
  const ctx = useContext(PlaystyleProfileContext);
  if (!ctx) throw new Error("usePlaystyleProfile must be used inside PlaystyleProfileProvider");
  return ctx;
}
