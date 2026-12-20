import React from "react";
import PropTypes from "prop-types";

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

RankComponent.propTypes = {
  rankList: PropTypes.arrayOf(
    PropTypes.shape({
      id: PropTypes.oneOfType([PropTypes.string, PropTypes.number]),
      username: PropTypes.string,
      word: PropTypes.string,
      score: PropTypes.oneOfType([PropTypes.string, PropTypes.number]),
      date: PropTypes.string,
    }),
  ),
};

RankComponent.defaultProps = {
  rankList: null,
};

export default RankComponent;
