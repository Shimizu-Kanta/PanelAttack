import { Team } from "../types";

export const ScoreBoard = ({ teams }: { teams: Team[] }) => (
  <section className="score-strip" aria-label="スコア">
    {teams
      .slice()
      .sort((a, b) => b.score - a.score)
      .map((team) => (
        <article className="score-item" key={team.id} style={{ "--team-color": team.color } as React.CSSProperties}>
          <span className="team-dot" aria-hidden />
          <div>
            <strong>{team.name}</strong>
            <small>
              取得 {team.score + team.penaltyPoints - team.bonusPoints} / 補正 {team.bonusPoints - team.penaltyPoints}
            </small>
          </div>
          <b>{team.score}</b>
        </article>
      ))}
  </section>
);
