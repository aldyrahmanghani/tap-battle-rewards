import {
  createContext,
  useContext,
  useReducer,
  useEffect,
  useCallback,
  useRef,
  ReactNode,
} from "react";
import { doc, setDoc, serverTimestamp } from "firebase/firestore";
import { db } from "../firebase/config";
import { useAuth } from "./AuthContext";
import type {
  GameState,
  DamageFloat,
  UpgradeState,
  ActiveBooster,
  PendingChest,
  DailyMission,
  PlayerStats,
  DamageType,
  AdType,
} from "../types";
import { getMonsterForLevel } from "../data/monsters";
import { UPGRADE_DEFINITIONS, getUpgradeCost } from "../data/upgrades";
import { rollChestRarity, generateChestReward } from "../data/chests";
import { generateDailyMissions, getTodayDateString } from "../data/missions";
import {
  addBooster,
  calcTapDamage,
  calcAutoDamage,
  calcMonsterHp,
  calcScoreReward,
  filterExpiredBoosters,
  formatNumber,
} from "../utils/gameFormulas";
import { saveToLocalStorage, loadFromLocalStorage } from "../utils/storage";
import { AD_REWARDS } from "../components/game/AdModal";

// ─── Anti-cheat constants ──────────────────────────────────
const MAX_TAPS_PER_SECOND = 15;
const AUTO_CLICKER_STD_DEV_THRESHOLD = 12; // ms
const AUTO_CLICKER_MIN_SAMPLES = 10;
const THROTTLE_RESET_MS = 2000;

// ─── Action Types ──────────────────────────────────────────
type GameAction =
  | { type: "TAP"; x: number; y: number }
  | { type: "NEXT_MONSTER" }
  | { type: "UPGRADE"; id: keyof UpgradeState }
  | { type: "CLAIM_CHEST" }
  | { type: "DISMISS_CHEST" }
  | { type: "CLAIM_LUCKY_CHEST" }
  | { type: "DISMISS_LUCKY_CHEST" }
  | { type: "DISMISS_BOSS_WARNING" }
  | { type: "REMOVE_FLOAT"; id: string }
  | { type: "TICK_AUTO" }
  | { type: "UPDATE_MISSIONS"; missions: DailyMission[] }
  | { type: "CLAIM_MISSION"; id: string }
  | { type: "CLAIM_CHEST_REWARD"; chest: PendingChest }
  | { type: "ADD_BOOSTER"; booster: ActiveBooster }
  | { type: "ADD_COINS"; amount: number }
  | { type: "ADD_SCORE"; amount: number }
  | { type: "AD_REWARD"; adType: AdType }
  | { type: "TOGGLE_MUTE" }
  | { type: "CLEAR_THROTTLE" }
  | { type: "LOAD_SAVE"; partial: Partial<GameState> };

interface GameContextValue {
  state: GameState;
  dispatch: React.Dispatch<GameAction>;
  tap: (x: number, y: number) => void;
  buyUpgrade: (id: keyof UpgradeState) => void;
  claimChest: () => void;
  dismissChest: () => void;
  claimLuckyChest: () => void;
  dismissLuckyChest: () => void;
  dismissBossWarning: () => void;
  claimMission: (id: string) => void;
  addBoosterToState: (booster: ActiveBooster) => void;
  addCoins: (amount: number) => void;
  addScore: (amount: number) => void;
  toggleMute: () => void;
  formatN: (n: number) => string;
}

const GameContext = createContext<GameContextValue | null>(null);

// ─── Anti-cheat helpers ────────────────────────────────────
function isSuspiciouslyRegular(times: number[]): boolean {
  if (times.length < AUTO_CLICKER_MIN_SAMPLES) return false;
  const recent = times.slice(-AUTO_CLICKER_MIN_SAMPLES);
  const intervals = recent.map((t, i, arr) => (i > 0 ? t - arr[i - 1] : 0)).slice(1);
  const mean = intervals.reduce((a, b) => a + b, 0) / intervals.length;
  if (mean > 120) return false; // Human can't sustain <120ms intervals consistently
  const variance = intervals.reduce((a, b) => a + Math.pow(b - mean, 2), 0) / intervals.length;
  return Math.sqrt(variance) < AUTO_CLICKER_STD_DEV_THRESHOLD;
}

