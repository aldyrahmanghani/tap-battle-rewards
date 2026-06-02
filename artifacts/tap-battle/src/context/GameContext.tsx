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
import type { GameState, DamageFloat, UpgradeState, ActiveBooster, PendingChest, DailyMission, PlayerStats } from "../types";
import { getMonsterForLevel } from "../data/monsters";
import { UPGRADE_DEFINITIONS, getUpgradeCost } from "../data/upgrades";
import { rollChestRarity, generateChestReward } from "../data/chests";
import { generateDailyMissions, getTodayDateString } from "../data/missions";
import { addBooster, calcTapDamage, calcAutoDamage, calcMonsterHp, calcScoreReward, calcCoinReward, filterExpiredBoosters, formatNumber } from "../utils/gameFormulas";
import { saveToLocalStorage, loadFromLocalStorage } from "../utils/storage";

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
  | { type: "TOGGLE_MUTE" }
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
      deviceFingerprint: "",
      createdAt: Date.now(),
    },
    upgrades: {
      damage: 0,
      critChance: 0,
      critDamage: 0,
      autoDamage: 0,
      scoreMultiplier: 0,
    },
    currentMonster: {
      monster,
      currentHp: hp,
      maxHp: hp,
      level,
      isDefeated: false,
    },
    currentLevel: level,
    pendingChest: null,
    showLuckyChest: false,
    luckyChestData: null,
    showBossWarning: false,
    dailyMissions: generateDailyMissions(today),
    missionDate: today,
    boosters: [],
    damageFloats: [],
    isMuted: false,
    tapCount: 0,
    autoTick: 0,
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
    currentMonster: {
      monster,
      currentHp: hp,
      maxHp: hp,
      level: nextLevel,
      isDefeated: false,
    },
    showBossWarning: isBoss,
  };
}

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
        currentMonster: {
          monster,
          currentHp: hp,
          maxHp: hp,
          level,
          isDefeated: false,
        },
        damageFloats: [],
        pendingChest: null,
        showLuckyChest: false,
        showBossWarning: false,
        boosters: filterExpiredBoosters(partial.boosters ?? []),
      };
    }

    case "TAP": {
      if (!state.currentMonster || state.currentMonster.isDefeated) return state;
      const { damage, isCrit } = calcTapDamage(
        state.upgrades,
        state.boosters,
        state.currentLevel
      );
      const newHp = Math.max(0, state.currentMonster.currentHp - damage);
      const floatId = Math.random().toString(36).slice(2);
      const newFloat: DamageFloat = {
        id: floatId,
        damage,
        isCrit,
        x: action.x,
        y: action.y,
      };
      const newFloats = [...state.damageFloats.slice(-8), newFloat];

      const updatedMissions = state.dailyMissions.map((m) =>
        m.type === "tap_count" && !m.completed
          ? { ...m, progress: m.progress + 1, completed: m.progress + 1 >= m.target }
          : m
      );

      if (newHp <= 0) {
        const scoreGained = calcScoreReward(
          state.currentMonster.monster.baseRewardScore,
          state.upgrades,
          state.boosters,
          state.currentLevel
        );
        const coinsGained = calcCoinReward(
          state.currentMonster.monster.baseRewardCoins,
          state.boosters
        );
        const isBoss = state.currentMonster.monster.isBoss ?? false;
        const newScore = state.player.score + scoreGained;
        const newCoins = state.player.coins + coinsGained;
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
          const { scoreReward, coinReward, booster } = generateChestReward(rarity, state.currentLevel);
          pendingChest = { rarity, isLucky: false, scoreReward, coinReward, booster };
        }

        const luckyChestRoll = !shouldDropChest && Math.random() < 0.03;
        let showLuckyChest = false;
        let luckyChestData: PendingChest | null = null;
        if (luckyChestRoll) {
          const rarity = rollChestRarity(state.currentLevel);
          const { scoreReward, coinReward, booster } = generateChestReward(rarity, state.currentLevel);
          luckyChestData = { rarity, isLucky: true, scoreReward, coinReward, booster };
          showLuckyChest = true;
        }

        return {
          ...state,
          player: {
            ...state.player,
            score: newScore,
            coins: newCoins,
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
        };
      }

      return {
        ...state,
        currentMonster: { ...state.currentMonster, currentHp: newHp },
        damageFloats: newFloats,
        dailyMissions: updatedMissions,
        tapCount: state.tapCount + 1,
      };
    }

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
      if (chest.booster) {
        newBoosters = addBooster(newBoosters, chest.booster);
      }
      return {
        ...state,
        player: {
          ...state.player,
          score: state.player.score + chest.scoreReward,
          coins: state.player.coins + chest.coinReward,
          chestsOpened: state.player.chestsOpened + 1,
        },
        pendingChest: null,
        boosters: newBoosters,
        dailyMissions: missions,
        currentMonster: state.currentMonster?.isDefeated
          ? spawnNextMonster(state).currentMonster
          : state.currentMonster,
        currentLevel: state.currentMonster?.isDefeated
          ? state.currentLevel + 1
          : state.currentLevel,
      };
    }

    case "DISMISS_CHEST": {
      return {
        ...state,
        pendingChest: null,
        currentMonster: state.currentMonster?.isDefeated
          ? spawnNextMonster(state).currentMonster
          : state.currentMonster,
        currentLevel: state.currentMonster?.isDefeated
          ? state.currentLevel + 1
          : state.currentLevel,
      };
    }

    case "CLAIM_LUCKY_CHEST": {
      if (!state.luckyChestData) return state;
      const chest = state.luckyChestData;
      let newBoosters = state.boosters;
      if (chest.booster) {
        newBoosters = addBooster(newBoosters, chest.booster);
      }
      return {
        ...state,
        player: {
          ...state.player,
          score: state.player.score + chest.scoreReward,
          coins: state.player.coins + chest.coinReward,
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
      return {
        ...state,
        damageFloats: state.damageFloats.filter((f) => f.id !== action.id),
      };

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
        const coinsGained = calcCoinReward(state.currentMonster.monster.baseRewardCoins, state.boosters);
        const isBoss = state.currentMonster.monster.isBoss ?? false;
        return {
          ...state,
          player: {
            ...state.player,
            score: state.player.score + scoreGained,
            coins: state.player.coins + coinsGained,
            monstersDefeated: state.player.monstersDefeated + 1,
            bossesDefeated: state.player.bossesDefeated + (isBoss ? 1 : 0),
          },
          currentMonster: { ...state.currentMonster, currentHp: 0, isDefeated: true },
          autoTick: state.autoTick + 1,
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
      let newBoosters = state.boosters;
      let extraChestScore = 0;
      let extraCoins = mission.rewardCoins;
      if (mission.rewardChestRarity) {
        const { scoreReward, coinReward } = generateChestReward(mission.rewardChestRarity, state.currentLevel);
        extraChestScore = scoreReward;
        extraCoins += coinReward;
      }
      return {
        ...state,
        player: {
          ...state.player,
          coins: state.player.coins + extraCoins,
          score: state.player.score + mission.rewardScore + extraChestScore,
        },
        dailyMissions: state.dailyMissions.map((m) =>
          m.id === action.id ? { ...m, claimed: true } : m
        ),
        boosters: newBoosters,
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

export function GameProvider({ children }: { children: ReactNode }) {
  const { user, playerStats, updatePlayerStats } = useAuth();
  const [state, dispatch] = useReducer(gameReducer, createInitialState(1));
  const lastSaveRef = useRef<number>(0);
  const startTimeRef = useRef<number>(Date.now());

  useEffect(() => {
    if (playerStats) {
      const saved = loadFromLocalStorage();
      dispatch({
        type: "LOAD_SAVE",
        partial: {
          player: playerStats,
          upgrades: (saved as GameState).upgrades ?? state.upgrades,
          currentLevel: playerStats.level,
          boosters: (saved as GameState).boosters ?? [],
          dailyMissions: (saved as GameState).dailyMissions,
          missionDate: (saved as GameState).missionDate,
        },
      });
    }
  }, [playerStats?.uid]);

  // Auto-attack tick every second
  useEffect(() => {
    if (state.upgrades.autoDamage <= 0) return;
    const id = setInterval(() => {
      dispatch({ type: "TICK_AUTO" });
    }, 1000);
    return () => clearInterval(id);
  }, [state.upgrades.autoDamage]);

  // Auto-advance monster after defeat
  useEffect(() => {
    if (state.currentMonster?.isDefeated && !state.pendingChest && !state.showLuckyChest) {
      const t = setTimeout(() => dispatch({ type: "NEXT_MONSTER" }), 800);
      return () => clearTimeout(t);
    }
  }, [state.currentMonster?.isDefeated, state.pendingChest, state.showLuckyChest]);

  // Auto-save every 10 seconds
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
      await updatePlayerStats(statsToSave);
    }, 10000);
    return () => clearInterval(id);
  }, [user, state]);

  const tap = useCallback((x: number, y: number) => {
    dispatch({ type: "TAP", x, y });
  }, []);

  const buyUpgrade = useCallback((id: keyof UpgradeState) => {
    dispatch({ type: "UPGRADE", id });
  }, []);

  const claimChest = useCallback(() => dispatch({ type: "CLAIM_CHEST" }), []);
  const dismissChest = useCallback(() => dispatch({ type: "DISMISS_CHEST" }), []);
  const claimLuckyChest = useCallback(() => dispatch({ type: "CLAIM_LUCKY_CHEST" }), []);
  const dismissLuckyChest = useCallback(() => dispatch({ type: "DISMISS_LUCKY_CHEST" }), []);
  const dismissBossWarning = useCallback(() => dispatch({ type: "DISMISS_BOSS_WARNING" }), []);
  const claimMission = useCallback((id: string) => dispatch({ type: "CLAIM_MISSION", id }), []);
  const addBoosterToState = useCallback((booster: ActiveBooster) => dispatch({ type: "ADD_BOOSTER", booster }), []);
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
