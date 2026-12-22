import { useEffect, useMemo, useState } from "react";
import AppNavbar from "../../components/AppNavbar";
import { Link } from "react-router-dom";
import { ROUTES } from "../../constants/routes";

import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend } from "recharts";

import "../../css/games/hangman/wrapperHangman.css";
import "../../css/games/hangman/hangmanHomePage.css";

import StatsService from "../../services/StatsService";

const findStat = (stats, gameTitle, gameMode) =>
  stats.find((stat) => stat.gameTitle === gameTitle && stat.gameMode === gameMode);

const StatsPage = () => {
  const [stats, setStats] = useState([]);

  useEffect(() => {
    StatsService.getAllStats().then((res) => setStats(res));
  }, []);

  const chartData = useMemo(
    () => [
      {
        Title: "Hangman",
        Singleplayer: findStat(stats, "HANGMAN", "SINGLEPLAYER")?.popularityCounter ?? 0,
        Multiplayer: findStat(stats, "HANGMAN", "MULTIPLAYER")?.popularityCounter ?? 0,
      },
      {
        Title: "Tic-Tac-Toe",
        Singleplayer: 0,
        Multiplayer: findStat(stats, "TICTACTOE", "MULTIPLAYER")?.popularityCounter ?? 0,
      },
      {
        Title: "Dots-and-Boxes",
        Singleplayer: 0,
        Multiplayer: findStat(stats, "DOTSANDBOXES", "MULTIPLAYER")?.popularityCounter ?? 0,
      },
    ],
    [stats],
  );

  return (
    <div>
      <AppNavbar />
      <div className="cover-container d-flex w-100 h-100 p-3 mx-auto flex-column">
        <h1>Game popularity</h1>
        <BarChart
          width={500}
          height={300}
          data={chartData}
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

        <hr />
        <Link className="btn btn-lg buttonHangman" to={ROUTES.ROOT}>
          Back to home
        </Link>
      </div>
    </div>
  );
};

export default StatsPage;
