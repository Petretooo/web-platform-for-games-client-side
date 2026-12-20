import React, { useState, useEffect } from "react";
import AppNavbar from "../../components/AppNavbar";
import RankService from "../../services/RankService";
import RankComponent from "../../components/hangman/RankComponent";
import "../../css/games/hangman/wrapperHangman.css";

const RankPage = () => {
  const [rankTopTen, setRankTopTen] = useState([]);
  const [rankTopTenMonth, setRankTopTenMonth] = useState([]);

  useEffect(() => {
    RankService.getRankTopTen().then((res) => setRankTopTen(res));
    RankService.getRankTopMonth().then((res) => setRankTopTenMonth(res));
  }, []);

  return (
    <div className="text-center" data-gr-c-s-loaded="true">
      <AppNavbar />
      <div className="row">
        <div className="col-sm">
          <h2>Top 10 ever</h2>
          {rankTopTen && (
            <div>
              <RankComponent rankList={rankTopTen} />
            </div>
          )}
        </div>
        <div className="col-sm">
          <h2>Top 10 for the month</h2>
          {rankTopTen && (
            <div>
              <RankComponent rankList={rankTopTenMonth} />
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default RankPage;