// ─── Initial state ─────────────────────────────────────────
function createInitialState(level: number = 1): GameState {
  const monster = getMonsterForLevel(level);
  const hp = calcMonsterHp(monster.baseHp, level);
  const today = getTodayDateString();
  return {
    player: {
      uid: "",
      displayName: "Player",
      photoURL: null,
      email: null,
      level,
      score: 0,
      coins: 0,
      monstersDefeated: 0,
      bossesDefeated: 0,
      chestsOpened: 0,
      totalPlayTime: 0,
      lastLoginDate: today,
      loginStreak: 0,
      loginStreakDay: 0,
      lastSpinDate: null,
      lastWithdrawDate: null,
      dailyCoinsEarned: 0,
      dailyCoinDate: today,
      adsWatched: 0,
      lastGiftDate: null,
      giftStreak: 0,
      deviceFingerprint: "",
      createdAt: Date.now(),
    },
    upgrades: { damage: 0, critChance: 0, critDamage: 0, autoDamage: 0, scoreMultiplier: 0 },
    currentMonster: { monster, currentHp: hp, maxHp: hp, level, isDefeated: false },
    currentLevel: level,
    pendingChest: null,
    showLuckyChest: false,
    luckyChestData: null,
    showBossWarning: false,
    dailyMissions: generateDailyMissions(today),
    missionDate: today,
    boosters: [],
    damageFloats: [],
    clickParticles: [],
    isMuted: false,
    tapCount: 0,
    autoTick: 0,
    comboCount: 0,
    lastTapTime: 0,
    recentTapTimes: [],
    screenShake: false,
    isThrottled: false,
  };
}

function spawnNextMonster(state: GameState): GameState {
  const nextLevel = state.currentLevel + 1;
  const isBoss = nextLevel % 10 === 0;
  const monster = getMonsterForLevel(nextLevel);
  const hp = calcMonsterHp(monster.baseHp, nextLevel);
  return {
    ...state,
    currentLevel: nextLevel,
    currentMonster: { monster, currentHp: hp, maxHp: hp, level: nextLevel, isDefeated: false },
    showBossWarning: isBoss,
    comboCount: 0,
  };
}

