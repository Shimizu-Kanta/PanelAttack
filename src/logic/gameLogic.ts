import {
  Difficulty,
  GameEvent,
  GameSnapshot,
  LocalGameState,
  PanelDef,
  PanelInputRow,
  Player,
  Team,
} from "../types";
import { createBoard } from "./boardRules";

export {
  calculateAcquisition,
  createBoard,
  getAroundPanelIds,
  getFlippedPanelIds,
  getPanelAt,
  getPanelDef,
  recalculateScores,
} from "./boardRules";

const TEAM_COLORS = ["#2563eb", "#dc2626", "#16a34a", "#d97706", "#7c3aed", "#0891b2"];

export const nowIso = () => new Date().toISOString();

export const createId = (prefix: string) =>
  `${prefix}_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 8)}`;

export const createEvent = (
  message: string,
  type: GameEvent["type"],
  visibility: GameEvent["visibility"] = "public",
  createdBy = "system",
  undoable = false,
): GameEvent => ({
  id: createId("event"),
  type,
  message,
  visibility,
  createdAt: nowIso(),
  createdBy,
  undoable,
});

export const samplePanelRows = (count: number): PanelInputRow[] =>
  Array.from({ length: count }, (_, index) => {
    const panelNo = index + 1;
    const difficulty: Difficulty = panelNo % 5 === 0 ? "hard" : panelNo % 2 === 0 ? "normal" : "easy";

    return {
      panelNo,
      title: `サンプルパネル ${panelNo}`,
      content: `${panelNo}番の条件を満たす証拠を提出する`,
      difficulty,
      memo: difficulty === "hard" ? "GM確認推奨" : "",
      bonusIds: panelNo === 7 ? ["bonus_manual"] : [],
    };
  });

export const createPanelDefs = (rows: PanelInputRow[]): PanelDef[] =>
  rows.map((row) => ({
    id: `panel_${row.panelNo}`,
    panelNo: row.panelNo,
    title: row.title.trim(),
    content: row.content.trim(),
    difficulty: row.difficulty,
    memo: row.memo?.trim() || "",
    bonusIds: row.bonusIds ?? [],
    createdAt: nowIso(),
  }));

export const createDefaultGame = (): LocalGameState => {
  const roomId = "local-room";
  const teams: Team[] = [
    {
      id: "team_blue",
      name: "Blue",
      color: TEAM_COLORS[0],
      score: 0,
      penaltyPoints: 0,
      bonusPoints: 0,
      playerIds: ["player_blue_1", "player_blue_2"],
    },
    {
      id: "team_red",
      name: "Red",
      color: TEAM_COLORS[1],
      score: 0,
      penaltyPoints: 0,
      bonusPoints: 0,
      playerIds: ["player_red_1", "player_red_2"],
    },
  ];
  const players: Player[] = [
    { id: "player_blue_1", name: "Blue 1", teamId: "team_blue", displayOrder: 1, isActive: true },
    { id: "player_blue_2", name: "Blue 2", teamId: "team_blue", displayOrder: 2, isActive: true },
    { id: "player_red_1", name: "Red 1", teamId: "team_red", displayOrder: 3, isActive: true },
    { id: "player_red_2", name: "Red 2", teamId: "team_red", displayOrder: 4, isActive: true },
  ];
  const panelDefs = createPanelDefs(samplePanelRows(25));
  const board = createBoard(panelDefs, 5, 5);

  return {
    room: {
      id: roomId,
      roomName: "PanelAttack ローカルデモ",
      status: "waiting",
      boardWidth: 5,
      boardHeight: 5,
      revealMode: "afterApproval",
      stateVersion: 1,
      createdAt: nowIso(),
      updatedAt: nowIso(),
    },
    teams,
    players,
    panelDefs,
    board,
    requests: [],
    events: [
      createEvent("ローカルデモを作成しました", "manual_update", "public", "system", false),
      createEvent("初期公開パネルを設定しました", "panel_revealed", "public", "system", false),
    ],
    bonuses: [
      {
        id: "bonus_manual",
        name: "GM判断ボーナス",
        description: "達成時にGMが追加処理を行うためのメモ用ボーナスです。",
        triggerPanelIds: ["panel_7"],
        effectType: "manual",
        enabled: true,
      },
    ],
    selectedTeamId: "team_blue",
    selectedPlayerId: "player_blue_1",
    undoStack: [],
  };
};

export const snapshotGame = (state: LocalGameState): GameSnapshot => ({
  room: structuredClone(state.room),
  teams: structuredClone(state.teams),
  players: structuredClone(state.players),
  panelDefs: structuredClone(state.panelDefs),
  board: structuredClone(state.board),
  requests: structuredClone(state.requests),
  selectedTeamId: state.selectedTeamId,
  selectedPlayerId: state.selectedPlayerId,
});

