import React from "react";
import Square from "./Square";

const Board = ({ disable, squares, onClick }) => (
  <div className="board">
    {squares.map((square, i) => (
      <Square
        disableBoard={disable}
        key={i}
        value={square}
        onClick={() => onClick(i)}
      />
    ))}
  </div>
);

export default Board;
