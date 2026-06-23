import { describe, expect, it } from "vitest";
import {
  calculateAcquisition,
  createBoard,
  getAroundPanelIds,
  getFlippedPanelIds,
  recalculateScores,
} from "./boardRules";
import { BoardPanel, PanelDef, Team } from "../types";

const createPanelDefs = (count: number): PanelDef[] =>
  Array.from({ length: count }, (_, index) => ({
    id: `panel_${index + 1}`,
    panelNo: index + 1,
    title: `Panel ${index + 1}`,
    content: `Content ${index + 1}`,
    difficulty: "easy",
    createdAt: "2026-06-24T00:00:00.000Z",
  }));

const createTeams = (): Team[] => [
  {
    id: "blue",
    name: "Blue",
    color: "#2563eb",
    score: 0,
    penaltyPoints: 0,
    bonusPoints: 0,
    playerIds: [],
  },
  {
    id: "red",
    name: "Red",
    color: "#dc2626",
    score: 0,
    penaltyPoints: 0,
    bonusPoints: 0,
    playerIds: [],
  },
];

const withOwners = (board: BoardPanel[], ownerByPanelNo: Record<number, string>) =>
  board.map((panel) => ({
    ...panel,
    ownerTeamId: ownerByPanelNo[panel.panelNo] ?? panel.ownerTeamId,
  }));

describe("board rules", () => {
  it("creates a numbered board and reveals the first and center panels", () => {
    const board = createBoard(createPanelDefs(25), 5, 5);

    expect(board).toHaveLength(25);
    expect(board[0]).toMatchObject({ panelNo: 1, x: 0, y: 0, revealStatus: "revealed" });
    expect(board[12]).toMatchObject({ panelNo: 13, x: 2, y: 2, revealStatus: "revealed" });
    expect(board[1].revealStatus).toBe("hidden");
  });

  it("returns hidden surrounding panels only", () => {
    const board = createBoard(createPanelDefs(25), 5, 5);
    const source = board[12];

    expect(getAroundPanelIds(board, source)).toEqual([
      "panel_7",
      "panel_8",
      "panel_9",
      "panel_12",
      "panel_14",
      "panel_17",
      "panel_18",
      "panel_19",
    ]);
  });

  it("flips panels captured between the acquired panel and an owned panel", () => {
    const board = withOwners(createBoard(createPanelDefs(25), 5, 5), {
      11: "blue",
      12: "red",
    });
    const source = board.find((panel) => panel.panelNo === 13)!;

    expect(getFlippedPanelIds(board, source, "blue")).toEqual(["panel_12"]);
  });

  it("applies acquisition, surrounding reveal, flipping, and score recalculation", () => {
    const board = withOwners(createBoard(createPanelDefs(25), 5, 5), {
      11: "blue",
      12: "red",
    });
    const result = calculateAcquisition(board, "panel_13", "blue");

    expect(result).not.toBeNull();
    expect(result?.acquiredPanelId).toBe("panel_13");
    expect(result?.flippedPanelIds).toEqual(["panel_12"]);
    expect(result?.revealedPanelIds).toContain("panel_7");

    const nextBoard = result!.board;
    expect(nextBoard.find((panel) => panel.id === "panel_12")?.ownerTeamId).toBe("blue");
    expect(nextBoard.find((panel) => panel.id === "panel_13")?.ownerTeamId).toBe("blue");
    expect(nextBoard.find((panel) => panel.id === "panel_7")?.revealStatus).toBe("revealed");

    const teams = recalculateScores(createTeams(), nextBoard);
    expect(teams.find((team) => team.id === "blue")?.score).toBe(3);
    expect(teams.find((team) => team.id === "red")?.score).toBe(0);
  });

  it("keeps surrounding panels hidden when revealAround is disabled", () => {
    const board = createBoard(createPanelDefs(25), 5, 5);
    const result = calculateAcquisition(board, "panel_13", "blue", { revealAround: false });

    expect(result?.revealedPanelIds).toEqual([]);
    expect(result?.board.find((panel) => panel.id === "panel_7")?.revealStatus).toBe("hidden");
  });
});
