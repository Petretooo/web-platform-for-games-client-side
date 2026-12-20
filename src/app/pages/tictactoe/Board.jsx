import React from "react";
import PropTypes from "prop-types";
import Square from "./Square";

const Board = ({ disable, squares, onClick }) => (
  <div className="board">
    {squares.map((square, i) => (
      <Square disableBoard={disable} key={i} value={square} onClick={() => onClick(i)} />
    ))}
  </div>
);

Board.propTypes = {
  disable: PropTypes.bool,
  squares: PropTypes.arrayOf(PropTypes.string).isRequired,
  onClick: PropTypes.func.isRequired,
};

Board.defaultProps = {
  disable: false,
};

export default Board;
