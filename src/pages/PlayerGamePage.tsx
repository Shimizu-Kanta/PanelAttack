import { Send } from "lucide-react";
import { FormEvent, useMemo, useState } from "react";
import { Board } from "../components/Board";
import { EventLog } from "../components/EventLog";
import { PageHeader } from "../components/PageHeader";
import { PanelDetail } from "../components/PanelDetail";
import { ScoreBoard } from "../components/ScoreBoard";
import { getPanelDef } from "../logic/gameLogic";
import { useGame } from "../state/GameContext";

export const PlayerGamePage = () => {
  const { game, submitRequest } = useGame();
  const [selectedPanelId, setSelectedPanelId] = useState(game.board.find((panel) => panel.revealStatus === "revealed")?.id ?? null);
  const [evidenceUrl, setEvidenceUrl] = useState("");
  const [comment, setComment] = useState("");
  const selectedPanel = game.board.find((panel) => panel.id === selectedPanelId) ?? null;
  const panelDef = selectedPanel && selectedPanel.revealStatus === "revealed" ? getPanelDef(game.panelDefs, selectedPanel.id) : null;
  const owner = selectedPanel ? game.teams.find((team) => team.id === selectedPanel.ownerTeamId) ?? null : null;
  const selectedTeam = game.teams.find((team) => team.id === game.selectedTeamId) ?? null;
  const selectedPlayer = game.players.find((player) => player.id === game.selectedPlayerId) ?? null;
  const myRequests = useMemo(
    () => game.requests.filter((request) => request.teamId === game.selectedTeamId),
    [game.requests, game.selectedTeamId],
  );

  const submit = (event: FormEvent) => {
    event.preventDefault();
    if (!selectedPanel || selectedPanel.revealStatus !== "revealed") return;
    submitRequest(selectedPanel.id, evidenceUrl, comment);
    setEvidenceUrl("");
    setComment("");
  };

  return (
    <>
      <PageHeader
        title="プレイヤー画面"
        description={`${selectedTeam?.name ?? "-"} / ${selectedPlayer?.name ?? "-"} として参加中`}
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
            onSelect={setSelectedPanelId}
          />
        </section>

        <aside className="right-rail">
          <PanelDetail panel={selectedPanel} panelDef={panelDef} owner={owner} />
          <form className="request-form" onSubmit={submit}>
            <h2>取得申請</h2>
            <label>
              <span>証拠URL</span>
              <input value={evidenceUrl} onChange={(event) => setEvidenceUrl(event.target.value)} placeholder="Discord投稿URLなど" />
            </label>
            <label>
              <span>コメント</span>
              <textarea value={comment} onChange={(event) => setComment(event.target.value)} placeholder="GMへの補足" />
            </label>
            <button
              className="button primary"
              type="submit"
              disabled={!selectedPanel || selectedPanel.revealStatus !== "revealed"}
            >
              <Send size={18} aria-hidden />
              申請する
            </button>
          </form>
          <section className="request-list">
            <h2>自チームの申請</h2>
            {myRequests.slice(0, 6).map((request) => {
              const panel = game.board.find((item) => item.id === request.panelId);
              return (
                <article className="request-item" key={request.id}>
                  <strong>Panel {panel?.panelNo}</strong>
                  <span className={`status-pill ${request.status}`}>{request.status}</span>
                </article>
              );
            })}
          </section>
          <EventLog events={game.events} />
        </aside>
      </div>
    </>
  );
};
