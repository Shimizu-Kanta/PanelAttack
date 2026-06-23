import { calculateAcquisition, createBoard, recalculateScores } from "./boardRules";
import {
  createEvent,
  createPanelDefs,
  nowIso,
  restoreSnapshot,
  samplePanelRows,
  snapshotGame,
  validatePanelRows,
} from "./gameLogic";
import { LocalGameState, PanelInputRow, Team } from "../types";

export type CreateRoomParams = {
  roomName: string;
  width: number;
  height: number;
  teams: Pick<Team, "name" | "color">[];
  playersPerTeam: number;
};

export type PanelRowsUpdateResult = {
  state: LocalGameState;
  ok: boolean;
  messages: string[];
};

const TEAM_COLORS = ["#2563eb", "#dc2626", "#16a34a", "#d97706", "#7c3aed", "#0891b2"];

export const createRoomCommand = (state: LocalGameState, params: CreateRoomParams): LocalGameState => {
  const createdAt = nowIso();
  const teams: Team[] = params.teams.map((team, index) => ({
    id: `team_${index + 1}`,
    name: team.name || `Team ${index + 1}`,
    color: team.color || TEAM_COLORS[index % TEAM_COLORS.length],
    score: 0,
    penaltyPoints: 0,
    bonusPoints: 0,
    playerIds: Array.from({ length: params.playersPerTeam }, (_, playerIndex) => `player_${index + 1}_${playerIndex + 1}`),
  }));
  const players = teams.flatMap((team, teamIndex) =>
    Array.from({ length: params.playersPerTeam }, (_, playerIndex) => ({
      id: `player_${teamIndex + 1}_${playerIndex + 1}`,
      name: `${team.name || `Team ${teamIndex + 1}`} ${playerIndex + 1}`,
      teamId: team.id,
      displayOrder: teamIndex * params.playersPerTeam + playerIndex + 1,
      isActive: true,
    })),
  );
  const count = params.width * params.height;
  const panelDefs = createPanelDefs(samplePanelRows(count));
  const board = createBoard(panelDefs, params.width, params.height);

  return {
    ...state,
    room: {
      id: "local-room",
      roomName: params.roomName || "PanelAttack ローカルゲーム",
      status: "waiting",
      boardWidth: params.width,
      boardHeight: params.height,
      revealMode: "afterApproval",
      stateVersion: 1,
      createdAt,
      updatedAt: createdAt,
    },
    teams: recalculateScores(teams, board),
    players,
    panelDefs,
    board,
    requests: [],
    events: [createEvent("新規ローカルゲームを作成しました", "manual_update", "public", "GM", false)],
    selectedTeamId: teams[0]?.id ?? null,
    selectedPlayerId: players[0]?.id ?? null,
    undoStack: [],
  };
};

export const updatePanelRowsCommand = (state: LocalGameState, rows: PanelInputRow[]): PanelRowsUpdateResult => {
  const requiredCount = state.room.boardWidth * state.room.boardHeight;
  const messages = validatePanelRows(rows, requiredCount);

  if (messages.length > 0) {
    return { state, ok: false, messages };
  }

  const before = snapshotGame(state);
  const panelDefs = createPanelDefs(rows);
  const board = createBoard(panelDefs, state.room.boardWidth, state.room.boardHeight);
  const event = createEvent("パネル定義を更新し、盤面を再生成しました", "manual_update", "gm", "GM", true);

  return {
    state: {
      ...state,
      panelDefs,
      board,
      requests: [],
      teams: recalculateScores(state.teams, board),
      room: {
        ...state.room,
        status: "waiting",
        stateVersion: state.room.stateVersion + 1,
        updatedAt: nowIso(),
      },
      events: [event, ...state.events],
      undoStack: [{ id: event.id, label: event.message, before }, ...state.undoStack].slice(0, 20),
    },
    ok: true,
    messages: [],
  };
};

export const selectPlayerCommand = (state: LocalGameState, teamId: string, playerId: string): LocalGameState => ({
  ...state,
  selectedTeamId: teamId,
  selectedPlayerId: playerId,
});