// ─── Reducer ───────────────────────────────────────────────
function gameReducer(state: GameState, action: GameAction): GameState {
  switch (action.type) {

    case "LOAD_SAVE": {
      const partial = action.partial;
      const today = getTodayDateString();
      let missions = state.dailyMissions;
      if (partial.missionDate !== today) {
        missions = generateDailyMissions(today);
      } else if (partial.dailyMissions) {
        missions = partial.dailyMissions;
      }
      const level = partial.currentLevel ?? 1;
      const monster = getMonsterForLevel(level);
      const hp = calcMonsterHp(monster.baseHp, level);
      return {
        ...state,
        ...partial,
        dailyMissions: missions,
        missionDate: today,
        currentMonster: { monster, currentHp: hp, maxHp: hp, level, isDefeated: false },
        damageFloats: [],
        clickParticles: [],
        pendingChest: null,
        showLuckyChest: false,
        showBossWarning: false,
        boosters: filterExpiredBoosters(partial.boosters ?? []),
        comboCount: 0,
        lastTapTime: 0,
        recentTapTimes: [],
        isThrottled: false,
        screenShake: false,
      };
    }

    case "TAP": {
      if (!state.currentMonster || state.currentMonster.isDefeated) return state;

      // ── Anti-cheat ─────────────────────────────────────
      const now = Date.now();
      const newTapTimes = [...state.recentTapTimes.slice(-29), now];
      const recentInWindow = newTapTimes.filter((t) => now - t < 1000).length;

      if (recentInWindow > MAX_TAPS_PER_SECOND || isSuspiciouslyRegular(newTapTimes)) {
        return {
          ...state,
          recentTapTimes: newTapTimes,
          isThrottled: true,
          player: {
            ...state.player,
            suspiciousFlags: (state.player.suspiciousFlags ?? 0) + 1,
          },
        };
      }

      // ── Combo detection ────────────────────────────────
      const timeSinceLastTap = now - state.lastTapTime;
      const newCombo = timeSinceLastTap < 2000 ? state.comboCount + 1 : 1;

      // ── Damage + crit calculation ─────────────────────
      const { damage, isCrit } = calcTapDamage(state.upgrades, state.boosters, state.currentLevel);

      // Damage type: red = crit (2% chance), yellow = combo (≥3), white = normal
      const isHardCrit = Math.random() < 0.02;
      const damageType: DamageType = isHardCrit ? "crit" : newCombo >= 3 ? "combo" : "normal";
      const finalDamage = isHardCrit ? Math.floor(damage * 2.5) : isCrit ? Math.floor(damage * 1.5) : damage;

      const newHp = Math.max(0, state.currentMonster.currentHp - finalDamage);

      const floatId = `${now}-${Math.random().toString(36).slice(2)}`;
      const newFloat: DamageFloat = {
        id: floatId,
        damage: finalDamage,
        isCrit: isCrit || isHardCrit,
        isCombo: newCombo >= 3,
        damageType,
        x: action.x,
        y: action.y,
      };
      const newFloats = [...state.damageFloats.slice(-8), newFloat];

      const updatedMissions = state.dailyMissions.map((m) =>
        m.type === "tap_count" && !m.completed
          ? { ...m, progress: m.progress + 1, completed: m.progress + 1 >= m.target }
          : m
      );

      // ── Monster killed ────────────────────────────────
      if (newHp <= 0) {
        const scoreGained = calcScoreReward(
          state.currentMonster.monster.baseRewardScore,
          state.upgrades,
          state.boosters,
          state.currentLevel
        );
        // Coins come ONLY from ads — monster kills give 0 coins
        const isBoss = state.currentMonster.monster.isBoss ?? false;
        const newScore = state.player.score + scoreGained;
        const newMonsters = state.player.monstersDefeated + 1;
        const newBosses = state.player.bossesDefeated + (isBoss ? 1 : 0);
        const newLevel = Math.floor(Math.sqrt(newScore / 100)) + 1;

        const missionsAfterKill = updatedMissions.map((m) => {
          if (m.completed) return m;
          if (m.type === "kill_monsters") {
            const p = m.progress + 1;
            return { ...m, progress: p, completed: p >= m.target };
          }
          if (m.type === "kill_bosses" && isBoss) {
            const p = m.progress + 1;
            return { ...m, progress: p, completed: p >= m.target };
          }
          return m;
        });

        const dropChance = state.currentMonster.monster.chestDropChance;
        const shouldDropChest = Math.random() < dropChance || isBoss;
        let pendingChest: PendingChest | null = null;
        if (shouldDropChest) {
          const rarity = rollChestRarity(state.currentLevel);
          const { scoreReward } = generateChestReward(rarity, state.currentLevel);
          pendingChest = { rarity, isLucky: false, scoreReward, coinReward: 0, booster: undefined };
        }

        const luckyChestRoll = !shouldDropChest && Math.random() < 0.03;
        let showLuckyChest = false;
        let luckyChestData: PendingChest | null = null;
        if (luckyChestRoll) {
          const rarity = rollChestRarity(state.currentLevel);
          const { scoreReward } = generateChestReward(rarity, state.currentLevel);
          luckyChestData = { rarity, isLucky: true, scoreReward, coinReward: 0 };
          showLuckyChest = true;
        }

        return {
          ...state,
          player: {
            ...state.player,
            score: newScore,
            level: newLevel,
            monstersDefeated: newMonsters,
            bossesDefeated: newBosses,
          },
          currentMonster: { ...state.currentMonster, currentHp: 0, isDefeated: true },
          pendingChest,
          showLuckyChest,
          luckyChestData,
          damageFloats: newFloats,
          dailyMissions: missionsAfterKill,
          tapCount: state.tapCount + 1,
          comboCount: newCombo,
          lastTapTime: now,
          recentTapTimes: newTapTimes,
          isThrottled: false,
          screenShake: true,
        };
      }

      return {
        ...state,
        currentMonster: { ...state.currentMonster, currentHp: newHp },
        damageFloats: newFloats,
        dailyMissions: updatedMissions,
        tapCount: state.tapCount + 1,
        comboCount: newCombo,
        lastTapTime: now,
        recentTapTimes: newTapTimes,
        isThrottled: false,
        screenShake: false,
      };
    }

    case "CLEAR_THROTTLE":
      return { ...state, isThrottled: false };

    case "NEXT_MONSTER": {
      if (!state.currentMonster?.isDefeated) return state;
      return spawnNextMonster(state);
    }

    case "UPGRADE": {
      const id = action.id;
      const currentLevel = state.upgrades[id];
      const def = UPGRADE_DEFINITIONS[id];
      if (!def || currentLevel >= def.maxLevel) return state;
      const cost = getUpgradeCost(id, currentLevel);
      if (state.player.score < cost) return state;
      return {
        ...state,
        player: { ...state.player, score: state.player.score - cost },
        upgrades: { ...state.upgrades, [id]: currentLevel + 1 },
      };
    }

    case "CLAIM_CHEST": {
      if (!state.pendingChest) return state;
      const chest = state.pendingChest;
      const missions = state.dailyMissions.map((m) => {
        if (m.type === "open_chests" && !m.completed) {
          const p = m.progress + 1;
          return { ...m, progress: p, completed: p >= m.target };
        }
        return m;
      });
      let newBoosters = state.boosters;
      if (chest.booster) newBoosters = addBooster(newBoosters, chest.booster);
      const next = spawnNextMonster({ ...state, currentLevel: state.currentLevel });
      return {
        ...state,
        player: {
          ...state.player,
          score: state.player.score + chest.scoreReward,
          chestsOpened: state.player.chestsOpened + 1,
        },
        pendingChest: null,
        boosters: newBoosters,
        dailyMissions: missions,
        currentMonster: next.currentMonster,
        currentLevel: next.currentLevel,
        showBossWarning: next.showBossWarning,
      };
    }

    case "DISMISS_CHEST": {
      const next = spawnNextMonster({ ...state, currentLevel: state.currentLevel });
      return {
        ...state,
        pendingChest: null,
        currentMonster: next.currentMonster,
        currentLevel: next.currentLevel,
        showBossWarning: next.showBossWarning,
      };
    }

    case "CLAIM_LUCKY_CHEST": {
      if (!state.luckyChestData) return state;
      const chest = state.luckyChestData;
      let newBoosters = state.boosters;
      if (chest.booster) newBoosters = addBooster(newBoosters, chest.booster);
      return {
        ...state,
        player: {
          ...state.player,
          score: state.player.score + chest.scoreReward,
          chestsOpened: state.player.chestsOpened + 1,
        },
        showLuckyChest: false,
        luckyChestData: null,
        boosters: newBoosters,
      };
    }

    case "DISMISS_LUCKY_CHEST":
      return { ...state, showLuckyChest: false, luckyChestData: null };

    case "DISMISS_BOSS_WARNING":
      return { ...state, showBossWarning: false };

    case "REMOVE_FLOAT":
      return { ...state, damageFloats: state.damageFloats.filter((f) => f.id !== action.id) };

    case "TICK_AUTO": {
      if (!state.currentMonster || state.currentMonster.isDefeated) return state;
      const autoDmg = calcAutoDamage(state.upgrades, state.boosters, state.currentLevel);
      if (autoDmg <= 0) return state;
      const newHp = Math.max(0, state.currentMonster.currentHp - autoDmg);
      if (newHp <= 0) {
        const scoreGained = calcScoreReward(
          state.currentMonster.monster.baseRewardScore,
          state.upgrades,
          state.boosters,
          state.currentLevel
        );
        const isBoss = state.currentMonster.monster.isBoss ?? false;
        return {
          ...state,
          player: {
            ...state.player,
            score: state.player.score + scoreGained,
            monstersDefeated: state.player.monstersDefeated + 1,
            bossesDefeated: state.player.bossesDefeated + (isBoss ? 1 : 0),
          },
          currentMonster: { ...state.currentMonster, currentHp: 0, isDefeated: true },
          autoTick: state.autoTick + 1,
          screenShake: true,
        };
      }
      return {
        ...state,
        currentMonster: { ...state.currentMonster, currentHp: newHp },
        autoTick: state.autoTick + 1,
      };
    }

    case "CLAIM_MISSION": {
      const mission = state.dailyMissions.find((m) => m.id === action.id);
      if (!mission || !mission.completed || mission.claimed) return state;
      let extraCoins = mission.rewardCoins;
      let extraScore = mission.rewardScore;
      if (mission.rewardChestRarity) {
        const { scoreReward } = generateChestReward(mission.rewardChestRarity, state.currentLevel);
        extraScore += scoreReward;
      }
      return {
        ...state,
        player: {
          ...state.player,
          coins: state.player.coins + extraCoins,
          score: state.player.score + extraScore,
        },
        dailyMissions: state.dailyMissions.map((m) =>
          m.id === action.id ? { ...m, claimed: true } : m
        ),
      };
    }

    case "AD_REWARD": {
      const reward = AD_REWARDS[action.adType];
      if (!reward) return state;
      let newBoosters = state.boosters;
      if (reward.boosterType && reward.boosterDuration) {
        newBoosters = [
          ...state.boosters.filter((b) => b.type !== reward.boosterType),
          {
            type: reward.boosterType as "damage_x2",
            multiplier: 2,
            expiresAt: Date.now() + reward.boosterDuration * 1000,
          },
        ];
      }
      const missionUpdate = state.dailyMissions.map((m) => {
        if (m.type === "watch_ads" && !m.completed) {
          const p = m.progress + 1;
          return { ...m, progress: p, completed: p >= m.target };
        }
        return m;
      });
      return {
        ...state,
        player: {
          ...state.player,
          coins: state.player.coins + reward.coins,
          adsWatched: (state.player.adsWatched ?? 0) + 1,
          dailyCoinsEarned: state.player.dailyCoinsEarned + reward.coins,
        },
        boosters: newBoosters,
        dailyMissions: missionUpdate,
      };
    }

    case "ADD_COINS":
      return { ...state, player: { ...state.player, coins: state.player.coins + action.amount } };

    case "ADD_SCORE":
      return { ...state, player: { ...state.player, score: state.player.score + action.amount } };

    case "ADD_BOOSTER":
      return { ...state, boosters: addBooster(state.boosters, action.booster.type) };

    case "TOGGLE_MUTE":
      return { ...state, isMuted: !state.isMuted };

    default:
      return state;
  }
}

