import React, { useEffect, useState } from "react";
import AppNavbar from "../../components/AppNavbar";
import { Link } from "react-router-dom";
import { ROUTES } from "../../constants/routes";

import {
  BarChart,
  Bar,
  Cell,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
} from "recharts";

import "../../css/games/hangman/wrapperHangman.css";
import "../../css/games/hangman/hangmanHomePage.css";

import StatsService from "../../services/StatsService";

const StatsPage = () => {
  const [hangmanMultiplayer, setHangmanMultiplayer] = useState({});
  const [hangmanSingleplayer, setHangmanSingleplayer] = useState({});
  const [tictactoeMultiplayer, setTictactoeMultiplayer] = useState({});
  const [tictactoeSingleplayer, setTictactoeSingleplayer] = useState({});
  const [dotsAndBoxesMultiplayer, setDotsAndBoxesMultiplayer] = useState({});
  const [dotsAndBoxesSingleplayer, setDotsAndBoxesSingleplayer] = useState({});

  useEffect(() => {
    StatsService.getAllStats().then((res) => {
      let hangmanMultiplayer = res.find(
        (s) => s.gameTitle === "HANGMAN" && s.gameMode === "MULTIPLAYER",
      );
      setHangmanMultiplayer(hangmanMultiplayer);

      let hangmanSingleplayer = res.find(
        (s) => s.gameTitle === "HANGMAN" && s.gameMode === "SINGLEPLAYER",
      );
      setHangmanSingleplayer(hangmanSingleplayer);

      let tictacToeMultiplayer = res.find(
        (s) => s.gameTitle === "TICTACTOE" && s.gameMode === "MULTIPLAYER",
      );
      setTictactoeMultiplayer(tictacToeMultiplayer);

      let dotsAndBoxesMultiplayer = res.find(
        (s) => s.gameTitle === "DOTSANDBOXES" && s.gameMode === "MULTIPLAYER",
      );
      setDotsAndBoxesMultiplayer(dotsAndBoxesMultiplayer);
    });
  }, []);

  const data = [
    {
      Title: "Hangman",
      Singleplayer: hangmanSingleplayer.popularityCounter,
      Multiplayer: hangmanMultiplayer.popularityCounter,
      amt: 500,
    },
    {
      Title: "Tic-Tac-Toe",
      Singleplayer: 0,
      Multiplayer: tictactoeMultiplayer.popularityCounter,
      amt: 500,
    },
    {
      Title: "Dots-and-Boxes",
      Singleplayer: 0,
      Multiplayer: dotsAndBoxesMultiplayer.popularityCounter,
      amt: 500,
    },
  ];

  return (
    <div>
      <AppNavbar />
      <form className="html" method="post">
        <div className="cover-container d-flex w-100 h-100 p-3 mx-auto flex-column">
          <h1>Game popularity</h1>
          {
            <BarChart
              width={500}
              height={300}
              data={data}
              margin={{
                top: 20,
                right: 30,
                left: 20,
                bottom: 5,
              }}
            >
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="Title" />
              <YAxis />
              <Tooltip />
              <Legend />
              <Bar dataKey="Multiplayer" stackId="a" fill="#8884d8" />
              <Bar dataKey="Singleplayer" stackId="a" fill="#82ca9d" />
            </BarChart>
          }

          <hr />
          <Link className="btn btn-lg buttonHangman" to={ROUTES.ROOT}>
            Back to home
          </Link>
        </div>
      </form>
    </div>
  );
};

export default StatsPage;