export const submitRequestCommand = (
  state: LocalGameState,
  panelId: string,
  evidenceUrl: string,
  comment: string,
): LocalGameState => {
  const selectedTeam = state.teams.find((team) => team.id === state.selectedTeamId);
  const selectedPlayer = state.players.find((player) => player.id === state.selectedPlayerId);
  const panel = state.board.find((item) => item.id === panelId);

  if (!selectedTeam || !selectedPlayer || !panel || panel.revealStatus !== "revealed") {
    return state;
  }

  const request = {
    id: `request_${Date.now().toString(36)}`,
    panelId,
    teamId: selectedTeam.id,
    playerId: selectedPlayer.id,
    evidenceUrl,
    comment,
    status: "pending" as const,
    submittedAt: nowIso(),
  };
  const board = state.board.map((item) =>
    item.id === panelId ? { ...item, requestStatus: "pending" as const } : item,
  );
  const event = createEvent(
    `${selectedTeam.name} がパネル ${panel.panelNo} に申請しました`,
    "request_created",
    "public",
    selectedPlayer.name,
    false,
  );

  return {
    ...state,
    board,
    requests: [request, ...state.requests],
    events: [event, ...state.events],
  };
};

export const approveRequestCommand = (state: LocalGameState, requestId: string): LocalGameState => {
  const request = state.requests.find((item) => item.id === requestId);
  if (!request || request.status !== "pending") return state;

  return acquirePanelCommand(state, request.panelId, request.teamId, {
    requestId,
    createdBy: "GM",
  });
};

export const rejectRequestCommand = (state: LocalGameState, requestId: string, note = ""): LocalGameState => {
  const request = state.requests.find((item) => item.id === requestId);
  if (!request || request.status !== "pending") return state;

  const before = snapshotGame(state);
  const panel = state.board.find((item) => item.id === request.panelId);
  const team = state.teams.find((item) => item.id === request.teamId);
  const event = createEvent(
    `${team?.name ?? "チーム"} のパネル ${panel?.panelNo ?? ""} 申請を却下しました`,
    "request_rejected",
    "public",
    "GM",
    true,
  );
  const requests = state.requests.map((item) =>
    item.id === requestId
      ? { ...item, status: "rejected" as const, reviewedAt: nowIso(), reviewedBy: "GM", gmDecisionNote: note }
      : item,
  );
  const hasOtherPending = requests.some((item) => item.panelId === request.panelId && item.status === "pending");
  const board = state.board.map((item) =>
    item.id === request.panelId
      ? { ...item, requestStatus: hasOtherPending ? ("pending" as const) : ("none" as const) }
      : item,
  );

  return {
    ...state,
    board,
    requests,
    events: [event, ...state.events],
    undoStack: [{ id: event.id, label: event.message, before }, ...state.undoStack].slice(0, 20),
  };
};

export const manualAcquireCommand = (state: LocalGameState, panelId: string, teamId: string): LocalGameState =>
  acquirePanelCommand(state, panelId, teamId, {
    createdBy: "GM",
    eventMessage: "GMが手動でパネル取得を反映しました",
  });

export const revealPanelCommand = (state: LocalGameState, panelId: string): LocalGameState => {
  const panel = state.board.find((item) => item.id === panelId);
  if (!panel || panel.revealStatus === "revealed") return state;

  const before = snapshotGame(state);
  const board = state.board.map((item) =>
    item.id === panelId ? { ...item, revealStatus: "revealed" as const } : item,
  );
  const event = createEvent(`GMがパネル ${panel.panelNo} を公開しました`, "panel_revealed", "public", "GM", true);

  return {
    ...state,
    board,
    events: [event, ...state.events],
    undoStack: [{ id: event.id, label: event.message, before }, ...state.undoStack].slice(0, 20),
  };
};

