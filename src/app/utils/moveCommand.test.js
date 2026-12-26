import {
  isStaleBroadcast,
  moveCommandFields,
  newMoveId,
  versionFromBroadcast,
} from "./moveCommand";

describe("moveCommand (GAME-14)", () => {
  test("newMoveId generates unique ids", () => {
    const ids = new Set(Array.from({ length: 50 }, () => newMoveId()));
    expect(ids.size).toBe(50);
    expect([...ids].every((id) => typeof id === "string" && id.length > 0)).toBe(true);
  });

  test("moveCommandFields carries a moveId and the tracked version", () => {
    const fields = moveCommandFields(4);
    expect(fields.moveId).toEqual(expect.any(String));
    expect(fields.expectedVersion).toBe(4);
  });

  test("moveCommandFields sends null expectedVersion before any versioned broadcast", () => {
    expect(moveCommandFields(null).expectedVersion).toBeNull();
    expect(moveCommandFields(undefined).expectedVersion).toBeNull();
    expect(moveCommandFields("3").expectedVersion).toBeNull();
  });

  test("versionFromBroadcast adopts integer versions and keeps the current one otherwise", () => {
    expect(versionFromBroadcast({ gameVersion: 7 }, 3)).toBe(7);
    expect(versionFromBroadcast({ gameVersion: 0 }, 3)).toBe(0);
    expect(versionFromBroadcast({}, 3)).toBe(3);
    expect(versionFromBroadcast({ gameVersion: "7" }, 3)).toBe(3);
    expect(versionFromBroadcast(null, 3)).toBe(3);
  });

  test("isStaleBroadcast flags only versions older than the tracked one (RT-03)", () => {
    expect(isStaleBroadcast({ gameVersion: 2 }, 5)).toBe(true);
    expect(isStaleBroadcast({ gameVersion: 5 }, 5)).toBe(false);
    expect(isStaleBroadcast({ gameVersion: 6 }, 5)).toBe(false);
    expect(isStaleBroadcast({ gameVersion: 2 }, null)).toBe(false);
    expect(isStaleBroadcast({}, 5)).toBe(false);
    expect(isStaleBroadcast(null, 5)).toBe(false);
  });
});
