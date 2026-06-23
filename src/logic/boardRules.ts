import { BoardPanel, PanelDef, Team } from "../types";

export type AcquisitionResult = {
  board: BoardPanel[];
  acquiredPanelId: string;
  revealedPanelIds: string[];
  flippedPanelIds: string[];
};

export const createBoard = (panelDefs: PanelDef[], width: number, height: number): BoardPanel[] => {
  const total = width * height;
  const panels = panelDefs.slice(0, total);
  const centerIndex = Math.floor(height / 2) * width + Math.floor(width / 2);
  const initialRevealIndexes = new Set([0, centerIndex].filter((index) => index >= 0 && index < panels.length));

  return panels.map((panel, index) => ({
    id: panel.id,
    panelNo: panel.panelNo,
    x: index % width,
    y: Math.floor(index / width),
    ownerTeamId: null,
    revealStatus: initialRevealIndexes.has(index) ? "revealed" : "hidden",
    requestStatus: "none",
  }));
};

export const recalculateScores = (teams: Team[], board: BoardPanel[]): Team[] =>
  teams.map((team) => {
    const ownedCount = board.filter((panel) => panel.ownerTeamId === team.id).length;
    return {
      ...team,
      score: ownedCount + team.bonusPoints - team.penaltyPoints,
    };
  });

export const getPanelDef = (panelDefs: PanelDef[], panelId: string) =>
  panelDefs.find((panel) => panel.id === panelId) ?? null;

export const getPanelAt = (board: BoardPanel[], x: number, y: number) =>
  board.find((panel) => panel.x === x && panel.y === y) ?? null;

export const getAroundPanelIds = (board: BoardPanel[], source: BoardPanel) => {
  const ids: string[] = [];

  for (let dy = -1; dy <= 1; dy += 1) {
    for (let dx = -1; dx <= 1; dx += 1) {
      if (dx === 0 && dy === 0) continue;
      const panel = getPanelAt(board, source.x + dx, source.y + dy);
      if (panel && panel.revealStatus === "hidden") {
        ids.push(panel.id);
      }
    }
  }

  return ids;
};

export const getFlippedPanelIds = (board: BoardPanel[], source: BoardPanel, teamId: string) => {
  const directions = [
    [-1, -1],
    [0, -1],
    [1, -1],
    [-1, 0],
    [1, 0],
    [-1, 1],
    [0, 1],
    [1, 1],
  ];
  const flipped = new Set<string>();

  directions.forEach(([dx, dy]) => {
    const candidates: string[] = [];
    let x = source.x + dx;
    let y = source.y + dy;

    while (true) {
      const panel = getPanelAt(board, x, y);
      if (!panel || !panel.ownerTeamId) {
        candidates.length = 0;
        break;
      }

      if (panel.ownerTeamId === teamId) {
        break;
      }

      candidates.push(panel.id);
      x += dx;
      y += dy;
    }

    candidates.forEach((id) => flipped.add(id));
  });

  return [...flipped];
};

export const calculateAcquisition = (
  board: BoardPanel[],
  panelId: string,
  teamId: string,
  options: { revealAround?: boolean } = {},
): AcquisitionResult | null => {
  const source = board.find((panel) => panel.id === panelId);
  if (!source) return null;

  const revealedPanelIds = options.revealAround === false ? [] : getAroundPanelIds(board, source);
  const boardAfterClaim = board.map((panel) => {
    if (panel.id === panelId) {
      return {
        ...panel,
        ownerTeamId: teamId,
        revealStatus: "revealed" as const,
        requestStatus: "none" as const,
      };
    }

    if (revealedPanelIds.includes(panel.id)) {
      return {
        ...panel,
        revealStatus: "revealed" as const,
      };
    }

    return panel;
  });
  const claimedSource = boardAfterClaim.find((panel) => panel.id === panelId) ?? source;
  const flippedPanelIds = getFlippedPanelIds(boardAfterClaim, claimedSource, teamId);
  const nextBoard = boardAfterClaim.map((panel) => {
    if (flippedPanelIds.includes(panel.id)) {
      return {
        ...panel,
        ownerTeamId: teamId,
      };
    }

    return panel;
  });

  return {
    board: nextBoard,
    acquiredPanelId: panelId,
    revealedPanelIds,
    flippedPanelIds,
  };
};
