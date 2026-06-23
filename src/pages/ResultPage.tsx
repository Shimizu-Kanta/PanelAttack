import { Trophy } from "lucide-react";
import { Board } from "../components/Board";
import { EventLog } from "../components/EventLog";
import { PageHeader } from "../components/PageHeader";
import { useGame } from "../state/GameContext";

export const ResultPage = () => {
  const { game } = useGame();
  const ranking = game.teams.slice().sort((a, b) => b.score - a.score);
  const winner = ranking[0];

  return (
    <>
      <PageHeader
        title="結果"
        description={winner ? `勝利チーム: ${winner.name}` : "ゲーム終了後に結果を確認できます。"}
      />

      <section className="result-band">
        <Trophy size={34} aria-hidden />
        <div>
          <span className="eyebrow">Winner</span>
          <h2>{winner?.name ?? "-"}</h2>
        </div>
      </section>

      <section className="ranking-list">
        {ranking.map((team, index) => (
          <article className="ranking-item" key={team.id} style={{ "--team-color": team.color } as React.CSSProperties}>
            <span>{index + 1}</span>
            <strong>{team.name}</strong>
            <b>{team.score}</b>
          </article>
        ))}
      </section>

      <div className="game-layout compact">
        <section className="board-panel">
          <Board
            panels={game.board}
            panelDefs={game.panelDefs}
            teams={game.teams}
            width={game.room.boardWidth}
            selectedPanelId={null}
            gmMode
            onSelect={() => undefined}
          />
        </section>
        <aside className="right-rail">
          <EventLog events={game.events} gmMode />
        </aside>
      </div>
    </>
  );
};
