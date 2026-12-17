import React from "react";

const RankComponent = ({ rankList }) => {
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
              rankList.map((r) => (
                <tr key={r.id}>
                  <td>{r.username}</td>
                  <td>{r.word}</td>
                  <td>{r.score}</td>
                  <td>{r.date}</td>
                </tr>
              ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default RankComponent;
