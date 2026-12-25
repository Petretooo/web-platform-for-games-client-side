import { useEffect, useRef, useState } from "react";
import { useStompConnection } from "../hooks/useStompConnection";
import "../css/components/chat.css";
import { WS_PATHS, chatMessageDestination, chatTopicDestination } from "../constants/websocket";
import { applyChatDiscussion } from "../utils/chatDiscussion";
import { CHAT_MAX_MESSAGE_LENGTH, parseBroadcast, ROOM_STATUSES } from "../utils/stompContract";

// Mirrors ChatServiceImpl.MAX_MESSAGE_LENGTH on the server (CHAT-05): the
// limit is enforced here for feedback and again server-side as the authority.
export const MAX_MESSAGE_LENGTH = CHAT_MAX_MESSAGE_LENGTH;

/**
 * @param {{ username?: string, roomId?: string }} props
 */
const ChatRoom = ({ username, roomId }) => {
  const [publicChats, setPublicChats] = useState([]);
  const [draft, setDraft] = useState("");
  const [sendError, setSendError] = useState("");
  const scrollRef = useRef(null);

  const { send, subscribe, connected } = useStompConnection(WS_PATHS.CHAT, {
    onConnected: () => {
      subscribe(chatTopicDestination(roomId), handleBroadcast);
      joinChat();
    },
    // CHAT-05: a rejected send (e.g. server-side validation) arrives as a
    // STOMP error frame; surface it instead of failing silently.
    onError: (frame) => {
      setSendError(frame?.message || "Message could not be sent.");
    },
  });

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [publicChats]);

  const joinChat = () => {
    send(chatMessageDestination(roomId), {
      senderName: username,
      status: "JOIN",
    });
  };

  const handleBroadcast = (payload) => {
    // RT-01: drop malformed, wrong-version or unknown-status payloads
    // instead of applying them; keep the current history.
    const discussion = parseBroadcast(payload, { statuses: ROOM_STATUSES });
    if (!discussion) {
      return;
    }
    // JOIN replaces with the history snapshot, MESSAGE appends the delta,
    // LEAVE preserves the history (CHAT-03) — never overwrite history on a new message.
    setPublicChats((prev) => applyChatDiscussion(prev, discussion));
  };

  const trimmedDraft = draft.trim();
  const canSend =
    connected && trimmedDraft.length > 0 && trimmedDraft.length <= MAX_MESSAGE_LENGTH;

  const sendMessage = () => {
    if (!canSend) {
      return;
    }
    send(chatMessageDestination(roomId), {
      senderName: username,
      message: trimmedDraft,
      status: "MESSAGE",
    });
    setDraft("");
    setSendError("");
  };

  const handleDraftKeyDown = (event) => {
    if (event.key === "Enter" && !event.shiftKey) {
      event.preventDefault();
      sendMessage();
    }
  };

  return (
    <div className="container">
      {connected && username && (
        <div className="chat-box">
          <div className="chat-content">
            <div ref={scrollRef} className="scrollbar">
              <ul className="chat-messages">
                {publicChats.map((chat, index) => (
                  <li
                    className={`message ${chat.senderName === username && "self"}`}
                    // CHAT-04: stable server id as the key; fall back to the
                    // composite only for messages that arrived without one.
                    key={chat.id ?? `${chat.senderName}-${chat.date || ""}-${chat.message}-${index}`}
                  >
                    {chat.senderName !== username ? (
                      <div className="message-other-user">
                        <div className="avatar">{chat.senderName}</div>
                        <div className="message-data-other">{chat.message}</div>
                      </div>
                    ) : (
                      <div className="message-me">
                        <div className="avatar self">{chat.senderName}</div>
                        <div className="message-data-me">{chat.message}</div>
                      </div>
                    )}
                  </li>
                ))}
              </ul>
            </div>
          </div>
          {sendError && (
            <div className="send-error" role="alert">
              {sendError}
            </div>
          )}
          <div className="send-message">
            <input
              type="text"
              className="input-message"
              placeholder="enter the message"
              value={draft}
              maxLength={MAX_MESSAGE_LENGTH}
              onChange={(event) => setDraft(event.target.value)}
              onKeyDown={handleDraftKeyDown}
            />
            {draft.length > MAX_MESSAGE_LENGTH - 100 && (
              <span className="character-count">
                {draft.length}/{MAX_MESSAGE_LENGTH}
              </span>
            )}
            <button
              type="button"
              className="send-button"
              onClick={sendMessage}
              disabled={!canSend}
            >
              send
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

export default ChatRoom;
