import { LogIn } from "lucide-react";
import { useState } from "react";
import { PageHeader } from "../components/PageHeader";
import { useRouter } from "../router";
import { useGame } from "../state/GameContext";

export const JoinRoomPage = () => {
  const { game, selectPlayer } = useGame();
  const { navigate } = useRouter();
  const [teamId, setTeamId] = useState(game.selectedTeamId ?? game.teams[0]?.id ?? "");
  const players = game.players.filter((player) => player.teamId === teamId);
  const [playerId, setPlayerId] = useState(players[0]?.id ?? "");

  return (
    <>
      <PageHeader title="参加する" description="ローカル版ではパスワード確認を省略し、登録済みプレイヤーを選択します。" />
      <section className="form-section narrow">
        <label>
          <span>ルームID</span>
          <input value={game.room.id} readOnly />
        </label>
        <label>
          <span>参加パスワード</span>
          <input value="local-password" readOnly />
        </label>
        <label>
          <span>チーム</span>
          <select
            value={teamId}
            onChange={(event) => {
              const nextTeamId = event.target.value;
              setTeamId(nextTeamId);
              setPlayerId(game.players.find((player) => player.teamId === nextTeamId)?.id ?? "");
            }}
          >
            {game.teams.map((team) => (
              <option key={team.id} value={team.id}>
                {team.name}
              </option>
            ))}
          </select>
        </label>
        <label>
          <span>プレイヤー</span>
          <select value={playerId} onChange={(event) => setPlayerId(event.target.value)}>
            {players.map((player) => (
              <option key={player.id} value={player.id}>
                {player.name}
              </option>
            ))}
          </select>
        </label>
        <button
          className="button primary"
          type="button"
          onClick={() => {
            selectPlayer(teamId, playerId);
            navigate("/player");
          }}
        >
          <LogIn size={18} aria-hidden />
          プレイヤー画面へ
        </button>
      </section>
    </>
  );
};
