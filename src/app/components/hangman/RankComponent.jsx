/**
 * @param {{ rankList?: Array<{ id: string | number, username: string, word: string, score: string | number, date: string }> }} props
 */
const RankComponent = ({ rankList = null }) => {
  return (
    <div className="row justify-content-center">
      <div className="col-auto ">
        <table className="table table-striped table-hover">
          <thead className="thead-light">
            <tr>
              <th>Username</th>
              <th>Word</th>
              <th>Score</th>
              <th>Date</th>
            </tr>
          </thead>
          <tbody>
            {rankList &&
              rankList.map((rank) => (
                <tr key={rank.id}>
                  <td>{rank.username}</td>
                  <td>{rank.word}</td>
                  <td>{rank.score}</td>
                  <td>{rank.date}</td>
                </tr>
              ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default RankComponent;
