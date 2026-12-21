// Derives the single outcome popup for a multiplayer game try from the
// server's canonical result DTO (TicTacToeResultDto / DotsAndBoxesResultDto).
//
// The server guarantees win/draw exclusivity (GAME-02 / GAME-09) and sends
// exactly one of: `isDraw`, `winnerId`, `loserId`. There is no `draw` field
// on the wire — the old pages checked both `draw` and `isDraw`, and checked
// them in separate early-returns, so a payload could in principle light up
// more than one popup. Deriving one outcome here makes "exactly one popup"
// structural instead of depending on check order.
//
// Returns one of: "draw" | "won" | "lost" | "none".

export function deriveGameOutcome(payload, currentUserId) {
  if (!payload || typeof payload !== "object" || !currentUserId) {
    return "none";
  }
  if (payload.isDraw === true) {
    return "draw";
  }
  if (payload.winnerId && payload.winnerId === currentUserId) {
    return "won";
  }
  if (payload.loserId && payload.loserId === currentUserId) {
    return "lost";
  }
  return "none";
}

export function isTerminalOutcome(outcome) {
  return outcome === "draw" || outcome === "won" || outcome === "lost";
}

export default deriveGameOutcome;
