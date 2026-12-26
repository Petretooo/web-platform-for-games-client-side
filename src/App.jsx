import React, { Suspense, lazy } from "react";
import { BrowserRouter as Router, Navigate, Route, Routes } from "react-router-dom";
import AuthRoute from "./app/components/AuthRoute";
import { AuthProvider } from "./app/context/AuthContext";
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
//   { path, auth, element } renders the element, or
//   { path, auth, render }  calls render() for extra props
//                             (the per-game room page).
const HomePage = lazy(() => import("./app/pages/home/HomePage"));
const StatsPage = lazy(() => import("./app/pages/stats/StatsPage"));
const ProfilePage = lazy(() => import("./app/pages/profile/ProfilePage"));
const SignUpPage = lazy(() => import("./app/pages/auth/SignUpPage"));
const AdminPage = lazy(() => import("./app/pages/admin/AdminPage"));
const SignInPage = lazy(() => import("./app/pages/auth/SignInPage"));
const HangmanSingleplayerGamePage = lazy(
  () => import("./app/pages/hangman/HangmanSingleplayerGamePage"),
);
const WordPage = lazy(() => import("./app/pages/hangman/WordPage"));
const HangmanHomePage = lazy(() => import("./app/pages/hangman/HangmanHomePage"));
const RankPage = lazy(() => import("./app/pages/hangman/RankPage"));
const ChatRoom = lazy(() => import("./app/components/ChatRoom"));
const HangmanMultiplayerGamePage = lazy(
  () => import("./app/pages/hangman/HangmanMultiplayerGamePage"),
);
const TicTacToeHomePage = lazy(() => import("./app/pages/tictactoe/TicTacToeHomePage"));
const TicTacToeMultiplayerGamePage = lazy(
  () => import("./app/pages/tictactoe/TicTacToeMultiplayerGamePage"),
);
const DotsAndBoxesHomePage = lazy(() => import("./app/pages/dotsandboxes/DotsAndBoxesHomePage"));
const DotsAndBoxesMultiplayerGamePage = lazy(
  () => import("./app/pages/dotsandboxes/DotsAndBoxesMultiplayerGamePage"),
);
const MultiplayerRoomPage = lazy(() => import("./app/pages/multiplayer/MultiplayerRoomPage"));

const roomPageFor = (game) => {
  const RoomPage = () => <MultiplayerRoomPage game={game} />;
  RoomPage.displayName = `RoomPage(${game.key})`;
  return RoomPage;
};

const ROUTE_TABLE = [
  { path: ROUTES.ROOT, element: <HomePage /> },
  { path: ROUTES.HOME, element: <HomePage /> },
  { path: ROUTES.STATS, element: <StatsPage /> },
  { path: ROUTES.PROFILE, auth: true, element: <ProfilePage /> },
  { path: ROUTES.ADMIN, auth: true, admin: true, element: <AdminPage /> },
  { path: ROUTES.SIGNIN, element: <SignInPage /> },
  { path: ROUTES.SIGNUP, element: <SignUpPage /> },
  { path: gameHomeRoute("hangman"), auth: true, element: <HangmanHomePage /> },
  { path: ROUTES.WORDS, auth: true, element: <WordPage /> },
  // Legacy paged-words URL form, kept for existing links.
  { path: `${ROUTES.WORDS}/:page?`, auth: true, element: <WordPage /> },
  { path: "/games/:gameId", auth: true, element: <HangmanSingleplayerGamePage /> },
  { path: ROUTES.RANK, auth: true, element: <RankPage /> },
  { path: ROUTES.CHATROOM, auth: true, element: <ChatRoom /> },
  {
    path: multiplayerRoute("hangman"),
    auth: true,
    render: roomPageFor(GAMES.hangman),
  },
  {
    path: multiplayerRoomRoute("hangman", ":roomId"),
    auth: true,
    element: <HangmanMultiplayerGamePage />,
  },
  {
    path: gameHomeRoute("tictactoe"),
    auth: true,
    element: <TicTacToeHomePage />,
  },
  {
    path: multiplayerRoute("tictactoe"),
    auth: true,
    render: roomPageFor(GAMES.tictactoe),
  },
  {
    path: multiplayerRoomRoute("tictactoe", ":roomId"),
    auth: true,
    element: <TicTacToeMultiplayerGamePage />,
  },
  {
    path: gameHomeRoute("dotsandboxes"),
    auth: true,
    element: <DotsAndBoxesHomePage />,
  },
  {
    path: multiplayerRoute("dotsandboxes"),
    auth: true,
    render: roomPageFor(GAMES.dotsandboxes),
  },
  {
    path: multiplayerRoomRoute("dotsandboxes", ":roomId"),
    auth: true,
    element: <DotsAndBoxesMultiplayerGamePage />,
  },
  // Unknown paths land on the home page instead of a blank screen.
  { path: "*", element: <Navigate to={ROUTES.ROOT} replace /> },
];

const App = () => (
  <Router>
    <AuthProvider>
      <Suspense fallback={null}>
        <Routes>
          {ROUTE_TABLE.map(({ path, auth, admin, element, render }) => (
            <Route
              key={path}
              path={path}
              element={
                auth ? <AuthRoute element={element} render={render} admin={admin} /> : element
              }
            />
          ))}
        </Routes>
      </Suspense>
    </AuthProvider>
  </Router>
);

export default App;
