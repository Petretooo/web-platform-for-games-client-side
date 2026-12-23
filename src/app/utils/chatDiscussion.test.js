import { applyChatDiscussion } from "./chatDiscussion";

const msg = (senderName, message, date = "2026-12-21T10:00:00Z") => ({
  senderName,
  message,
  date,
});

test("JOIN replaces history with the snapshot (rejoin)", () => {
  const previous = [msg("alice", "stale")];
  const result = applyChatDiscussion(previous, {
    status: "JOIN",
    messages: [msg("alice", "first"), msg("bob", "second")],
  });
  expect(result).toEqual([msg("alice", "first"), msg("bob", "second")]);
  expect(previous).toEqual([msg("alice", "stale")]); // not mutated
});

test("JOIN with empty history yields an empty state", () => {
  expect(applyChatDiscussion([msg("alice", "old")], { status: "JOIN", messages: [] })).toEqual([]);
});

test("two sequential MESSAGE deltas both remain visible", () => {
  const afterFirst = applyChatDiscussion([], {
    status: "MESSAGE",
    messages: [msg("alice", "hello")],
  });
  const afterSecond = applyChatDiscussion(afterFirst, {
    status: "MESSAGE",
    messages: [msg("bob", "hi back")],
  });
  expect(afterSecond).toEqual([msg("alice", "hello"), msg("bob", "hi back")]);
  expect(afterFirst).toEqual([msg("alice", "hello")]); // previous state untouched
});

test("MESSAGE appends to a JOIN snapshot instead of overwriting it", () => {
  const joined = applyChatDiscussion([], {
    status: "JOIN",
    messages: [msg("alice", "earlier")],
  });
  const result = applyChatDiscussion(joined, {
    status: "MESSAGE",
    messages: [msg("bob", "new")],
  });
  expect(result).toHaveLength(2);
  expect(result[0].message).toBe("earlier");
  expect(result[1].message).toBe("new");
});

test("CHAT-04: MESSAGE deltas with an already-visible id are not duplicated", () => {
  const withId = (id, senderName, message) => ({ id, senderName, message });
  const joined = applyChatDiscussion([], {
    status: "JOIN",
    messages: [withId("m1", "alice", "hello")],
  });
  // Replayed delta (same id) must not render twice.
  const replayed = applyChatDiscussion(joined, {
    status: "MESSAGE",
    messages: [withId("m1", "alice", "hello")],
  });
  expect(replayed).toHaveLength(1);
  // A genuinely new id still appends.
  const appended = applyChatDiscussion(replayed, {
    status: "MESSAGE",
    messages: [withId("m2", "bob", "hi back")],
  });
  expect(appended).toHaveLength(2);
  expect(appended[1].id).toBe("m2");
});

test("CHAT-03: LEAVE preserves the history", () => {
  const previous = [msg("alice", "hello")];
  expect(applyChatDiscussion(previous, { status: "LEAVE", messages: [] })).toBe(previous);
});

test("malformed payloads never blank the current history", () => {
  const previous = [msg("alice", "hello")];
  expect(applyChatDiscussion(previous, null)).toBe(previous);
  expect(applyChatDiscussion(previous, {})).toBe(previous);
  expect(applyChatDiscussion(previous, { status: "MESSAGE" })).toBe(previous);
  expect(applyChatDiscussion(previous, { status: "MESSAGE", messages: "nope" })).toBe(previous);
});
