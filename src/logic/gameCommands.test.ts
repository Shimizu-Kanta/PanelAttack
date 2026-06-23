import { describe, expect, it } from "vitest";
import {
  addBonusCommand,
  addPenaltyCommand,
  approveRequestCommand,
  manualAcquireCommand,
  rejectRequestCommand,
  submitRequestCommand,
  undoLastCommand,
  updatePanelRowsCommand,
} from "./gameCommands";
import { createDefaultGame, samplePanelRows } from "./gameLogic";
import { CaptureRequest, LocalGameState } from "../types";

describe("game commands", () => {
  it("creates a pending request for a revealed panel", () => {
    const state = createDefaultGame();
    const next = submitRequestCommand(state, "panel_1", "https://example.com/evidence", "確認お願いします");
    const request = next.requests[0];

    expect(request).toMatchObject({
      panelId: "panel_1",
      teamId: "team_blue",
      playerId: "player_blue_1",
      evidenceUrl: "https://example.com/evidence",
      comment: "確認お願いします",
      status: "pending",
    });
    expect(next.board.find((panel) => panel.id === "panel_1")?.requestStatus).toBe("pending");
    expect(next.events[0].type).toBe("request_created");
  });

  it("does not create a request for a hidden panel", () => {
    const state = createDefaultGame();
    const next = submitRequestCommand(state, "panel_2", "", "");

    expect(next).toBe(state);
  });

  it("approves one request and rejects other pending requests for the same panel", () => {
    const state = withRequests(createDefaultGame(), [
      createRequest("req_blue", "panel_1", "team_blue", "player_blue_1"),
      createRequest("req_red", "panel_1", "team_red", "player_red_1"),
    ]);

    const next = approveRequestCommand(state, "req_blue");

    expect(next.requests.find((request) => request.id === "req_blue")?.status).toBe("approved");
    expect(next.requests.find((request) => request.id === "req_red")?.status).toBe("rejected");
    expect(next.board.find((panel) => panel.id === "panel_1")?.ownerTeamId).toBe("team_blue");
    expect(next.board.find((panel) => panel.id === "panel_1")?.requestStatus).toBe("none");
    expect(next.teams.find((team) => team.id === "team_blue")?.score).toBe(1);
    expect(next.undoStack).toHaveLength(1);
  });

  it("rejects a request while keeping the panel pending if another request remains", () => {
    const state = withRequests(createDefaultGame(), [
      createRequest("req_blue", "panel_1", "team_blue", "player_blue_1"),
      createRequest("req_red", "panel_1", "team_red", "player_red_1"),
    ]);

    const next = rejectRequestCommand(state, "req_blue", "証拠不足");

    expect(next.requests.find((request) => request.id === "req_blue")?.status).toBe("rejected");
    expect(next.requests.find((request) => request.id === "req_blue")?.gmDecisionNote).toBe("証拠不足");
    expect(next.requests.find((request) => request.id === "req_red")?.status).toBe("pending");
    expect(next.board.find((panel) => panel.id === "panel_1")?.requestStatus).toBe("pending");
  });

  it("undo restores the snapshot before the latest undoable command", () => {
    const state = createDefaultGame();
    const acquired = manualAcquireCommand(state, "panel_1", "team_blue");

    expect(acquired.board.find((panel) => panel.id === "panel_1")?.ownerTeamId).toBe("team_blue");
    expect(acquired.undoStack).toHaveLength(1);

    const undone = undoLastCommand(acquired);

    expect(undone.board.find((panel) => panel.id === "panel_1")?.ownerTeamId).toBeNull();
    expect(undone.undoStack).toHaveLength(0);
    expect(undone.events[0].type).toBe("undo");
  });

  it("applies score modifiers and recalculates score", () => {
    const state = manualAcquireCommand(createDefaultGame(), "panel_1", "team_blue");
    const withBonus = addBonusCommand(state, "team_blue", 3);
    const withPenalty = addPenaltyCommand(withBonus, "team_blue", 1);

    expect(withPenalty.teams.find((team) => team.id === "team_blue")?.bonusPoints).toBe(3);
    expect(withPenalty.teams.find((team) => team.id === "team_blue")?.penaltyPoints).toBe(1);
    expect(withPenalty.teams.find((team) => team.id === "team_blue")?.score).toBe(3);
  });

  it("validates panel rows before regenerating the board", () => {
    const state = createDefaultGame();
    const invalid = updatePanelRowsCommand(state, samplePanelRows(24));

    expect(invalid.ok).toBe(false);
    expect(invalid.state).toBe(state);

    const valid = updatePanelRowsCommand(state, samplePanelRows(25));

    expect(valid.ok).toBe(true);
    expect(valid.state.panelDefs).toHaveLength(25);
    expect(valid.state.requests).toHaveLength(0);
    expect(valid.state.undoStack).toHaveLength(1);
  });
});

const createRequest = (id: string, panelId: string, teamId: string, playerId: string): CaptureRequest => ({
  id,
  panelId,
  teamId,
  playerId,
  status: "pending",
  submittedAt: "2026-06-24T00:00:00.000Z",
});

const withRequests = (state: LocalGameState, requests: CaptureRequest[]): LocalGameState => ({
  ...state,
  requests,
  board: state.board.map((panel) =>
    requests.some((request) => request.panelId === panel.id && request.status === "pending")
      ? { ...panel, requestStatus: "pending" }
      : panel,
  ),
});
