import {
  createContext,
  useContext,
  useReducer,
  useEffect,
  useCallback,
  useRef,
  ReactNode,
} from "react";
import { useAuth } from "./AuthContext";
import { useMonsterMemory } from "./MonsterMemoryContext";
import { usePlaystyleProfile } from "./PlaystyleProfileContext";
import { useWorldEvents } from "./WorldEventsContext";
import type {
  GameState,
  DamageFloat,
  UpgradeState,
  ActiveBooster,
  DailyMission,
  PlayerStats,
  DamageType,
  AdType,
  RoundState,
  SkillId,
  LootDrop,
} from "../types";
import { getMonsterForLevel } from "../data/monsters";
import { UPGRADE_DEFINITIONS, getUpgradeCost, migrateUpgrades, createDefaultUpgrades } from "../data/upgrades";
import { generateDailyMissions, getTodayDateString } from "../data/missions";
import {
  addBooster,
  calcTapDamage,
  calcMonsterHp,
  calcScoreReward,
  rollBonusScore,
  filterExpiredBoosters,
  formatNumber,
  getRoundDurationSeconds,
  scoreToCoins,
  getLevelFromScore,
  getBossTimerSeconds,
  getShakeIntensity,
} from "../utils/gameFormulas";
import { saveToLocalStorage, loadFromLocalStorage } from "../utils/storage";
import { AD_REWARDS } from "../components/game/AdModal";
import {
  SKILL_DEFINITIONS,
  RAGE_DURATION_MS,
  CRIT_STRIKE_TAPS,
  FIREBALL_DAMAGE_MULT,
} from "../data/skills";
import {
  DEFAULT_PET_ID,
  getPetAttackInterval,
  getPetDamage,
  getPetUpgradeCost,
} from "../data/pets";
import { rollChestRarity, generateChestReward } from "../data/chests";

const MAX_TAPS_PER_SECOND = 15;
const AUTO_CLICKER_STD_DEV_THRESHOLD = 12;
const AUTO_CLICKER_MIN_SAMPLES = 10;
const THROTTLE_RESET_MS = 2000;
const COMBO_WINDOW_MS = 2000;

type GameAction =
  | { type: "TAP"; x: number; y: number }
  | { type: "PET_ATTACK" }
  | { type: "USE_SKILL"; skillId: SkillId; x?: number; y?: number }
  | { type: "NEXT_MONSTER" }
  | { type: "UPGRADE"; id: keyof UpgradeState }
  | { type: "UPGRADE_PET" }
  | { type: "DISMISS_BOSS_WARNING" }
  | { type: "REMOVE_FLOAT"; id: string }
  | { type: "REMOVE_LOOT"; id: string }
  | { type: "CLEAR_SHAKE" }
  | { type: "CLAIM_MISSION"; id: string }
  | { type: "ADD_BOOSTER"; booster: ActiveBooster }
  | { type: "ADD_COINS"; amount: number }
  | { type: "ADD_SCORE"; amount: number }
  | { type: "AD_REWARD"; adType: AdType }
  | { type: "TOGGLE_MUTE" }
  | { type: "CLEAR_THROTTLE" }
  | { type: "LOAD_SAVE"; partial: Partial<GameState> }
  | { type: "START_ROUND" }
  | { type: "TICK_ROUND" }
  | { type: "TICK_BOSS" }
  | { type: "BOSS_TIMEOUT" }
  | { type: "CLAIM_ROUND_REWARD"; multiplier: 1 | 2 }
  | { type: "CLAIM_CHEST" }
  | { type: "DISMISS_CHEST" }
  | { type: "CLAIM_LUCKY_CHEST" }
  | { type: "DISMISS_LUCKY_CHEST" };

interface GameContextValue {
  state: GameState;
  dispatch: React.Dispatch<GameAction>;
  tap: (x: number, y: number) => void;
  useSkill: (skillId: SkillId, x?: number, y?: number) => void;
  buyUpgrade: (id: keyof UpgradeState) => void;
  upgradePet: () => void;
  startRound: () => void;
  claimRoundReward: (multiplier: 1 | 2) => void;
  dismissBossWarning: () => void;
  claimMission: (id: string) => void;
  addBoosterToState: (booster: ActiveBooster) => void;
  addCoins: (amount: number) => void;
  addScore: (amount: number) => void;
  toggleMute: () => void;
  formatN: (n: number) => string;
  getPetUpgradeCost: () => number;
  claimChest: () => void;
  dismissChest: () => void;
  claimLuckyChest: () => void;
  dismissLuckyChest: () => void;
}

