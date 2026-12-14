import { createInitialGameState, STORAGE_KEY } from './data';
import { GameStateSnapshot } from './types';

// Persistence disabled per user preference: each reload starts a fresh game cleanly.
export function loadGameState(): GameStateSnapshot {
  clearGameState();
  return createInitialGameState();
}

export function saveGameState(_state: GameStateSnapshot): void {
  // Intentionally no-op: progress is kept in memory only.
}

export function clearGameState(): void {
  try {
    window.localStorage.removeItem(STORAGE_KEY);
  } catch {
    // Ignore storage errors in restricted environments
  }
}
