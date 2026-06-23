import { Eye, Lock, MousePointer2 } from "lucide-react";
import { BoardPanel, PanelDef, Team } from "../types";

export const Board = ({
  panels,
  panelDefs,
  teams,
  width,
  selectedPanelId,
  gmMode = false,
  onSelect,
}: {
  panels: BoardPanel[];
  panelDefs: PanelDef[];
  teams: Team[];
  width: number;
  selectedPanelId: string | null;
  gmMode?: boolean;
  onSelect: (panelId: string) => void;
}) => (
  <div className="board-scroll" aria-label="盤面">
    <div className="board-grid" style={{ "--board-width": width } as React.CSSProperties}>
      {panels.map((panel) => {
        const team = teams.find((item) => item.id === panel.ownerTeamId);
        const panelDef = panelDefs.find((item) => item.id === panel.id);
        const isSelected = panel.id === selectedPanelId;
        const hiddenForPlayer = panel.revealStatus === "hidden" && !gmMode;

        return (
          <button
            className={[
              "board-cell",
              panel.revealStatus,
              panel.requestStatus === "pending" ? "pending" : "",
              isSelected ? "selected" : "",
            ].join(" ")}
            key={panel.id}
            type="button"
            onClick={() => onSelect(panel.id)}
            style={{ "--team-color": team?.color ?? "#d1d5db" } as React.CSSProperties}
            title={hiddenForPlayer ? `パネル ${panel.panelNo}` : `${panel.panelNo}: ${panelDef?.title ?? ""}`}
          >
            <span className="cell-no">{panel.panelNo}</span>
            <span className="cell-state" aria-hidden>
              {panel.requestStatus === "pending" ? (
                <MousePointer2 size={13} />
              ) : panel.revealStatus === "revealed" ? (
                <Eye size={13} />
              ) : (
                <Lock size={13} />
              )}
            </span>
          </button>
        );
      })}
    </div>
  </div>
);
