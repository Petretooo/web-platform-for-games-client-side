import { useEffect, useState } from "react";
import AppNavbar from "../../components/AppNavbar";
import RankService from "../../services/RankService";
import RankComponent from "../../components/hangman/RankComponent";
import "../../css/games/hangman/wrapperHangman.css";

const RankPage = () => {
  const [allTimeRankings, setAllTimeRankings] = useState([]);
  const [monthlyRankings, setMonthlyRankings] = useState([]);

  useEffect(() => {
    Promise.all([RankService.getAllTimeRankings(), RankService.getMonthlyRankings()]).then(
      ([allTime, monthly]) => {
        setAllTimeRankings(allTime);
        setMonthlyRankings(monthly);
      },
    );
  }, []);

  return (
    <div className="text-center">
      <AppNavbar />
      <div className="row">
        <div className="col-sm">
          <h2>Top 10 ever</h2>
          {allTimeRankings && (
            <div>
              <RankComponent rankList={allTimeRankings} />
            </div>
          )}
        </div>
        <div className="col-sm">
          <h2>Top 10 for the month</h2>
          {monthlyRankings && (
            <div>
              <RankComponent rankList={monthlyRankings} />
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default RankPage;
