import { Check, Download, Plus, Upload } from "lucide-react";
import { useMemo, useState } from "react";
import { PageHeader } from "../components/PageHeader";
import {
  panelDefsToRows,
  parseCsv,
  parseJson,
  samplePanelRows,
  toCsv,
  toJson,
  validatePanelRows,
} from "../logic/gameLogic";
import { useRouter } from "../router";
import { useGame } from "../state/GameContext";
import { Difficulty, PanelInputRow } from "../types";

export const PanelInputPage = () => {
  const { game, updatePanelRows } = useGame();
  const { navigate } = useRouter();
  const requiredCount = game.room.boardWidth * game.room.boardHeight;
  const [rows, setRows] = useState<PanelInputRow[]>(() => panelDefsToRows(game.panelDefs));
  const [buffer, setBuffer] = useState("");
  const [messages, setMessages] = useState<string[]>([]);
  const errors = useMemo(() => validatePanelRows(rows, requiredCount), [rows, requiredCount]);

  const applyRows = () => {
    const result = updatePanelRows(rows);
    setMessages(result.ok ? ["盤面を生成しました"] : result.messages);
    if (result.ok) {
      navigate("/gm");
    }
  };

  return (
    <>
      <PageHeader
        title="パネル入力"
        description={`1行1パネルで入力します。現在の盤面には ${requiredCount} 件が必要です。`}
        actions={
          <button className="button primary" type="button" onClick={applyRows}>
            <Check size={18} aria-hidden />
            入力チェックして盤面生成
          </button>
        }
      />

      <section className="toolbar-band">
        <button className="button ghost" type="button" onClick={() => setRows(samplePanelRows(requiredCount))}>
          <Plus size={18} aria-hidden />
          サンプルを補充
        </button>
        <button className="button ghost" type="button" onClick={() => setBuffer(toCsv(rows))}>
          <Download size={18} aria-hidden />
          CSV出力
        </button>
        <button className="button ghost" type="button" onClick={() => setBuffer(toJson(rows))}>
          <Download size={18} aria-hidden />
          JSON出力
        </button>
        <button
          className="button ghost"
          type="button"
          onClick={() => {
            try {
              setRows(parseCsv(buffer));
              setMessages(["CSVを読み込みました"]);
            } catch {
              setMessages(["CSVの読み込みに失敗しました"]);
            }
          }}
        >
          <Upload size={18} aria-hidden />
          CSV読込
        </button>
        <button
          className="button ghost"
          type="button"
          onClick={() => {
            try {
              setRows(parseJson(buffer));
              setMessages(["JSONを読み込みました"]);
            } catch {
              setMessages(["JSONの読み込みに失敗しました"]);
            }
          }}
        >
          <Upload size={18} aria-hidden />
          JSON読込
        </button>
      </section>

      <section className="import-panel">
        <textarea
          value={buffer}
          onChange={(event) => setBuffer(event.target.value)}
          placeholder="CSV / JSON のインポート、またはエクスポート結果の確認に使います。"
        />
      </section>

      <section className="validation-panel">
        {[...messages, ...errors].slice(0, 8).map((message, index) => (
          <p className={errors.includes(message) ? "validation-error" : "validation-ok"} key={`${message}-${index}`}>
            {message}
          </p>
        ))}
        {messages.length === 0 && errors.length === 0 ? <p className="validation-ok">入力チェックは通過しています。</p> : null}
      </section>

      <section className="table-wrap">
        <table className="panel-table">
          <thead>
            <tr>
              <th>No</th>
              <th>タイトル</th>
              <th>内容</th>
              <th>難易度</th>
              <th>メモ</th>
              <th>ボーナスID</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((row, index) => (
              <tr key={index}>
                <td>
                  <input
                    type="number"
                    value={row.panelNo}
                    onChange={(event) => updateRow(index, { panelNo: Number(event.target.value) })}
                  />
                </td>
                <td>
                  <input value={row.title} onChange={(event) => updateRow(index, { title: event.target.value })} />
                </td>
                <td>
                  <textarea
                    value={row.content}
                    onChange={(event) => updateRow(index, { content: event.target.value })}
                  />
                </td>
                <td>
                  <select
                    value={row.difficulty}
                    onChange={(event) => updateRow(index, { difficulty: event.target.value as Difficulty })}
                  >
                    <option value="easy">easy</option>
                    <option value="normal">normal</option>
                    <option value="hard">hard</option>
                  </select>
                </td>
                <td>
                  <input value={row.memo ?? ""} onChange={(event) => updateRow(index, { memo: event.target.value })} />
                </td>
                <td>
                  <input
                    value={(row.bonusIds ?? []).join("|")}
                    onChange={(event) =>
                      updateRow(index, {
                        bonusIds: event.target.value
                          .split("|")
                          .map((item) => item.trim())
                          .filter(Boolean),
                      })
                    }
                  />
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </section>
    </>
  );

  function updateRow(index: number, patch: Partial<PanelInputRow>) {
    setRows((current) => current.map((row, itemIndex) => (itemIndex === index ? { ...row, ...patch } : row)));
  }
};
