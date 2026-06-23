import { ShieldCheck } from "lucide-react";
import { PageHeader } from "../components/PageHeader";
import { useRouter } from "../router";
import { useGame } from "../state/GameContext";

export const GmLoginPage = () => {
  const { game } = useGame();
  const { navigate } = useRouter();

  return (
    <>
      <PageHeader title="GMログイン" description="Phase 1 ではローカル管理キーの入力モックです。" />
      <section className="form-section narrow">
        <label>
          <span>ルームID</span>
          <input value={game.room.id} readOnly />
        </label>
        <label>
          <span>GM管理キー</span>
          <input value="local-gm-key" readOnly />
        </label>
        <button className="button primary" type="button" onClick={() => navigate("/gm")}>
          <ShieldCheck size={18} aria-hidden />
          GM画面へ
        </button>
      </section>
    </>
  );
};
