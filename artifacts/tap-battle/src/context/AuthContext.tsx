import { createContext, useContext, useEffect, useState, ReactNode } from "react";
import {
  User,
  signInWithPopup,
  signOut as firebaseSignOut,
  onAuthStateChanged,
} from "firebase/auth";
import { doc, getDoc, setDoc, serverTimestamp } from "firebase/firestore";
import { auth, db, googleProvider, firebaseConfigured } from "../firebase/config";
import { generateDeviceFingerprint } from "../utils/fingerprint";
import { getTodayDateString } from "../data/missions";
import { migrateUpgrades, createDefaultUpgrades } from "../data/upgrades";
import type { PlayerStats, UpgradeState, PetState, MonsterMemory, PlaystyleProfile } from "../types";

interface AuthContextValue {
  user: User | null;
  playerStats: PlayerStats | null;
  loading: boolean;
  signInWithGoogle: () => Promise<void>;
  signOut: () => Promise<void>;
  updatePlayerStats: (updates: Partial<PlayerStats>) => Promise<void>;
  refreshPlayerStats: () => Promise<void>;
  updateMonsterMemory: (speciesId: string, memory: MonsterMemory) => Promise<void>;
  updatePlaystyleProfile: (profile: PlaystyleProfile) => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [playerStats, setPlayerStats] = useState<PlayerStats | null>(null);
  const [loading, setLoading] = useState(firebaseConfigured);
  const [initError, setInitError] = useState<Error | null>(null);

  useEffect(() => {
    if (!firebaseConfigured) {
      setLoading(false);
      return;
    }

    let timeoutId: NodeJS.Timeout;
    let unsub: (() => void) | null = null;

    // Set a timeout for Firebase initialization
    timeoutId = setTimeout(() => {
      console.warn("Firebase initialization timeout - entering offline mode");
      setInitError(new Error("Connection timeout - running in offline mode"));
      setLoading(false);
    }, 10000); // 10 second timeout

    try {
      unsub = onAuthStateChanged(auth, async (u) => {
        clearTimeout(timeoutId);
        setUser(u);
        try {
          if (u) {
            await loadOrCreatePlayerStats(u);
          } else {
            setPlayerStats(null);
          }
        } catch (err) {
          console.error("Failed to load player stats:", err);
          setPlayerStats(null);
          // Don't set initError here - allow app to continue in offline mode
        } finally {
          setLoading(false);
        }
      });
    } catch (error) {
      console.error("Firebase auth initialization error:", error);
      clearTimeout(timeoutId);
      setInitError(error as Error);
      setLoading(false);
    }

    return () => {
      clearTimeout(timeoutId);
      if (unsub) unsub();
    };
  }, []);

  async function loadOrCreatePlayerStats(u: User) {
    const ref = doc(db, "players", u.uid);
    let snap;
    try {
      snap = await getDoc(ref);
    } catch {
      return;
    }
    const today = getTodayDateString();
    const fingerprint = generateDeviceFingerprint();

    if (snap.exists()) {
      const data = snap.data() as PlayerStats;
      // Handle daily login
      if (data.lastLoginDate !== today) {
        const streak = isConsecutiveDay(data.lastLoginDate, today)
          ? (data.loginStreak || 0) + 1
          : 1;
        const updates: Partial<PlayerStats> = {
          lastLoginDate: today,
          loginStreak: streak,
          dailyCoinsEarned: 0,
          dailyCoinDate: today,
        };
        await setDoc(ref, { ...data, ...updates, updatedAt: serverTimestamp() }, { merge: true });
        setPlayerStats({ ...data, ...updates });
      } else {
        setPlayerStats(data);
      }
    } else {
      const newStats: PlayerStats = {
        uid: u.uid,
        displayName: u.displayName ?? "Player",
        photoURL: u.photoURL,
        email: u.email,
        level: 1,
        score: 0,
        coins: 0,
        monstersDefeated: 0,
        bossesDefeated: 0,
        chestsOpened: 0,
        totalPlayTime: 0,
        lastLoginDate: today,
        loginStreak: 1,
        loginStreakDay: 0,
        lastSpinDate: null,
        lastWithdrawDate: null,
        dailyCoinsEarned: 0,
        dailyCoinDate: today,
        adsWatched: 0,
        lastGiftDate: null,
        giftStreak: 0,
        deviceFingerprint: fingerprint,
        createdAt: Date.now(),
        isAdmin: false,
        // Initialize game state
        upgrades: createDefaultUpgrades(),
        currentLevel: 1,
        boosters: [],
        dailyMissions: [],
        missionDate: today,
        pet: { id: "default", level: 0, unlocked: true },
        skillCooldowns: {},
        // Initialize advanced systems
        monsterMemory: {},
        playstyleProfile: {
          primaryType: "balanced",
          metrics: {
            totalKills: 0,
            totalBossKills: 0,
            totalChestsOpened: 0,
            totalPlayTime: 0,
            avgTimeBetweenKills: 0,
            skillUsageFrequency: {},
            petUsageRatio: 0,
            criticalHitRate: 0,
            skipRate: 0,
            offlineTime: 0,
            sessionCount: 0,
          },
          affinities: {},
          worldAdjustments: [],
          detectedAt: Date.now(),
          lastUpdated: Date.now(),
        },
      };
      await setDoc(ref, { ...newStats, createdAt: serverTimestamp() });
      setPlayerStats(newStats);
    }
  }

  function isConsecutiveDay(lastDate: string, today: string): boolean {
    const last = new Date(lastDate);
    const now = new Date(today);
    const diff = (now.getTime() - last.getTime()) / (1000 * 60 * 60 * 24);
    return diff <= 1.5 && diff >= 0.5;
  }

  async function signInWithGoogle() {
    await signInWithPopup(auth, googleProvider);
  }

  async function signOut() {
    await firebaseSignOut(auth);
    setPlayerStats(null);
  }

  async function updatePlayerStats(updates: Partial<PlayerStats>) {
    if (!user) return;
    const ref = doc(db, "players", user.uid);
    await setDoc(ref, { ...updates, updatedAt: serverTimestamp() }, { merge: true });
    setPlayerStats((prev) => (prev ? { ...prev, ...updates } : null));
  }

  async function refreshPlayerStats() {
    if (!user) return;
    const ref = doc(db, "players", user.uid);
    const snap = await getDoc(ref);
    if (snap.exists()) {
      setPlayerStats(snap.data() as PlayerStats);
    }
  }

  async function updateMonsterMemory(speciesId: string, memory: MonsterMemory) {
    if (!user || !playerStats) return;
    const updatedMemories = { ...playerStats.monsterMemory, [speciesId]: memory };
    await updatePlayerStats({ monsterMemory: updatedMemories });
  }

  async function updatePlaystyleProfile(profile: PlaystyleProfile) {
    if (!user) return;
    await updatePlayerStats({ playstyleProfile: profile });
  }

  return (
    <AuthContext.Provider
      value={{
        user,
        playerStats,
        loading,
        signInWithGoogle,
        signOut,
        updatePlayerStats,
        refreshPlayerStats,
        updateMonsterMemory,
        updatePlaystyleProfile,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used inside AuthProvider");
  return ctx;
}