const GameContext = createContext<GameContextValue | null>(null);

function isSuspiciouslyRegular(times: number[]): boolean {
  if (times.length < AUTO_CLICKER_MIN_SAMPLES) return false;
  const recent = times.slice(-AUTO_CLICKER_MIN_SAMPLES);
  const intervals = recent.map((t, i, arr) => (i > 0 ? t - arr[i - 1] : 0)).slice(1);
  const mean = intervals.reduce((a, b) => a + b, 0) / intervals.length;
  if (mean > 120) return false;
  const variance = intervals.reduce((a, b) => a + Math.pow(b - mean, 2), 0) / intervals.length;
  return Math.sqrt(variance) < AUTO_CLICKER_STD_DEV_THRESHOLD;
}

function defaultRound(): RoundState {
  return { phase: "idle", timeLeft: 0, score: 0, pendingCoins: 0, rewardClaimed: false };
}

function defaultBossBattle(isBoss: boolean): GameState["bossBattle"] {
  return {
    active: isBoss,
    timeLeft: isBoss ? getBossTimerSeconds() : 0,
    defeatedInTime: false,
  };
}

function defaultActiveEffects(): GameState["activeEffects"] {
  return { rageUntil: 0, guaranteedCritsLeft: 0 };
}

function defaultPet(): GameState["pet"] {
  return { id: DEFAULT_PET_ID, level: 0, unlocked: true };
}

function monsterAtLevel(level: number) {
  const monster = getMonsterForLevel(level);
  const isBoss = monster.isBoss ?? false;
  const hpMult = isBoss ? 1.8 : 1;
  const hp = Math.floor(calcMonsterHp(monster.baseHp, level) * hpMult);
  return {
    currentLevel: level,
    currentMonster: { monster, currentHp: hp, maxHp: hp, level, isDefeated: false },
    showBossWarning: isBoss,
    bossBattle: defaultBossBattle(isBoss),
  };
}

