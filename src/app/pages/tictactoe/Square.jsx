import React from "react";
import PropTypes from "prop-types";

const Square = ({ disableBoard = false, value = null, onClick }) => {
  const style = value ? `squares ${value}` : `squares`;

  return (
    <button disabled={disableBoard} className={style} onClick={onClick}>
      {value}
    </button>
  );
};

Square.propTypes = {
  disableBoard: PropTypes.bool,
  value: PropTypes.string,
  onClick: PropTypes.func.isRequired,
};

export default Square;
