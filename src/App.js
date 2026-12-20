import React, { Component } from "react";
import { BrowserRouter as Router, Route, Switch } from "react-router-dom";
import AuthRoute from "./app/components/AuthRoute";
import "./App.css";
import Home from "./app/pages/home/HomePage";
import StatsPage from "./app/pages/stats/StatsPage";
import Profile from "./app/pages/profile/ProfilePage";
import SignUpPage from "./app/pages/signup/SignUpPage";
import AdminPage from "./app/pages/admin/AdminPage";
import SignInPage from "./app/pages/signin/SignInPage";
import HangmanSingleplayerGamePage from "./app/pages/hangman/HangmanSingleplayerGamePage";
import WordPage from "./app/pages/hangman/WordPage";
import HangmanHomePage from "./app/pages/hangman/HangmanHomePage";
import RankPage from "./app/pages/hangman/RankPage";
import ChatRoom from "./app/components/ChatRoom";
import HangmanMultiplayerGamePage from "./app/pages/hangman/HangmanMultiplayerGamePage";
import TicTacToeHomePage from "./app/pages/ticTacToe/TicTacToeHomePage";
import TicTacToeMultiplayerGamePage from "./app/pages/ticTacToe/TicTacToeMultiplayerGamePage";
import DotsAndBoxesHomePage from "./app/pages/dotsandboxes/DotsAndBoxesHomePage";
import DotsAndBoxesMultiplayerGamePage from "./app/pages/dotsandboxes/DotsAndBoxesMultiplayerGamePage";
import MultiplayerRoomPage from "./app/pages/MultiplayerRoomPage";
import { GAMES } from "./app/config/games";

class App extends Component {
  render() {
    return (
      <Router>
        <Switch>
          <Route path="/" exact={true} component={Home} />
          <Route path="/home" exact={true} component={Home} />
          <Route path="/stats" exact={true} component={StatsPage} />
          <AuthRoute path="/profile" exact={true} component={Profile} />
          <AuthRoute path="/admin" exact={true} component={AdminPage} />
          <Route path="/signin" exact={true} component={SignInPage} />
          <Route path="/signup" exact={true} component={SignUpPage} />
          <AuthRoute path="/hangman" exact={true} component={HangmanHomePage} />
          <AuthRoute path="/words" exact={true} component={WordPage} />
          <AuthRoute
            path="/words(/:page)"
            exact={true}
            name="page"
            component={WordPage}
          />
          <AuthRoute
            path="/games/:gameId"
            exact={true}
            component={HangmanSingleplayerGamePage}
          />
          <AuthRoute path="/rank" exact={true} component={RankPage} />
          <AuthRoute path="/chatroom" exact={true} component={ChatRoom} />
          <AuthRoute
            path="/hangman/multiplayer"
            exact={true}
            render={() => <MultiplayerRoomPage game={GAMES.hangman} />}
          ></AuthRoute>
          <AuthRoute
            path="/hangman/multiplayer/room/:roomId"
            exact={true}
            component={HangmanMultiplayerGamePage}
          ></AuthRoute>
          <AuthRoute
            path="/tictactoe"
            exact={true}
            component={TicTacToeHomePage}
          />
          <AuthRoute
            path="/tictactoe/multiplayer"
            exact={true}
            render={() => <MultiplayerRoomPage game={GAMES.tictactoe} />}
          />
          <AuthRoute
            path="/tictactoe/multiplayer/room/:roomId"
            exact={true}
            component={TicTacToeMultiplayerGamePage}
          ></AuthRoute>
          <AuthRoute
            path="/dotsandboxes"
            exact={true}
            component={DotsAndBoxesHomePage}
          />
          <AuthRoute
            path="/dotsandboxes/multiplayer"
            exact={true}
            render={() => <MultiplayerRoomPage game={GAMES.dotsandboxes} />}
          />
          <AuthRoute
            path="/dotsandboxes/multiplayer/room/:roomId"
            exact={true}
            component={DotsAndBoxesMultiplayerGamePage}
          ></AuthRoute>
        </Switch>
      </Router>
    );
  }
}

export default App;
