import { Check, Flag, Gift, RotateCcw, ShieldCheck, Undo2, X } from "lucide-react";
import { useState } from "react";
import { Board } from "../components/Board";
import { EventLog } from "../components/EventLog";
import { PageHeader } from "../components/PageHeader";
import { PanelDetail } from "../components/PanelDetail";
import { ScoreBoard } from "../components/ScoreBoard";
import { getPanelDef } from "../logic/gameLogic";
import { useRouter } from "../router";
import { useGame } from "../state/GameContext";

export const GmGamePage = () => {
  const { game, approveRequest, rejectRequest, manualAcquire, revealPanel, addPenalty, addBonus, undoLast, endGame } = useGame();
  const { navigate } = useRouter();
  const [selectedPanelId, setSelectedPanelId] = useState(game.board[0]?.id ?? null);
  const [selectedTeamId, setSelectedTeamId] = useState(game.teams[0]?.id ?? "");
  const [points, setPoints] = useState(1);
  const selectedPanel = game.board.find((panel) => panel.id === selectedPanelId) ?? null;
  const panelDef = selectedPanel ? getPanelDef(game.panelDefs, selectedPanel.id) : null;
  const owner = selectedPanel ? game.teams.find((team) => team.id === selectedPanel.ownerTeamId) ?? null : null;
  const pendingRequests = game.requests.filter((request) => request.status === "pending");

  return (
    <>
      <PageHeader
        title="GM画面"
        description="申請承認、手動パネル操作、補正、undo、終了までローカルで操作できます。"
        actions={
          <button
            className="button danger"
            type="button"
            onClick={() => {
              endGame();
              navigate("/result");
            }}
          >
            <Flag size={18} aria-hidden />
            ゲーム終了
          </button>
        }
      />
      <ScoreBoard teams={game.teams} />

      <div className="game-layout">
        <section className="board-panel">
          <Board
            panels={game.board}
            panelDefs={game.panelDefs}
            teams={game.teams}
            width={game.room.boardWidth}
            selectedPanelId={selectedPanelId}
            gmMode
            onSelect={setSelectedPanelId}
          />
        </section>

        <aside className="right-rail">
          <PanelDetail panel={selectedPanel} panelDef={panelDef} owner={owner} gmMode />

          <section className="control-panel">
            <h2>手動操作</h2>
            <label>
              <span>対象チーム</span>
              <select value={selectedTeamId} onChange={(event) => setSelectedTeamId(event.target.value)}>
                {game.teams.map((team) => (
                  <option key={team.id} value={team.id}>
                    {team.name}
                  </option>
                ))}
              </select>
            </label>
            <div className="button-row">
              <button
                className="button primary"
                type="button"
                disabled={!selectedPanel}
                onClick={() => selectedPanel && manualAcquire(selectedPanel.id, selectedTeamId)}
              >
                <ShieldCheck size={18} aria-hidden />
                取得反映
              </button>
              <button
                className="button ghost"
                type="button"
                disabled={!selectedPanel}
                onClick={() => selectedPanel && revealPanel(selectedPanel.id)}
              >
                <RotateCcw size={18} aria-hidden />
                公開
              </button>
            </div>
          </section>

          <section className="control-panel">
            <h2>申請キュー</h2>
            {pendingRequests.length === 0 ? <p className="muted">未処理申請はありません。</p> : null}
            {pendingRequests.map((request) => {
              const panel = game.board.find((item) => item.id === request.panelId);
              const team = game.teams.find((item) => item.id === request.teamId);
              return (
                <article className="pending-item" key={request.id}>
                  <div>
                    <strong>Panel {panel?.panelNo}</strong>
                    <small>{team?.name} / {new Date(request.submittedAt).toLocaleTimeString("ja-JP")}</small>
                  </div>
                  <div className="icon-row">
                    <button className="icon-button success" type="button" title="承認" onClick={() => approveRequest(request.id)}>
                      <Check size={17} aria-hidden />
                    </button>
                    <button className="icon-button danger" type="button" title="却下" onClick={() => rejectRequest(request.id)}>
                      <X size={17} aria-hidden />
                    </button>
                  </div>
                </article>
              );
            })}
          </section>

          <section className="control-panel">
            <h2>補正</h2>
            <label>
              <span>点数</span>
              <input min={1} max={99} type="number" value={points} onChange={(event) => setPoints(Number(event.target.value))} />
            </label>
            <div className="button-row">
              <button className="button ghost" type="button" onClick={() => addPenalty(selectedTeamId, points)}>
                <X size={18} aria-hidden />
                ペナルティ
              </button>
              <button className="button ghost" type="button" onClick={() => addBonus(selectedTeamId, points)}>
                <Gift size={18} aria-hidden />
                ボーナス
              </button>
            </div>
            <button className="button ghost full" type="button" disabled={game.undoStack.length === 0} onClick={undoLast}>
              <Undo2 size={18} aria-hidden />
              直前のGM操作をundo
            </button>
          </section>

          <EventLog events={game.events} gmMode />
        </aside>
      </div>
    </>
  );
};
