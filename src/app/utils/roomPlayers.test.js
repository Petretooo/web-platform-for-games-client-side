import {
  lobbyOpponentFor,
  lobbySlotFor,
  lobbySlots,
  playerId,
  playerUsername,
  roomOccupancy,
} from "./roomPlayers";

describe("playerId", () => {
  it("returns string ids as-is and object ids from userId", () => {
    expect(playerId("user-1")).toBe("user-1");
    expect(playerId({ userId: "user-2" })).toBe("user-2");
  });

  it("returns null for free slots", () => {
    expect(playerId(null)).toBeNull();
    expect(playerId(undefined)).toBeNull();
    expect(playerId({})).toBeNull();
  });
});

describe("playerUsername", () => {
  it("returns the username only when the representation carries one", () => {
    expect(playerUsername({ userId: "u1", username: "alice" })).toBe("alice");
    expect(playerUsername("u1")).toBeNull();
    expect(playerUsername({ userId: "u1" })).toBeNull();
    expect(playerUsername(null)).toBeNull();
  });
});

describe("roomOccupancy", () => {
  it("handles the hangman object representation", () => {
    const occupancy = roomOccupancy({
      firstUser: { userId: "u1" },
      secondUser: { userId: "u2" },
    });

    expect(occupancy.firstUserId).toBe("u1");
    expect(occupancy.secondUserId).toBe("u2");
    expect(occupancy.isFull).toBe(true);
    expect(occupancy.isEmpty).toBe(false);
    expect(occupancy.isMember("u2")).toBe(true);
    expect(occupancy.isMember("u3")).toBe(false);
  });

  it("handles the tic-tac-toe / dots string representation", () => {
    const occupancy = roomOccupancy({ firstUser: "u1", secondUser: null });

    expect(occupancy.firstUserId).toBe("u1");
    expect(occupancy.secondUserId).toBeNull();
    expect(occupancy.isFull).toBe(false);
    expect(occupancy.isEmpty).toBe(false);
    expect(occupancy.isMember("u1")).toBe(true);
  });

  it("reports an empty room", () => {
    const occupancy = roomOccupancy({ firstUser: null, secondUser: null });

    expect(occupancy.isEmpty).toBe(true);
    expect(occupancy.isFull).toBe(false);
  });
});

describe("lobby slots (GAME-13)", () => {
  const broadcast = {
    firstUserUsername: "alice",
    firstUserStatus: "READY",
    secondUserUsername: "bob",
    secondUserStatus: "JOIN",
  };

  it("reads both slots from the server broadcast", () => {
    expect(lobbySlots(broadcast)).toEqual([
      { username: "alice", status: "READY" },
      { username: "bob", status: "JOIN" },
    ]);
  });

  it("finds a player's own slot case-insensitively", () => {
    expect(lobbySlotFor(broadcast, "ALICE")).toEqual({ username: "alice", status: "READY" });
    expect(lobbySlotFor(broadcast, "carol")).toBeNull();
  });

  it("finds the opponent slot", () => {
    expect(lobbyOpponentFor(broadcast, "alice")).toEqual({ username: "bob", status: "JOIN" });
    expect(
      lobbyOpponentFor({ firstUserUsername: "alice", firstUserStatus: "JOIN" }, "alice"),
    ).toBeNull();
  });
});
