import { createContext, ReactNode, useContext, useEffect, useMemo, useState } from "react";
import {
  addBonusCommand,
  addPenaltyCommand,
  approveRequestCommand,
  CreateRoomParams,
  createRoomCommand,
  endGameCommand,
  manualAcquireCommand,
  rejectRequestCommand,
  revealPanelCommand,
  selectPlayerCommand,
  submitRequestCommand,
  undoLastCommand,
  updatePanelRowsCommand,
} from "../logic/gameCommands";
import {
  createDefaultGame,
} from "../logic/gameLogic";
import { loadLocalGame, saveLocalGame } from "../services/localGameStorage";
import { LocalGameState, PanelInputRow } from "../types";

type GameContextValue = {
  game: LocalGameState;
  resetDemo: () => void;
  createRoom: (params: CreateRoomParams) => void;
  updatePanelRows: (rows: PanelInputRow[]) => { ok: boolean; messages: string[] };
  selectPlayer: (teamId: string, playerId: string) => void;
  submitRequest: (panelId: string, evidenceUrl: string, comment: string) => void;
  approveRequest: (requestId: string) => void;
  rejectRequest: (requestId: string, note?: string) => void;
  manualAcquire: (panelId: string, teamId: string) => void;
  revealPanel: (panelId: string) => void;
  addPenalty: (teamId: string, points: number) => void;
  addBonus: (teamId: string, points: number) => void;
  undoLast: () => void;
  endGame: () => void;
};

const GameContext = createContext<GameContextValue | null>(null);

export const GameProvider = ({ children }: { children: ReactNode }) => {
  const [game, setGame] = useState<LocalGameState>(() => loadLocalGame());

  useEffect(() => {
    saveLocalGame(game);
  }, [game]);

  const value = useMemo<GameContextValue>(
    () => ({
      game,
      resetDemo: () => setGame(createDefaultGame()),
      createRoom: (params) => {
        setGame((current) => createRoomCommand(current, params));
      },
      updatePanelRows: (rows) => {
        const result = updatePanelRowsCommand(game, rows);
        if (result.ok) setGame(result.state);
        return { ok: result.ok, messages: result.messages };
      },
      selectPlayer: (teamId, playerId) => {
        setGame((current) => selectPlayerCommand(current, teamId, playerId));
      },
      submitRequest: (panelId, evidenceUrl, comment) => {
        setGame((current) => submitRequestCommand(current, panelId, evidenceUrl, comment));
      },
      approveRequest: (requestId) => {
        setGame((current) => approveRequestCommand(current, requestId));
      },
      rejectRequest: (requestId, note = "") => {
        setGame((current) => rejectRequestCommand(current, requestId, note));
      },
      manualAcquire: (panelId, teamId) => {
        setGame((current) => manualAcquireCommand(current, panelId, teamId));
      },
      revealPanel: (panelId) => {
        setGame((current) => revealPanelCommand(current, panelId));
      },
      addPenalty: (teamId, points) => {
        setGame((current) => addPenaltyCommand(current, teamId, points));
      },
      addBonus: (teamId, points) => {
        setGame((current) => addBonusCommand(current, teamId, points));
      },
      undoLast: () => {
        setGame((current) => undoLastCommand(current));
      },
      endGame: () => {
        setGame((current) => endGameCommand(current));
      },
    }),
    [game],
  );

  return <GameContext.Provider value={value}>{children}</GameContext.Provider>;
};

export const useGame = () => {
  const value = useContext(GameContext);
  if (!value) {
    throw new Error("useGame must be used inside GameProvider");
  }

  return value;
};
