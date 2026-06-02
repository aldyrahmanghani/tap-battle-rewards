import type { GameState } from "../types";

const STORAGE_KEY = "tapbattle_save";

export function saveToLocalStorage(state: Partial<GameState>): void {
  try {
    const existing = loadFromLocalStorage();
    const merged = { ...existing, ...state, savedAt: Date.now() };
    localStorage.setItem(STORAGE_KEY, JSON.stringify(merged));
  } catch {
    // storage quota exceeded — silently fail
  }
}

export function loadFromLocalStorage(): Partial<GameState> & { savedAt?: number } {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return {};
    return JSON.parse(raw);
  } catch {
    return {};
  }
}

export function clearLocalStorage(): void {
  localStorage.removeItem(STORAGE_KEY);
}
