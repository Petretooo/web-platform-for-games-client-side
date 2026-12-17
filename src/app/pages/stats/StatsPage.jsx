/* eslint-disable no-unused-vars */
import React, { useEffect, useState } from "react";
import AppNavbar from "../../components/AppNavbar";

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

import "bootstrap/dist/css/bootstrap.css";
import "../../css/wrapperHangman.css";
import "../../css/hangmanHomePage.css";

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
      console.log(res);

      let hangmanMultiplayer = res.find(
        (s) => s.gameTitle === "HANGMAN" && s.gameMode === "MULTIPLAYER"
      );
      setHangmanMultiplayer(hangmanMultiplayer);
      console.log(hangmanMultiplayer);

      let hangmanSingleplayer = res.find(
        (s) => s.gameTitle === "HANGMAN" && s.gameMode === "SINGLEPLAYER"
      );
      setHangmanSingleplayer(hangmanSingleplayer);
      console.log(hangmanSingleplayer);

      let tictacToeMultiplayer = res.find(
        (s) => s.gameTitle === "TICTACTOE" && s.gameMode === "MULTIPLAYER"
      );
      setTictactoeMultiplayer(tictacToeMultiplayer);
      console.log(tictacToeMultiplayer);

      let dotsAndBoxesMultiplayer = res.find(
        (s) => s.gameTitle === "DOTSANDBOXES" && s.gameMode === "MULTIPLAYER"
      );
      setDotsAndBoxesMultiplayer(dotsAndBoxesMultiplayer);
      console.log(dotsAndBoxesMultiplayer);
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
          <a className="btn btn-lg buttonHangman" href="/">
            Back to home
          </a>
        </div>
      </form>
    </div>
  );
};

export default StatsPage;
