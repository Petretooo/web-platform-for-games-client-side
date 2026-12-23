import { useCallback, useEffect, useState } from "react";
import AppNavbar from "../../components/AppNavbar";
import RankService from "../../services/RankService";
import RankComponent from "../../components/hangman/RankComponent";
import { errorMessage } from "../../services/apiError";
import LoadingState from "../../components/LoadingState";
import ErrorState from "../../components/ErrorState";
import "../../css/games/hangman/wrapperHangman.css";

const RankPage = () => {
  const [allTimeRankings, setAllTimeRankings] = useState([]);
  const [monthlyRankings, setMonthlyRankings] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState("");

  const loadRankings = useCallback(async () => {
    setIsLoading(true);
    setError("");
    try {
      const [allTime, monthly] = await Promise.all([
        RankService.getAllTimeRankings(),
        RankService.getMonthlyRankings(),
      ]);
      setAllTimeRankings(allTime);
      setMonthlyRankings(monthly);
    } catch (err) {
      setError(errorMessage(err, "Could not load the rankings."));
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    loadRankings();
  }, [loadRankings]);

  return (
    <div className="text-center">
      <AppNavbar />
      {isLoading ? (
        <LoadingState message="Loading rankings…" />
      ) : error ? (
        <ErrorState message={error} onRetry={loadRankings} />
      ) : (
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
      )}
    </div>
  );
};

export default RankPage;
