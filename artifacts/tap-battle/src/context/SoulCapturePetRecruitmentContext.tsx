import { createContext, useContext, useState, useCallback, useEffect, ReactNode } from "react";
import { useAuth } from "./AuthContext";
import type { SoulCaptureAttempt, PetRecruit, Nemesis } from "../systems/phase3/soulCapturePetRecruitment";
import {
  calculateCaptureChance,
  attemptSoulCapture,
  createPetRecruit,
  createNemesis,
  addPetExperience as addPetExperienceFn,
  increasePetLoyalty as increasePetLoyaltyFn,
  calculateLoyaltyModifier,
  generateCaptureNotification,
  generateLevelUpNotification,
  isMonsterNemesis,
  getNemesisBySpecies,
} from "../systems/phase3/soulCapturePetRecruitment";

interface SoulCapturePetRecruitmentContextValue {
  pets: PetRecruit[];
  nemeses: Nemesis[];
  captureHistory: SoulCaptureAttempt[];
  attemptCapture: (monsterId: string, monsterName: string, speciesId: string, monsterDefeats: number, monsterLevel: number, playerLevel: number, isBoss: boolean) => SoulCaptureAttempt;
  addExperienceToPet: (petId: string, experience: number) => void;
  increasePetLoyalty: (petId: string, amount: number) => void;
  getCaptureNotification: (attempt: SoulCaptureAttempt) => string;
  getLevelUpNotification: (pet: PetRecruit) => string;
  isNemesis: (speciesId: string) => boolean;
  getNemesis: (speciesId: string) => Nemesis | null;
}

const SoulCapturePetRecruitmentContext = createContext<SoulCapturePetRecruitmentContextValue | null>(null);

export function SoulCapturePetRecruitmentProvider({ children }: { children: ReactNode }) {
  const { playerStats, updatePlayerStats } = useAuth();
  const [pets, setPets] = useState<PetRecruit[]>([]);
  const [nemeses, setNemeses] = useState<Nemesis[]>([]);
  const [captureHistory, setCaptureHistory] = useState<SoulCaptureAttempt[]>([]);
  const [isReady, setIsReady] = useState(false);

  // Initialize provider
  useEffect(() => {
    try {
      setIsReady(true);
    } catch (error) {
      console.error("Failed to initialize soul capture provider:", error);
      setIsReady(true); // Still mark as ready to prevent blocking
    }
  }, []);

  const attemptCapture = useCallback((
    monsterId: string,
    monsterName: string,
    speciesId: string,
    monsterDefeats: number,
    monsterLevel: number,
    playerLevel: number,
    isBoss: boolean
  ): SoulCaptureAttempt => {
    const captureChance = calculateCaptureChance(monsterDefeats, monsterLevel, playerLevel, isBoss);
    const attempt = attemptSoulCapture(monsterId, monsterName, speciesId, captureChance);
    
    setCaptureHistory(prev => [...prev, attempt]);

    if (attempt.isSuccessful) {
      const baseDamage = 10 + monsterLevel * 5;
      const newPet = createPetRecruit(speciesId, monsterName, baseDamage);
      setPets(prev => [...prev, newPet]);
    } else {
      const newNemesis = createNemesis(speciesId, monsterName, monsterDefeats);
      setNemeses(prev => [...prev, newNemesis]);
    }

    return attempt;
  }, []);

  const addExperienceToPet = useCallback((petId: string, experience: number) => {
    setPets(prev => {
      return prev.map(pet => {
        if (pet.id === petId) {
          return addPetExperienceFn(pet, experience);
        }
        return pet;
      });
    });
  }, []);

  const increasePetLoyalty = useCallback((petId: string, amount: number) => {
    setPets(prev => {
      return prev.map(pet => {
        if (pet.id === petId) {
          return increasePetLoyaltyFn(pet, amount);
        }
        return pet;
      });
    });
  }, []);

  const getCaptureNotification = useCallback((attempt: SoulCaptureAttempt): string => {
    return generateCaptureNotification(attempt);
  }, []);

  const getLevelUpNotification = useCallback((pet: PetRecruit): string => {
    return generateLevelUpNotification(pet);
  }, []);

  const isNemesis = useCallback((speciesId: string): boolean => {
    return isMonsterNemesis(speciesId, nemeses);
  }, [nemeses]);

  const getNemesis = useCallback((speciesId: string): Nemesis | null => {
    return getNemesisBySpecies(speciesId, nemeses);
  }, [nemeses]);

  return (
    <SoulCapturePetRecruitmentContext.Provider
      value={{
        pets,
        nemeses,
        captureHistory,
        attemptCapture,
        addExperienceToPet,
        increasePetLoyalty,
        getCaptureNotification,
        getLevelUpNotification,
        isNemesis,
        getNemesis,
      }}
    >
      {children}
    </SoulCapturePetRecruitmentContext.Provider>
  );
}

export function useSoulCapturePetRecruitment() {
  const ctx = useContext(SoulCapturePetRecruitmentContext);
  if (!ctx) throw new Error("useSoulCapturePetRecruitment must be used inside SoulCapturePetRecruitmentProvider");
  return ctx;
}
