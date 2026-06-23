export type Difficulty = "easy" | "normal" | "hard";
export type RoomStatus = "waiting" | "playing" | "finished";
export type RevealStatus = "hidden" | "revealed";
export type RequestStatus = "pending" | "approved" | "rejected" | "cancelled";
export type EventVisibility = "public" | "gm";

export type Room = {
  id: string;
  roomName: string;
  status: RoomStatus;
  boardWidth: number;
  boardHeight: number;
  revealMode: "afterApproval" | "onRequest";
  stateVersion: number;
  createdAt: string;
  updatedAt: string;
};

export type Team = {
  id: string;
  name: string;
  color: string;
  score: number;
  penaltyPoints: number;
  bonusPoints: number;
  playerIds: string[];
};

export type Player = {
  id: string;
  name: string;
  teamId: string;
  displayOrder: number;
  isActive: boolean;
};

export type PanelDef = {
  id: string;
  panelNo: number;
  title: string;
  content: string;
  difficulty: Difficulty;
  memo?: string;
  bonusIds?: string[];
  createdAt: string;
};

export type BoardPanel = {
  id: string;
  panelNo: number;
  x: number;
  y: number;
  ownerTeamId: string | null;
  revealStatus: RevealStatus;
  requestStatus: "none" | "pending";
};

export type CaptureRequest = {
  id: string;
  panelId: string;
  teamId: string;
  playerId: string;
  evidenceUrl?: string;
  comment?: string;
  status: RequestStatus;
  submittedAt: string;
  reviewedAt?: string;
  reviewedBy?: string;
  gmDecisionNote?: string;
};

export type GameChange = {
  targetType: "panel" | "request" | "team" | "room" | "state";
  targetId: string;
  before: unknown;
  after: unknown;
};

export type GameEvent = {
  id: string;
  type:
    | "game_start"
    | "request_created"
    | "request_approved"
    | "request_rejected"
    | "panel_acquired"
    | "panel_revealed"
    | "panel_flipped"
    | "penalty_added"
    | "bonus_applied"
    | "manual_update"
    | "undo"
    | "game_end";
  message: string;
  visibility: EventVisibility;
  createdAt: string;
  createdBy: string;
  changes?: GameChange[];
  undoable: boolean;
  undoneByEventId?: string;
};

export type BonusDef = {
  id: string;
  name: string;
  description: string;
  triggerPanelIds: string[];
  effectType: "manual" | "reveal_around" | "extra_score" | "remove_panel";
  effectValue?: number;
  enabled: boolean;
};

export type GameSnapshot = {
  room: Room;
  teams: Team[];
  players: Player[];
  panelDefs: PanelDef[];
  board: BoardPanel[];
  requests: CaptureRequest[];
  selectedTeamId: string | null;
  selectedPlayerId: string | null;
};

export type UndoRecord = {
  id: string;
  label: string;
  before: GameSnapshot;
};

export type LocalGameState = GameSnapshot & {
  events: GameEvent[];
  bonuses: BonusDef[];
  undoStack: UndoRecord[];
};

export type PanelInputRow = {
  panelNo: number;
  title: string;
  content: string;
  difficulty: Difficulty;
  memo?: string;
  bonusIds?: string[];
};