// ─── Provider ──────────────────────────────────────────────
export function GameProvider({ children }: { children: ReactNode }) {
  const { user, playerStats, updatePlayerStats } = useAuth();
  const [state, dispatch] = useReducer(gameReducer, createInitialState(1));
  const lastSaveRef = useRef<number>(0);
  const startTimeRef = useRef<number>(Date.now());

  // Load saved progress when player logs in
  useEffect(() => {
    if (playerStats) {
      const saved = loadFromLocalStorage() as Partial<GameState> | null;
      dispatch({
        type: "LOAD_SAVE",
        partial: {
          player: playerStats,
          upgrades: saved?.upgrades ?? state.upgrades,
          currentLevel: playerStats.level,
          boosters: saved?.boosters ?? [],
          dailyMissions: saved?.dailyMissions,
          missionDate: saved?.missionDate,
        },
      });
    }
  }, [playerStats?.uid]);

  // Auto-attack tick every second
  useEffect(() => {
    if (state.upgrades.autoDamage <= 0) return;
    const id = setInterval(() => dispatch({ type: "TICK_AUTO" }), 1000);
    return () => clearInterval(id);
  }, [state.upgrades.autoDamage]);

  // Auto-advance monster after defeat
  useEffect(() => {
    if (state.currentMonster?.isDefeated && !state.pendingChest && !state.showLuckyChest) {
      const t = setTimeout(() => dispatch({ type: "NEXT_MONSTER" }), 800);
      return () => clearTimeout(t);
    }
    return undefined;
  }, [state.currentMonster?.isDefeated, state.pendingChest, state.showLuckyChest]);

  // Auto-clear throttle
  useEffect(() => {
    if (!state.isThrottled) return;
    const t = setTimeout(() => dispatch({ type: "CLEAR_THROTTLE" }), THROTTLE_RESET_MS);
    return () => clearTimeout(t);
  }, [state.isThrottled]);

  // Auto-save every 10s
  useEffect(() => {
    const id = setInterval(async () => {
      if (!user) return;
      const now = Date.now();
      if (now - lastSaveRef.current < 9000) return;
      lastSaveRef.current = now;
      const playTime = Math.floor((now - startTimeRef.current) / 1000);
      const statsToSave: Partial<PlayerStats> = {
        ...state.player,
        totalPlayTime: (state.player.totalPlayTime ?? 0) + playTime,
      };
      startTimeRef.current = now;
      saveToLocalStorage({
        upgrades: state.upgrades,
        currentLevel: state.currentLevel,
        boosters: state.boosters,
        dailyMissions: state.dailyMissions,
        missionDate: state.missionDate,
      });
      try {
        await updatePlayerStats(statsToSave);
      } catch {
        // Silently ignore — data is saved to localStorage as fallback
      }
    }, 10000);
    return () => clearInterval(id);
  }, [user, state]);

  const tap = useCallback((x: number, y: number) => dispatch({ type: "TAP", x, y }), []);
  const buyUpgrade = useCallback((id: keyof UpgradeState) => dispatch({ type: "UPGRADE", id }), []);
  const claimChest = useCallback(() => dispatch({ type: "CLAIM_CHEST" }), []);
  const dismissChest = useCallback(() => dispatch({ type: "DISMISS_CHEST" }), []);
  const claimLuckyChest = useCallback(() => dispatch({ type: "CLAIM_LUCKY_CHEST" }), []);
  const dismissLuckyChest = useCallback(() => dispatch({ type: "DISMISS_LUCKY_CHEST" }), []);
  const dismissBossWarning = useCallback(() => dispatch({ type: "DISMISS_BOSS_WARNING" }), []);
  const claimMission = useCallback((id: string) => dispatch({ type: "CLAIM_MISSION", id }), []);
  const addBoosterToState = useCallback(
    (booster: ActiveBooster) => dispatch({ type: "ADD_BOOSTER", booster }),
    []
  );
  const addCoins = useCallback((amount: number) => dispatch({ type: "ADD_COINS", amount }), []);
  const addScore = useCallback((amount: number) => dispatch({ type: "ADD_SCORE", amount }), []);
  const toggleMute = useCallback(() => dispatch({ type: "TOGGLE_MUTE" }), []);

  return (
    <GameContext.Provider
      value={{
        state,
        dispatch,
        tap,
        buyUpgrade,
        claimChest,
        dismissChest,
        claimLuckyChest,
        dismissLuckyChest,
        dismissBossWarning,
        claimMission,
        addBoosterToState,
        addCoins,
        addScore,
        toggleMute,
        formatN: formatNumber,
      }}
    >
      {children}
    </GameContext.Provider>
  );
}

export function useGame() {
  const ctx = useContext(GameContext);
  if (!ctx) throw new Error("useGame must be used inside GameProvider");
  return ctx;
}
