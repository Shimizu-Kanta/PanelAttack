import { Plus, Save } from "lucide-react";
import { FormEvent, useState } from "react";
import { PageHeader } from "../components/PageHeader";
import { useRouter } from "../router";
import { useGame } from "../state/GameContext";

const sizeOptions = [
  { label: "5 × 5", width: 5, height: 5 },
  { label: "8 × 8", width: 8, height: 8 },
  { label: "10 × 10", width: 10, height: 10 },
  { label: "16 × 16", width: 16, height: 16 },
  { label: "20 × 20", width: 20, height: 20 },
];

export const CreateRoomPage = () => {
  const { createRoom } = useGame();
  const { navigate } = useRouter();
  const [roomName, setRoomName] = useState("PanelAttack ローカルゲーム");
  const [sizeLabel, setSizeLabel] = useState("5 × 5");
  const [teamNames, setTeamNames] = useState(["Blue", "Red"]);
  const [playersPerTeam, setPlayersPerTeam] = useState(2);
  const colors = ["#2563eb", "#dc2626", "#16a34a", "#d97706"];

  const submit = (event: FormEvent) => {
    event.preventDefault();
    const selectedSize = sizeOptions.find((item) => item.label === sizeLabel) ?? sizeOptions[0];

    createRoom({
      roomName,
      width: selectedSize.width,
      height: selectedSize.height,
      playersPerTeam,
      teams: teamNames.map((name, index) => ({ name, color: colors[index % colors.length] })),
    });
    navigate("/panel-input");
  };

  return (
    <>
      <PageHeader
        title="新規ゲーム作成"
        description="Phase 1 ではローカル保存のみです。作成後はパネル入力画面に進みます。"
      />

      <form className="form-grid" onSubmit={submit}>
        <section className="form-section">
          <h2>ルーム設定</h2>
          <label>
            <span>ルーム名</span>
            <input value={roomName} onChange={(event) => setRoomName(event.target.value)} />
          </label>
          <label>
            <span>盤面サイズ</span>
            <select value={sizeLabel} onChange={(event) => setSizeLabel(event.target.value)}>
              {sizeOptions.map((option) => (
                <option key={option.label}>{option.label}</option>
              ))}
            </select>
          </label>
          <label>
            <span>各チームのプレイヤー数</span>
            <input
              min={1}
              max={8}
              type="number"
              value={playersPerTeam}
              onChange={(event) => setPlayersPerTeam(Number(event.target.value))}
            />
          </label>
        </section>

        <section className="form-section">
          <div className="section-heading">
            <h2>チーム設定</h2>
            <button
              className="icon-button"
              type="button"
              title="チームを追加"
              onClick={() => setTeamNames((current) => [...current, `Team ${current.length + 1}`])}
            >
              <Plus size={18} aria-hidden />
            </button>
          </div>
          {teamNames.map((name, index) => (
            <label key={index}>
              <span>チーム {index + 1}</span>
              <input
                value={name}
                onChange={(event) =>
                  setTeamNames((current) =>
                    current.map((item, itemIndex) => (itemIndex === index ? event.target.value : item)),
                  )
                }
              />
            </label>
          ))}
        </section>

        <div className="sticky-actions">
          <button className="button primary" type="submit">
            <Save size={18} aria-hidden />
            作成してパネル入力へ
          </button>
        </div>
      </form>
    </>
  );
};
