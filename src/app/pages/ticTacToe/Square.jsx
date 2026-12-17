import React from "react";

const Square = ({ disableBoard, value, onClick }) => {
  const style = value ? `squares ${value}` : `squares`;

  return (
    <button disabled={disableBoard} className={style} onClick={onClick}>
      {value}
    </button>
  );
};

export default Square;
