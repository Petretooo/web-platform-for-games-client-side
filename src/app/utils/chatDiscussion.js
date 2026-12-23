// Applies one chat broadcast (MessageDiscussion) to the visible history.
//
// The server sends three kinds of payloads for a room:
//   JOIN    -> the full persisted history (a snapshot: replace, never append)
//   MESSAGE -> the single new message (a delta: append, never overwrite)
//   LEAVE   -> no messages to apply (a participant left; history is preserved, CHAT-03)
//
// The old ChatRoom did `setPublicChats(payloadData.messages)` for every
// payload, so a second MESSAGE wiped the first message from view.
// This reducer is pure and never mutates `previous`: call it from a
// functional state update, e.g. `setPublicChats(prev => applyChatDiscussion(prev, data))`.

export function applyChatDiscussion(previous, discussion) {
  if (!discussion || !Array.isArray(discussion.messages)) {
    // Malformed / rejected payload: keep the current history rather than blanking it.
    return previous;
  }

  switch (discussion.status) {
    case "JOIN":
      // Snapshot: copy so later appends never mutate the payload array.
      return [...discussion.messages];
    case "MESSAGE": {
      // Delta: append only the new messages, preserving everything already shown.
      // CHAT-04: messages carry a stable server id; skip any delta whose id is
      // already visible (reconnect replays, duplicate broadcasts) instead of
      // rendering it twice. Messages without an id always append.
      const seenIds = new Set(
        previous.map((chat) => chat.id).filter((id) => id != null),
      );
      const fresh = discussion.messages.filter(
        (chat) => chat.id == null || !seenIds.has(chat.id),
      );
      return [...previous, ...fresh];
    }
    case "LEAVE":
      // CHAT-03: one player's leave preserves the other players' history.
      return previous;
    default:
      // Unknown status: treat a non-empty payload as a snapshot only when it
      // looks like one; otherwise leave history untouched.
      return discussion.messages.length > 0 ? [...discussion.messages] : previous;
  }
}

export default applyChatDiscussion;
