import { Lock } from "lucide-react";
import { BoardPanel, PanelDef, Team } from "../types";

export const PanelDetail = ({
  panel,
  panelDef,
  owner,
  gmMode = false,
}: {
  panel: BoardPanel | null;
  panelDef: PanelDef | null;
  owner: Team | null;
  gmMode?: boolean;
}) => {
  if (!panel) {
    return (
      <section className="detail-panel">
        <h2>パネル詳細</h2>
        <p className="muted">盤面のセルを選択してください。</p>
      </section>
    );
  }

  const canShow = gmMode || panel.revealStatus === "revealed";

  return (
    <section className="detail-panel">
      <div className="detail-title">
        <div>
          <span className="eyebrow">Panel {panel.panelNo}</span>
          <h2>{canShow ? panelDef?.title ?? "未設定" : "未公開パネル"}</h2>
        </div>
        <span className={`status-pill ${panel.revealStatus}`}>{panel.revealStatus === "revealed" ? "公開" : "非公開"}</span>
      </div>
      {canShow ? (
        <>
          <p className="panel-content">{panelDef?.content || "内容が未入力です。"}</p>
          <dl className="compact-dl">
            <div>
              <dt>難易度</dt>
              <dd>{panelDef?.difficulty ?? "-"}</dd>
            </div>
            <div>
              <dt>所有</dt>
              <dd>{owner?.name ?? "未取得"}</dd>
            </div>
            <div>
              <dt>GMメモ</dt>
              <dd>{gmMode ? panelDef?.memo || "なし" : "GMのみ表示"}</dd>
            </div>
          </dl>
        </>
      ) : (
        <div className="locked-message">
          <Lock size={18} aria-hidden />
          <span>プレイヤーには未公開内容を表示しません。</span>
        </div>
      )}
    </section>
  );
};
