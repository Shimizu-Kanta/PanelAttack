import { createDefaultGame } from "../logic/gameLogic";
import { LocalGameState } from "../types";

const STORAGE_KEY = "panelattack.localGame.v1";
const STORAGE_VERSION = 1;

type PersistedLocalGame = {
  version: typeof STORAGE_VERSION;
  savedAt: string;
  state: LocalGameState;
};

export const loadLocalGame = (): LocalGameState => {
  if (!canUseLocalStorage()) {
    return createDefaultGame();
  }

  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return createDefaultGame();

    const parsed = JSON.parse(raw) as PersistedLocalGame | LocalGameState;
    if (isPersistedLocalGame(parsed)) {
      return parsed.state;
    }

    if (isLegacyLocalGameState(parsed)) {
      return parsed;
    }

    return createDefaultGame();
  } catch {
    return createDefaultGame();
  }
};

export const saveLocalGame = (state: LocalGameState) => {
  if (!canUseLocalStorage()) return;

  const persisted: PersistedLocalGame = {
    version: STORAGE_VERSION,
    savedAt: new Date().toISOString(),
    state,
  };

  localStorage.setItem(STORAGE_KEY, JSON.stringify(persisted));
};

export const clearLocalGame = () => {
  if (!canUseLocalStorage()) return;
  localStorage.removeItem(STORAGE_KEY);
};

const canUseLocalStorage = () => typeof localStorage !== "undefined";

const isPersistedLocalGame = (value: unknown): value is PersistedLocalGame => {
  const candidate = value as Partial<PersistedLocalGame>;
  return candidate.version === STORAGE_VERSION && isLegacyLocalGameState(candidate.state);
};

const isLegacyLocalGameState = (value: unknown): value is LocalGameState => {
  const candidate = value as Partial<LocalGameState>;
  return Boolean(
    candidate &&
      candidate.room &&
      Array.isArray(candidate.teams) &&
      Array.isArray(candidate.players) &&
      Array.isArray(candidate.panelDefs) &&
      Array.isArray(candidate.board) &&
      Array.isArray(candidate.requests) &&
      Array.isArray(candidate.events) &&
      Array.isArray(candidate.undoStack),
  );
};
