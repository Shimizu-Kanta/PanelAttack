import {
  Flag,
  Home,
  LogIn,
  Play,
  Plus,
  ShieldCheck,
  Table2,
  Trophy,
  Users,
} from "lucide-react";
import { GameProvider } from "./state/GameContext";
import { RouterProvider, useRouter } from "./router";
import { CreateRoomPage } from "./pages/CreateRoomPage";
import { GmGamePage } from "./pages/GmGamePage";
import { GmLoginPage } from "./pages/GmLoginPage";
import { JoinRoomPage } from "./pages/JoinRoomPage";
import { PanelInputPage } from "./pages/PanelInputPage";
import { PlayerGamePage } from "./pages/PlayerGamePage";
import { ResultPage } from "./pages/ResultPage";
import { TopPage } from "./pages/TopPage";
import { useGame } from "./state/GameContext";

const routes = [
  { path: "/", label: "トップ", icon: Home },
  { path: "/create", label: "作成", icon: Plus },
  { path: "/panel-input", label: "パネル", icon: Table2 },
  { path: "/join", label: "参加", icon: LogIn },
  { path: "/player", label: "プレイヤー", icon: Users },
  { path: "/gm-login", label: "GM", icon: ShieldCheck },
  { path: "/gm", label: "管理", icon: Play },
  { path: "/result", label: "結果", icon: Trophy },
];

export const App = () => (
  <RouterProvider>
    <GameProvider>
      <Shell />
    </GameProvider>
  </RouterProvider>
);

const Shell = () => {
  const { path, navigate } = useRouter();
  const { game } = useGame();
  const Page = getPage(path);

  return (
    <div className="app-shell">
      <aside className="side-nav">
        <button className="brand" type="button" onClick={() => navigate("/")}>
          <Flag size={26} aria-hidden />
          <span>
            <strong>PanelAttack</strong>
            <small>{game.room.status === "finished" ? "finished" : "local phase 1"}</small>
          </span>
        </button>
        <nav aria-label="メインナビゲーション">
          {routes.map((route) => {
            const Icon = route.icon;
            const active = path === route.path;

            return (
              <button
                className={active ? "nav-link active" : "nav-link"}
                key={route.path}
                type="button"
                onClick={() => navigate(route.path)}
                title={route.label}
              >
                <Icon size={18} aria-hidden />
                <span>{route.label}</span>
              </button>
            );
          })}
        </nav>
      </aside>
      <main className="page-shell">
        <Page />
      </main>
    </div>
  );
};

const getPage = (path: string) => {
  switch (path) {
    case "/create":
      return CreateRoomPage;
    case "/panel-input":
      return PanelInputPage;
    case "/join":
      return JoinRoomPage;
    case "/player":
      return PlayerGamePage;
    case "/gm-login":
      return GmLoginPage;
    case "/gm":
      return GmGamePage;
    case "/result":
      return ResultPage;
    default:
      return TopPage;
  }
};