export const restoreSnapshot = (state: LocalGameState, snapshot: GameSnapshot): LocalGameState => ({
  ...state,
  room: structuredClone(snapshot.room),
  teams: structuredClone(snapshot.teams),
  players: structuredClone(snapshot.players),
  panelDefs: structuredClone(snapshot.panelDefs),
  board: structuredClone(snapshot.board),
  requests: structuredClone(snapshot.requests),
  selectedTeamId: snapshot.selectedTeamId,
  selectedPlayerId: snapshot.selectedPlayerId,
});

export const validatePanelRows = (rows: PanelInputRow[], requiredCount: number) => {
  const messages: string[] = [];
  const seen = new Set<number>();

  rows.forEach((row, index) => {
    if (!row.panelNo || Number.isNaN(row.panelNo)) messages.push(`${index + 1}行目: No が不正です`);
    if (seen.has(row.panelNo)) messages.push(`${index + 1}行目: No ${row.panelNo} が重複しています`);
    seen.add(row.panelNo);
    if (!row.title.trim()) messages.push(`${index + 1}行目: タイトルが空です`);
    if (!row.content.trim()) messages.push(`${index + 1}行目: 内容が空です`);
    if (!["easy", "normal", "hard"].includes(row.difficulty)) messages.push(`${index + 1}行目: 難易度が不正です`);
    if (row.content.length > 600) messages.push(`${index + 1}行目: 内容が長すぎます`);
  });

  if (rows.length < requiredCount) {
    messages.push(`盤面には ${requiredCount} 件必要ですが、現在 ${rows.length} 件です`);
  }

  return messages;
};

export const parseCsv = (csv: string): PanelInputRow[] => {
  const lines = csv.trim().split(/\r?\n/).filter(Boolean);
  if (lines.length <= 1) return [];

  return lines.slice(1).map((line) => {
    const columns = splitCsvLine(line);
    return {
      panelNo: Number(columns[0]),
      title: columns[1] ?? "",
      content: columns[2] ?? "",
      difficulty: normalizeDifficulty(columns[3]),
      memo: columns[4] ?? "",
      bonusIds: (columns[5] ?? "")
        .split("|")
        .map((value) => value.trim())
        .filter(Boolean),
    };
  });
};

export const toCsv = (rows: PanelInputRow[]) => {
  const header = "panelNo,title,content,difficulty,memo,bonusIds";
  const body = rows.map((row) =>
    [
      row.panelNo,
      row.title,
      row.content,
      row.difficulty,
      row.memo ?? "",
      (row.bonusIds ?? []).join("|"),
    ]
      .map((value) => csvEscape(String(value)))
      .join(","),
  );

  return [header, ...body].join("\n");
};

export const parseJson = (json: string): PanelInputRow[] => {
  const parsed = JSON.parse(json) as { panels?: PanelInputRow[] };
  const panels = Array.isArray(parsed.panels) ? parsed.panels : [];

  return panels.map((row) => ({
    panelNo: Number(row.panelNo),
    title: String(row.title ?? ""),
    content: String(row.content ?? ""),
    difficulty: normalizeDifficulty(row.difficulty),
    memo: row.memo ? String(row.memo) : "",
    bonusIds: Array.isArray(row.bonusIds) ? row.bonusIds.map(String) : [],
  }));
};

export const toJson = (rows: PanelInputRow[]) => JSON.stringify({ panels: rows }, null, 2);

export const panelDefsToRows = (panelDefs: PanelDef[]): PanelInputRow[] =>
  panelDefs
    .slice()
    .sort((a, b) => a.panelNo - b.panelNo)
    .map((panel) => ({
      panelNo: panel.panelNo,
      title: panel.title,
      content: panel.content,
      difficulty: panel.difficulty,
      memo: panel.memo ?? "",
      bonusIds: panel.bonusIds ?? [],
    }));

const normalizeDifficulty = (value: unknown): Difficulty => {
  if (value === "normal" || value === "hard") return value;
  return "easy";
};

const csvEscape = (value: string) => {
  if (/[",\n]/.test(value)) {
    return `"${value.replace(/"/g, '""')}"`;
  }

  return value;
};

const splitCsvLine = (line: string) => {
  const columns: string[] = [];
  let current = "";
  let inQuotes = false;

  for (let index = 0; index < line.length; index += 1) {
    const char = line[index];
    const next = line[index + 1];

    if (char === '"' && inQuotes && next === '"') {
      current += '"';
      index += 1;
      continue;
    }

    if (char === '"') {
      inQuotes = !inQuotes;
      continue;
    }

    if (char === "," && !inQuotes) {
      columns.push(current);
      current = "";
      continue;
    }

    current += char;
  }

  columns.push(current);
  return columns;
};
