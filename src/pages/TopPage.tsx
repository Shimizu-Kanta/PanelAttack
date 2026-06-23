import { History, LogIn, Plus, ShieldCheck, Table2, Users } from "lucide-react";
import { PageHeader } from "../components/PageHeader";
import { ScoreBoard } from "../components/ScoreBoard";
import { useRouter } from "../router";
import { useGame } from "../state/GameContext";

export const TopPage = () => {
  const { navigate } = useRouter();
  const { game, resetDemo } = useGame();

  return (
    <>
      <PageHeader
        title="PanelAttack"
        description="汎用パネル陣取りゲームのローカル版プロトタイプです。作成、入力、申請、GM承認、結果確認まで画面を移動できます。"
        actions={
          <button className="button ghost" type="button" onClick={resetDemo}>
            <History size={18} aria-hidden />
            デモ初期化
          </button>
        }
      />

      <section className="overview-band">
        <div>
          <span className="eyebrow">Current Room</span>
          <h2>{game.room.roomName}</h2>
          <p>
            {game.room.boardWidth} × {game.room.boardHeight} / {game.room.status}
          </p>
        </div>
        <ScoreBoard teams={game.teams} />
      </section>

      <section className="action-grid">
        <button className="action-card" type="button" onClick={() => navigate("/create")}>
          <Plus size={24} aria-hidden />
          <span>新規ゲーム作成</span>
          <small>盤面サイズ、チーム、プレイヤーを設定</small>
        </button>
        <button className="action-card" type="button" onClick={() => navigate("/panel-input")}>
          <Table2 size={24} aria-hidden />
          <span>パネル入力</span>
          <small>表入力、CSV、JSONで盤面を作成</small>
        </button>
        <button className="action-card" type="button" onClick={() => navigate("/join")}>
          <LogIn size={24} aria-hidden />
          <span>参加する</span>
          <small>チームとプレイヤーを選択して参加</small>
        </button>
        <button className="action-card" type="button" onClick={() => navigate("/gm-login")}>
          <ShieldCheck size={24} aria-hidden />
          <span>GMとして入る</span>
          <small>申請処理、手動操作、undoを実行</small>
        </button>
        <button className="action-card" type="button" onClick={() => navigate("/player")}>
          <Users size={24} aria-hidden />
          <span>プレイヤー画面</span>
          <small>公開パネル確認と取得申請</small>
        </button>
      </section>
    </>
  );
};