export const addPenaltyCommand = (state: LocalGameState, teamId: string, points: number): LocalGameState => {
  if (!Number.isFinite(points) || points <= 0) return state;

  const before = snapshotGame(state);
  const team = state.teams.find((item) => item.id === teamId);
  if (!team) return state;

  const teams = recalculateScores(
    state.teams.map((item) => (item.id === teamId ? { ...item, penaltyPoints: item.penaltyPoints + points } : item)),
    state.board,
  );
  const event = createEvent(`${team.name} に ${points} 点のペナルティを追加しました`, "penalty_added", "public", "GM", true);

  return {
    ...state,
    teams,
    events: [event, ...state.events],
    undoStack: [{ id: event.id, label: event.message, before }, ...state.undoStack].slice(0, 20),
  };
};

export const addBonusCommand = (state: LocalGameState, teamId: string, points: number): LocalGameState => {
  if (!Number.isFinite(points) || points <= 0) return state;

  const before = snapshotGame(state);
  const team = state.teams.find((item) => item.id === teamId);
  if (!team) return state;

  const teams = recalculateScores(
    state.teams.map((item) => (item.id === teamId ? { ...item, bonusPoints: item.bonusPoints + points } : item)),
    state.board,
  );
  const event = createEvent(`${team.name} に ${points} 点のボーナスを追加しました`, "bonus_applied", "public", "GM", true);

  return {
    ...state,
    teams,
    events: [event, ...state.events],
    undoStack: [{ id: event.id, label: event.message, before }, ...state.undoStack].slice(0, 20),
  };
};

export const undoLastCommand = (state: LocalGameState): LocalGameState => {
  const [record, ...rest] = state.undoStack;
  if (!record) return state;

  const event = createEvent(`取り消し: ${record.label}`, "undo", "public", "GM", false);
  const restored = restoreSnapshot(state, record.before);

  return {
    ...restored,
    events: [event, ...state.events],
    undoStack: rest,
  };
};

export const endGameCommand = (state: LocalGameState): LocalGameState => {
  if (state.room.status === "finished") return state;

  const before = snapshotGame(state);
  const event = createEvent("ゲームを終了しました", "game_end", "public", "GM", true);

  return {
    ...state,
    room: {
      ...state.room,
      status: "finished",
      updatedAt: nowIso(),
    },
    events: [event, ...state.events],
    undoStack: [{ id: event.id, label: event.message, before }, ...state.undoStack].slice(0, 20),
  };
};

const acquirePanelCommand = (
  state: LocalGameState,
  panelId: string,
  teamId: string,
  options: { revealAround?: boolean; requestId?: string; createdBy?: string; eventMessage?: string } = {},
): LocalGameState => {
  const source = state.board.find((panel) => panel.id === panelId);
  const team = state.teams.find((item) => item.id === teamId);
  if (!source || !team) return state;

  const acquisition = calculateAcquisition(state.board, panelId, teamId, {
    revealAround: options.revealAround,
  });
  if (!acquisition) return state;

  const before = snapshotGame(state);
  const requests = state.requests.map((request) => {
    if (request.id === options.requestId) {
      return {
        ...request,
        status: "approved" as const,
        reviewedAt: nowIso(),
        reviewedBy: options.createdBy ?? "GM",
      };
    }

    if (request.panelId === panelId && request.status === "pending") {
      return {
        ...request,
        status: "rejected" as const,
        reviewedAt: nowIso(),
        reviewedBy: options.createdBy ?? "GM",
        gmDecisionNote: "同一パネルの承認済み申請があるため自動却下",
      };
    }

    return request;
  });
  const teams = recalculateScores(state.teams, acquisition.board);
  const event = createEvent(
    options.eventMessage ??
      `${team.name} がパネル ${source.panelNo} を取得しました。周囲 ${acquisition.revealedPanelIds.length} 件公開、反転 ${acquisition.flippedPanelIds.length} 件。`,
    options.requestId ? "request_approved" : "panel_acquired",
    "public",
    options.createdBy ?? "GM",
    true,
  );

  return {
    ...state,
    room: {
      ...state.room,
      status: state.room.status === "waiting" ? "playing" : state.room.status,
      stateVersion: state.room.stateVersion + 1,
      updatedAt: nowIso(),
    },
    board: acquisition.board,
    requests,
    teams,
    events: [event, ...state.events],
    undoStack: [{ id: event.id, label: event.message, before }, ...state.undoStack].slice(0, 20),
  };
};
