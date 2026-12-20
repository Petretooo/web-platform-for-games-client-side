import React, { Suspense, lazy } from "react";
import { BrowserRouter as Router, Route, Switch } from "react-router-dom";
import AuthRoute from "./app/components/AuthRoute";
import "./App.css";
import { GAMES } from "./app/config/games";
import {
  ROUTES,
  gameHomeRoute,
  multiplayerRoute,
  multiplayerRoomRoute,
} from "./app/constants/routes";

// Pages are code-split with React.lazy; only the shell (this file and
// AuthRoute) loads up front. Each entry is a route-table row:
//   { path, auth, component } renders the component, or
//   { path, auth, render }    calls render(routeProps) for extra props
//                             (the per-game room page).
const Home = lazy(() => import("./app/pages/home/HomePage"));
const StatsPage = lazy(() => import("./app/pages/stats/StatsPage"));
const Profile = lazy(() => import("./app/pages/profile/ProfilePage"));
const SignUpPage = lazy(() => import("./app/pages/signup/SignUpPage"));
const AdminPage = lazy(() => import("./app/pages/admin/AdminPage"));
const SignInPage = lazy(() => import("./app/pages/signin/SignInPage"));
const HangmanSingleplayerGamePage = lazy(() =>
  import("./app/pages/hangman/HangmanSingleplayerGamePage"),
);
const WordPage = lazy(() => import("./app/pages/hangman/WordPage"));
const HangmanHomePage = lazy(() => import("./app/pages/hangman/HangmanHomePage"));
const RankPage = lazy(() => import("./app/pages/hangman/RankPage"));
const ChatRoom = lazy(() => import("./app/components/ChatRoom"));
const HangmanMultiplayerGamePage = lazy(() =>
  import("./app/pages/hangman/HangmanMultiplayerGamePage"),
);
const TicTacToeHomePage = lazy(() => import("./app/pages/tictactoe/TicTacToeHomePage"));
const TicTacToeMultiplayerGamePage = lazy(() =>
  import("./app/pages/tictactoe/TicTacToeMultiplayerGamePage"),
);
const DotsAndBoxesHomePage = lazy(() => import("./app/pages/dotsandboxes/DotsAndBoxesHomePage"));
const DotsAndBoxesMultiplayerGamePage = lazy(() =>
  import("./app/pages/dotsandboxes/DotsAndBoxesMultiplayerGamePage"),
);
const MultiplayerRoomPage = lazy(() => import("./app/pages/MultiplayerRoomPage"));

const roomPage = (game) => (props) => <MultiplayerRoomPage {...props} game={game} />;

const ROUTES_TABLE = [
  { path: ROUTES.ROOT, component: Home },
  { path: ROUTES.HOME, component: Home },
  { path: ROUTES.STATS, component: StatsPage },
  { path: ROUTES.PROFILE, auth: true, component: Profile },
  { path: ROUTES.ADMIN, auth: true, component: AdminPage },
  { path: ROUTES.SIGNIN, component: SignInPage },
  { path: ROUTES.SIGNUP, component: SignUpPage },
  { path: gameHomeRoute("hangman"), auth: true, component: HangmanHomePage },
  { path: ROUTES.WORDS, auth: true, component: WordPage },
  // Legacy paged-words URL form, kept for existing links.
  { path: `${ROUTES.WORDS}(/:page)`, auth: true, component: WordPage },
  { path: "/games/:gameId", auth: true, component: HangmanSingleplayerGamePage },
  { path: ROUTES.RANK, auth: true, component: RankPage },
  { path: ROUTES.CHATROOM, auth: true, component: ChatRoom },
  {
    path: multiplayerRoute("hangman"),
    auth: true,
    render: roomPage(GAMES.hangman),
  },
  {
    path: multiplayerRoomRoute("hangman", ":roomId"),
    auth: true,
    component: HangmanMultiplayerGamePage,
  },
  {
    path: gameHomeRoute("tictactoe"),
    auth: true,
    component: TicTacToeHomePage,
  },
  {
    path: multiplayerRoute("tictactoe"),
    auth: true,
    render: roomPage(GAMES.tictactoe),
  },
  {
    path: multiplayerRoomRoute("tictactoe", ":roomId"),
    auth: true,
    component: TicTacToeMultiplayerGamePage,
  },
  {
    path: gameHomeRoute("dotsandboxes"),
    auth: true,
    component: DotsAndBoxesHomePage,
  },
  {
    path: multiplayerRoute("dotsandboxes"),
    auth: true,
    render: roomPage(GAMES.dotsandboxes),
  },
  {
    path: multiplayerRoomRoute("dotsandboxes", ":roomId"),
    auth: true,
    component: DotsAndBoxesMultiplayerGamePage,
  },
];

const App = () => (
  <Router>
    <Suspense fallback={null}>
      <Switch>
        {ROUTES_TABLE.map(({ path, auth, component, render }) => {
          const props = { key: path, path, exact: true };
          return auth ? (
            <AuthRoute {...props} component={component} render={render} />
          ) : (
            <Route {...props} component={component} render={render} />
          );
        })}
      </Switch>
    </Suspense>
  </Router>
);

export default App;