function createInitialState(): GameState {
  const level = 1;
  const today = getTodayDateString();
  return {
    player: {
      uid: "",
      displayName: "Player",
      photoURL: null,
      email: null,
      level: 1,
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
    upgrades: createDefaultUpgrades(),
    round: defaultRound(),
    ...monsterAtLevel(level),
    pendingChest: null,
    showLuckyChest: false,
    luckyChestData: null,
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
    shakeIntensity: "none",
    isThrottled: false,
    skillCooldowns: {},
    activeEffects: defaultActiveEffects(),
    pet: defaultPet(),
    lootDrops: [],
    bossBattle: defaultBossBattle(false),
    lastHitDamage: 0,
  };
}

function spawnNextMonster(state: GameState): GameState {
  const nextLevel = state.currentLevel + 1;
  return { ...state, ...monsterAtLevel(nextLevel), comboCount: 0 };
}

function createDamageFloat(
  damage: number,
  damageType: DamageType,
  x: number,
  y: number,
  isCrit: boolean,
  isCombo: boolean
): DamageFloat {
  const now = Date.now();
  return {
    id: `${now}-${Math.random().toString(36).slice(2)}`,
    damage,
    isCrit,
    isCombo,
    damageType,
    x,
    y,
  };
}

function rollLootDrop(level: number, isBoss: boolean, bossBonus: boolean): LootDrop | null {
  const dropChance = isBoss ? 1 : 0.12 + level * 0.005;
  if (Math.random() > dropChance) return null;

  let rarity = rollChestRarity(level);
  if (bossBonus && rarity === "common") rarity = "rare";
  if (isBoss && bossBonus) {
    const roll = Math.random();
    if (roll < 0.15) rarity = "mythic";
    else if (roll < 0.35) rarity = "legendary";
    else if (roll < 0.6) rarity = "epic";
  }

  const rewards = generateChestReward(rarity, level);
  return {
    id: `loot-${Date.now()}-${Math.random().toString(36).slice(2)}`,
    rarity,
    scoreBonus: rewards.scoreReward,
    coinBonus: rewards.coinReward,
    x: 50 + Math.random() * 0,
    y: 50,
    createdAt: Date.now(),
  };
}

function applyDamageToMonster(
  state: GameState,
  finalDamage: number,
  damageType: DamageType,
  x: number,
  y: number,
  isCrit: boolean,
  isCombo: boolean,
  consumeGuaranteedCrit: boolean
): GameState {
  if (!state.currentMonster || state.currentMonster.isDefeated) return state;
  if (state.round.phase !== "playing") return state;

  const newHp = Math.max(0, state.currentMonster.currentHp - finalDamage);
  const newFloat = createDamageFloat(finalDamage, damageType, x, y, isCrit, isCombo);
  const newFloats = [...state.damageFloats.slice(-10), newFloat];
  const shake = getShakeIntensity(finalDamage, isCrit, state.currentMonster.maxHp);

  let activeEffects = state.activeEffects;
  if (consumeGuaranteedCrit && activeEffects.guaranteedCritsLeft > 0) {
    activeEffects = {
      ...activeEffects,
      guaranteedCritsLeft: activeEffects.guaranteedCritsLeft - 1,
    };
  }

  const baseState: GameState = {
    ...state,
    currentMonster: { ...state.currentMonster, currentHp: newHp },
    damageFloats: newFloats,
    activeEffects,
    screenShake: shake !== "none",
    shakeIntensity: shake,
    lastHitDamage: finalDamage,
  };

  if (newHp <= 0) {
    const isBoss = state.currentMonster.monster.isBoss ?? false;
    const defeatedInTime = !isBoss || state.bossBattle.timeLeft > 0;
    const killed = applyKill(baseState, state.currentMonster.monster.baseRewardScore, isBoss, defeatedInTime, x, y);
    return killed;
  }

  return baseState;
}

function applyKill(
  state: GameState,
  baseScore: number,
  isBoss: boolean,
  defeatedInTime: boolean,
  lootX: number,
  lootY: number
): GameState {
  let scoreGained = calcScoreReward(baseScore, state.currentLevel);
  if (isBoss && defeatedInTime) scoreGained = Math.floor(scoreGained * 2);
  const bonus = rollBonusScore(scoreGained, state.upgrades.bonusChance);
  const roundScore = state.round.score + scoreGained + bonus;

  const loot = rollLootDrop(state.currentLevel, isBoss, defeatedInTime);
  let lootScore = 0;
  let lootCoins = 0;
  const newLoots: LootDrop[] = [...state.lootDrops];
  if (loot) {
    loot.x = lootX;
    loot.y = lootY;
    lootScore = loot.scoreBonus;
    lootCoins = loot.coinBonus;
    newLoots.push(loot);
  }

  const missionsAfterKill = state.dailyMissions.map((m) => {
    if (m.completed) return m;
    if (m.type === "kill_monsters") {
      const p = m.progress + 1;
      return { ...m, progress: p, completed: p >= m.target };
    }
    if (m.type === "kill_bosses" && isBoss && defeatedInTime) {
      const p = m.progress + 1;
      return { ...m, progress: p, completed: p >= m.target };
    }
    if (m.type === "open_chests" && loot) {
      const p = m.progress + 1;
      return { ...m, progress: p, completed: p >= m.target };
    }
    return m;
  });

  return {
    ...state,
    round: { ...state.round, score: roundScore + lootScore },
    player: {
      ...state.player,
      monstersDefeated: state.player.monstersDefeated + 1,
      bossesDefeated: state.player.bossesDefeated + (isBoss && defeatedInTime ? 1 : 0),
      chestsOpened: state.player.chestsOpened + (loot ? 1 : 0),
      coins: state.player.coins + lootCoins,
    },
    currentMonster: state.currentMonster
      ? { ...state.currentMonster, currentHp: 0, isDefeated: true }
      : null,
    dailyMissions: missionsAfterKill,
    screenShake: true,
    shakeIntensity: isBoss ? "heavy" : "light",
    lootDrops: newLoots,
    bossBattle: {
      ...state.bossBattle,
      active: false,
      defeatedInTime: isBoss && defeatedInTime,
    },
  };
}

function resolveTapDamage(state: GameState, x: number, y: number): GameState {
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

  const timeSinceLastTap = now - state.lastTapTime;
  const newCombo = timeSinceLastTap < COMBO_WINDOW_MS && state.lastTapTime > 0 ? state.comboCount + 1 : 1;

  const forceCrit = state.activeEffects.guaranteedCritsLeft > 0;
  const { damage, isCrit } = calcTapDamage(state.upgrades, state.boosters, state.currentLevel!, {
    comboCount: newCombo,
    activeEffects: state.activeEffects,
    forceCrit,
  });

  const isHardCrit = !forceCrit && Math.random() < 0.02;
  let finalDamage = damage;
  let damageType: DamageType = "normal";
  if (isHardCrit) {
    finalDamage = Math.floor(damage * 2.5);
    damageType = "crit";
  } else if (isCrit) {
    damageType = "crit";
  } else if (newCombo >= 3) {
    damageType = "combo";
  }

  const updatedMissions = state.dailyMissions.map((m) =>
    m.type === "tap_count" && !m.completed
      ? { ...m, progress: m.progress + 1, completed: m.progress + 1 >= m.target }
      : m
  );

  const afterDamage = applyDamageToMonster(
    { ...state, dailyMissions: updatedMissions, tapCount: state.tapCount + 1, comboCount: newCombo, lastTapTime: now, recentTapTimes: newTapTimes, isThrottled: false },
    finalDamage,
    damageType,
    x,
    y,
    isCrit || isHardCrit,
    newCombo >= 3,
    isCrit || isHardCrit
  );

  return afterDamage;
}

function gameReducer(state: GameState, action: GameAction): GameState {
  switch (action.type) {
    case "LOAD_SAVE": {
      const partial = action.partial;
      const saved = loadFromLocalStorage();
      const today = getTodayDateString();
      let missions = state.dailyMissions;
      if (partial.missionDate !== today) {
        missions = generateDailyMissions(today);
      } else if (partial.dailyMissions) {
        missions = partial.dailyMissions;
      }
      const level = saved.currentLevel ?? partial.currentLevel ?? 1;
      const upgrades = migrateUpgrades(
        (partial.upgrades ?? saved.upgrades) as Record<string, number> | undefined
      );
      const pet = saved.pet ?? partial.pet ?? defaultPet();
      return {
        ...state,
        ...partial,
        upgrades,
        pet,
        round: partial.round ?? defaultRound(),
        dailyMissions: missions,
        missionDate: today,
        ...monsterAtLevel(level),
        damageFloats: [],
        clickParticles: [],
        lootDrops: [],
        pendingChest: null,
        showLuckyChest: false,
        showBossWarning: false,
        boosters: filterExpiredBoosters(partial.boosters ?? saved.boosters ?? []),
        comboCount: 0,
        lastTapTime: 0,
        recentTapTimes: [],
        isThrottled: false,
        screenShake: false,
        shakeIntensity: "none",
        skillCooldowns: saved.skillCooldowns ?? {},
        activeEffects: defaultActiveEffects(),
      };
    }

    case "START_ROUND": {
      if (state.round.phase === "playing") return state;
      const duration = getRoundDurationSeconds(state.upgrades.roundDuration);
      return {
        ...state,
        round: {
          phase: "playing",
          timeLeft: duration,
          score: 0,
          pendingCoins: 0,
          rewardClaimed: false,
        },
        ...monsterAtLevel(1),
        comboCount: 0,
        damageFloats: [],
        lootDrops: [],
        activeEffects: defaultActiveEffects(),
        skillCooldowns: {},
      };
    }

    case "TICK_ROUND": {
      if (state.round.phase !== "playing") return state;
      if (state.round.timeLeft <= 1) {
        const pendingCoins = scoreToCoins(state.round.score);
        return {
          ...state,
          round: {
            ...state.round,
            phase: "ended",
            timeLeft: 0,
            pendingCoins,
          },
          bossBattle: { ...state.bossBattle, active: false },
        };
      }
      return {
        ...state,
        round: { ...state.round, timeLeft: state.round.timeLeft - 1 },
      };
    }

    case "TICK_BOSS": {
      if (!state.bossBattle.active || state.round.phase !== "playing") return state;
      if (state.currentMonster?.isDefeated) return state;
      if (state.bossBattle.timeLeft <= 1) {
        return { ...state, bossBattle: { ...state.bossBattle, timeLeft: 0 } };
      }
      return {
        ...state,
        bossBattle: { ...state.bossBattle, timeLeft: state.bossBattle.timeLeft - 1 },
      };
    }

    case "BOSS_TIMEOUT": {
      if (!state.bossBattle.active || state.bossBattle.timeLeft > 0) return state;
      if (!state.currentMonster || state.currentMonster.isDefeated) return state;
      const healAmount = Math.floor(state.currentMonster.maxHp * 0.3);
      return {
        ...state,
        comboCount: 0,
        currentMonster: {
          ...state.currentMonster,
          currentHp: Math.min(state.currentMonster.maxHp, state.currentMonster.currentHp + healAmount),
        },
        bossBattle: { ...state.bossBattle, timeLeft: getBossTimerSeconds() },
      };
    }

    case "CLAIM_ROUND_REWARD": {
      if (state.round.phase !== "ended" || state.round.rewardClaimed) return state;
      const coinsGain = state.round.pendingCoins * action.multiplier;
      const bestScore = Math.max(state.player.score, state.round.score);
      return {
        ...state,
        round: { ...defaultRound(), rewardClaimed: true },
        player: {
          ...state.player,
          coins: state.player.coins + coinsGain,
          score: bestScore,
          level: getLevelFromScore(bestScore),
          adsWatched:
            action.multiplier === 2
              ? (state.player.adsWatched ?? 0) + 1
              : state.player.adsWatched,
        },
      };
    }

    case "TAP": {
      if (state.round.phase !== "playing") return state;
      if (!state.currentMonster || state.currentMonster.isDefeated) return state;
      return resolveTapDamage(state, action.x, action.y);
    }

    case "PET_ATTACK": {
      if (state.round.phase !== "playing") return state;
      if (!state.pet.unlocked || !state.currentMonster || state.currentMonster.isDefeated) return state;
      const petDmg = getPetDamage(state.pet.id, state.pet.level);
      const rect = { x: window.innerWidth / 2, y: window.innerHeight * 0.45 };
      return applyDamageToMonster(state, petDmg, "pet", rect.x, rect.y, false, false, false);
    }

    case "USE_SKILL": {
      if (state.round.phase !== "playing") return state;
      if (!state.currentMonster || state.currentMonster.isDefeated) return state;
      const def = SKILL_DEFINITIONS[action.skillId];
      const readyAt = state.skillCooldowns[action.skillId] ?? 0;
      if (Date.now() < readyAt) return state;

      const now = Date.now();
      const cx = action.x ?? window.innerWidth / 2;
      const cy = action.y ?? window.innerHeight * 0.4;
      const newCooldowns = { ...state.skillCooldowns, [action.skillId]: now + def.cooldownMs };

      if (action.skillId === "fireball") {
        const { damage } = calcTapDamage(state.upgrades, state.boosters, state.currentLevel, {
          comboCount: state.comboCount,
          activeEffects: state.activeEffects,
          multiplier: FIREBALL_DAMAGE_MULT,
        });
        return applyDamageToMonster(
          { ...state, skillCooldowns: newCooldowns },
          damage,
          "skill",
          cx,
          cy,
          true,
          false,
          false
        );
      }

      if (action.skillId === "rage") {
        return {
          ...state,
          skillCooldowns: newCooldowns,
          activeEffects: { ...state.activeEffects, rageUntil: now + RAGE_DURATION_MS },
        };
      }

      if (action.skillId === "critical_strike") {
        return {
          ...state,
          skillCooldowns: newCooldowns,
          activeEffects: { ...state.activeEffects, guaranteedCritsLeft: CRIT_STRIKE_TAPS },
        };
      }

      return state;
    }

    case "CLEAR_SHAKE":
      return { ...state, screenShake: false, shakeIntensity: "none" };

    case "CLEAR_THROTTLE":
      return { ...state, isThrottled: false };

    case "NEXT_MONSTER": {
      if (state.round.phase !== "playing") return state;
      if (!state.currentMonster?.isDefeated) return state;
      return spawnNextMonster(state);
    }

    case "UPGRADE": {
      const id = action.id;
      const currentLevel = state.upgrades[id];
      const def = UPGRADE_DEFINITIONS[id];
      if (!def || currentLevel >= def.maxLevel) return state;
      const cost = getUpgradeCost(id, currentLevel);
      if (state.player.coins < cost) return state;
      return {
        ...state,
        player: { ...state.player, coins: state.player.coins - cost },
        upgrades: { ...state.upgrades, [id]: currentLevel + 1 },
      };
    }

    case "UPGRADE_PET": {
      if (!state.pet.unlocked) return state;
      const cost = getPetUpgradeCost(state.pet.level);
      if (state.player.coins < cost) return state;
      return {
        ...state,
        player: { ...state.player, coins: state.player.coins - cost },
        pet: { ...state.pet, level: state.pet.level + 1 },
      };
    }

    case "DISMISS_BOSS_WARNING":
      return { ...state, showBossWarning: false };

    case "REMOVE_FLOAT":
      return { ...state, damageFloats: state.damageFloats.filter((f) => f.id !== action.id) };

    case "REMOVE_LOOT":
      return { ...state, lootDrops: state.lootDrops.filter((l) => l.id !== action.id) };

    case "CLAIM_MISSION": {
      const mission = state.dailyMissions.find((m) => m.id === action.id);
      if (!mission || !mission.completed || mission.claimed) return state;
      return {
        ...state,
        player: {
          ...state.player,
          coins: state.player.coins + mission.rewardCoins,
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

    case "CLAIM_CHEST": {
      const chest = state.pendingChest;
      if (!chest) return state;
      let boosters = state.boosters;
      if (chest.booster) boosters = addBooster(boosters, chest.booster);
      return {
        ...state,
        pendingChest: null,
        player: {
          ...state.player,
          score: state.player.score + chest.scoreReward,
          coins: state.player.coins + chest.coinReward,
          chestsOpened: state.player.chestsOpened + 1,
        },
        boosters,
        round: state.round.phase === "playing"
          ? { ...state.round, score: state.round.score + chest.scoreReward }
          : state.round,
      };
    }

    case "DISMISS_CHEST":
      return { ...state, pendingChest: null };

    case "CLAIM_LUCKY_CHEST": {
      const chest = state.luckyChestData;
      if (!chest) return state;
      let boosters = state.boosters;
      if (chest.booster) boosters = addBooster(boosters, chest.booster);
      return {
        ...state,
        showLuckyChest: false,
        luckyChestData: null,
        player: {
          ...state.player,
          score: state.player.score + chest.scoreReward,
          coins: state.player.coins + chest.coinReward,
          chestsOpened: state.player.chestsOpened + 1,
        },
        boosters,
        round: state.round.phase === "playing"
          ? { ...state.round, score: state.round.score + chest.scoreReward }
          : state.round,
      };
    }

    case "DISMISS_LUCKY_CHEST":
      return { ...state, showLuckyChest: false, luckyChestData: null };

    default:
      return state;
  }
}

export function GameProvider({ children }: { children: ReactNode }) {
  const { user, playerStats, updatePlayerStats } = useAuth();
  const { recordMonsterEncounter, recordMonsterDefeat, getDamageModifier } = useMonsterMemory();
  const { recordKill: recordPlaystyleKill, recordChestOpen, recordSkillUsage, recordPlayTime, updateClassification } = usePlaystyleProfile();
  const { recordSpeciesKill, checkForEvents } = useWorldEvents();
  const [state, dispatch] = useReducer(gameReducer, undefined, createInitialState);
  const lastSaveRef = useRef<number>(0);
  const startTimeRef = useRef<number>(Date.now());
  const monsterSpawnTimeRef = useRef<number>(0);
  const lastKillTimeRef = useRef<number>(0);

  useEffect(() => {
    if (playerStats) {
      const saved = loadFromLocalStorage();
      // Load game state from Firestore (playerStats) with localStorage as fallback
      const upgrades = migrateUpgrades(
        (playerStats.upgrades ?? saved.upgrades) as Record<string, number> | undefined
      );
      const currentLevel = playerStats.currentLevel ?? saved.currentLevel ?? 1;
      const boosters = playerStats.boosters ?? saved.boosters ?? [];
      const dailyMissions = playerStats.dailyMissions ?? saved.dailyMissions;
      const missionDate = playerStats.missionDate ?? saved.missionDate;
      const pet = playerStats.pet ?? saved.pet ?? defaultPet();
      const skillCooldowns = playerStats.skillCooldowns ?? saved.skillCooldowns ?? {};

      dispatch({
        type: "LOAD_SAVE",
        partial: {
          player: playerStats,
          upgrades,
          currentLevel,
          boosters,
          dailyMissions,
          missionDate,
          pet,
          skillCooldowns,
          round: defaultRound(),
        },
      });
    }
  }, [playerStats?.uid]);

  useEffect(() => {
    if (state.round.phase !== "playing") return;
    const id = setInterval(() => dispatch({ type: "TICK_ROUND" }), 1000);
    return () => clearInterval(id);
  }, [state.round.phase]);

  useEffect(() => {
    if (!state.bossBattle.active || state.round.phase !== "playing") return;
    const id = setInterval(() => dispatch({ type: "TICK_BOSS" }), 1000);
    return () => clearInterval(id);
  }, [state.bossBattle.active, state.round.phase]);

  useEffect(() => {
    if (state.bossBattle.active && state.bossBattle.timeLeft === 0 && state.round.phase === "playing") {
      const t = setTimeout(() => dispatch({ type: "BOSS_TIMEOUT" }), 100);
      return () => clearTimeout(t);
    }
    return undefined;
  }, [state.bossBattle.timeLeft, state.bossBattle.active, state.round.phase]);

  useEffect(() => {
    if (state.round.phase !== "playing" || !state.pet.unlocked) return;
    const interval = getPetAttackInterval(state.pet.id, state.pet.level);
    const id = setInterval(() => dispatch({ type: "PET_ATTACK" }), interval);
    return () => clearInterval(id);
  }, [state.round.phase, state.pet.unlocked, state.pet.id, state.pet.level]);

  useEffect(() => {
    if (state.round.phase !== "playing") return;
    if (state.currentMonster?.isDefeated) {
      const t = setTimeout(() => dispatch({ type: "NEXT_MONSTER" }), 500);
      return () => clearTimeout(t);
    }
    return undefined;
  }, [state.currentMonster?.isDefeated, state.round.phase]);

  // Record monster encounter when monster spawns
  useEffect(() => {
    if (state.round.phase !== "playing") return;
    if (state.currentMonster && !state.currentMonster.isDefeated) {
      const speciesId = state.currentMonster.monster.id;
      recordMonsterEncounter(speciesId);
      monsterSpawnTimeRef.current = Date.now();
    }
  }, [state.currentMonster?.monster.id, state.currentMonster?.isDefeated, state.round.phase, recordMonsterEncounter]);

  // Record monster defeat and playstyle metrics
  useEffect(() => {
    if (state.round.phase !== "playing") return;
    if (state.currentMonster?.isDefeated) {
      const speciesId = state.currentMonster.monster.id;
      const isBoss = state.currentMonster.monster.isBoss ?? false;
      const timeToKill = (Date.now() - monsterSpawnTimeRef.current) / 1000;
      const timeSinceLastKill = lastKillTimeRef.current ? (Date.now() - lastKillTimeRef.current) / 1000 : timeToKill;
      
      // Record monster defeat (damage type will be tracked in tap handler)
      // For now, use "tap" as default damage type
      recordMonsterDefeat(speciesId, "tap", timeToKill, state.isThrottled);
      
      // Record playstyle kill
      recordPlaystyleKill(isBoss, timeSinceLastKill, "tap");
      
      // Record species kill for world events
      recordSpeciesKill(speciesId);
      
      // Check for world events
      checkForEvents();
      
      // Update species affinity
      // This will be handled by a separate system
      
      lastKillTimeRef.current = Date.now();
      
      // Update playstyle classification periodically
      if (state.player.monstersDefeated % 50 === 0) {
        updateClassification();
      }
    }
  }, [state.currentMonster?.isDefeated, state.currentMonster?.monster.id, state.currentMonster?.monster.isBoss, state.player.monstersDefeated, state.isThrottled, recordMonsterDefeat, recordPlaystyleKill, recordSpeciesKill, checkForEvents, updateClassification]);

  // Record chest opens
  useEffect(() => {
    if (state.pendingChest) {
      recordChestOpen();
    }
  }, [state.pendingChest, recordChestOpen]);

  // Record play time periodically
  useEffect(() => {
    const id = setInterval(() => {
      if (state.round.phase === "playing") {
        recordPlayTime(10); // Record 10 seconds every 10 seconds
      }
    }, 10000);
    return () => clearInterval(id);
  }, [state.round.phase, recordPlayTime]);

  useEffect(() => {
    if (!state.isThrottled) return;
    const t = setTimeout(() => dispatch({ type: "CLEAR_THROTTLE" }), THROTTLE_RESET_MS);
    return () => clearTimeout(t);
  }, [state.isThrottled]);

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
        // Save game state to Firestore
        upgrades: state.upgrades,
        currentLevel: state.currentLevel,
        boosters: state.boosters,
        dailyMissions: state.dailyMissions,
        missionDate: state.missionDate,
        pet: state.pet,
        skillCooldowns: state.skillCooldowns,
      };
      startTimeRef.current = now;
      // Also save to localStorage as fallback
      saveToLocalStorage({
        upgrades: state.upgrades,
        currentLevel: state.currentLevel,
        boosters: state.boosters,
        dailyMissions: state.dailyMissions,
        missionDate: state.missionDate,
        pet: state.pet,
        skillCooldowns: state.skillCooldowns,
      });
      try {
        await updatePlayerStats(statsToSave);
      } catch {
        // localStorage fallback already saved above
      }
    }, 10000);
    return () => clearInterval(id);
  }, [user, state]);

  const tap = useCallback((x: number, y: number) => dispatch({ type: "TAP", x, y }), []);
  const useSkill = useCallback(
    (skillId: SkillId, x?: number, y?: number) => {
      recordSkillUsage(skillId);
      dispatch({ type: "USE_SKILL", skillId, x, y });
    },
    [recordSkillUsage]
  );
  const buyUpgrade = useCallback((id: keyof UpgradeState) => dispatch({ type: "UPGRADE", id }), []);
  const upgradePet = useCallback(() => dispatch({ type: "UPGRADE_PET" }), []);
  const startRound = useCallback(() => dispatch({ type: "START_ROUND" }), []);
  const claimRoundReward = useCallback(
    (multiplier: 1 | 2) => dispatch({ type: "CLAIM_ROUND_REWARD", multiplier }),
    []
  );
  const dismissBossWarning = useCallback(() => dispatch({ type: "DISMISS_BOSS_WARNING" }), []);
  const claimMission = useCallback((id: string) => dispatch({ type: "CLAIM_MISSION", id }), []);
  const addBoosterToState = useCallback(
    (booster: ActiveBooster) => dispatch({ type: "ADD_BOOSTER", booster }),
    []
  );
  const addCoins = useCallback((amount: number) => dispatch({ type: "ADD_COINS", amount }), []);
  const addScore = useCallback((amount: number) => dispatch({ type: "ADD_SCORE", amount }), []);
  const toggleMute = useCallback(() => dispatch({ type: "TOGGLE_MUTE" }), []);
  const claimChest = useCallback(() => dispatch({ type: "CLAIM_CHEST" }), []);
  const dismissChest = useCallback(() => dispatch({ type: "DISMISS_CHEST" }), []);
  const claimLuckyChest = useCallback(() => dispatch({ type: "CLAIM_LUCKY_CHEST" }), []);
  const dismissLuckyChest = useCallback(() => dispatch({ type: "DISMISS_LUCKY_CHEST" }), []);

  return (
    <GameContext.Provider
      value={{
        state,
        dispatch,
        tap,
        useSkill,
        buyUpgrade,
        upgradePet,
        startRound,
        claimRoundReward,
        dismissBossWarning,
        claimMission,
        addBoosterToState,
        addCoins,
        addScore,
        toggleMute,
        formatN: formatNumber,
        getPetUpgradeCost: () => getPetUpgradeCost(state.pet.level),
        claimChest,
        dismissChest,
        claimLuckyChest,
        dismissLuckyChest,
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
