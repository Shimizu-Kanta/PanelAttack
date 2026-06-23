import { describe, expect, it } from "vitest";
import { parseCsv, parseJson, toCsv, toJson, validatePanelRows } from "./gameLogic";
import { PanelInputRow } from "../types";

const rows: PanelInputRow[] = [
  {
    panelNo: 1,
    title: "赤いもの",
    content: "赤色がメインのものを撮影する",
    difficulty: "easy",
    memo: "",
    bonusIds: [],
  },
  {
    panelNo: 2,
    title: "駅で見つけるもの",
    content: "駅構内または駅前で条件を満たすものを撮影する",
    difficulty: "normal",
    memo: "GM確認推奨",
    bonusIds: ["bonus_001"],
  },
];

describe("panel import/export", () => {
  it("round trips CSV rows", () => {
    expect(parseCsv(toCsv(rows))).toEqual(rows);
  });

  it("round trips JSON rows", () => {
    expect(parseJson(toJson(rows))).toEqual(rows);
  });

  it("reports invalid panel rows before board generation", () => {
    const messages = validatePanelRows(
      [
        { panelNo: 1, title: "", content: "content", difficulty: "easy" },
        { panelNo: 1, title: "duplicate", content: "", difficulty: "hard" },
      ],
      3,
    );

    expect(messages).toContain("1行目: タイトルが空です");
    expect(messages).toContain("2行目: No 1 が重複しています");
    expect(messages).toContain("2行目: 内容が空です");
    expect(messages).toContain("盤面には 3 件必要ですが、現在 2 件です");
  });
});
