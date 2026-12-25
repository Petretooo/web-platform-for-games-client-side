import { vi } from "vitest";
import { render, screen, waitFor, act, fireEvent } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter } from "react-router-dom";
import GameLobbyPopup from "./GameLobbyPopup";

const mockSend = vi.fn();
const mockSubscribe = vi.fn();
const mockNavigate = vi.fn();
const mockJoinRoom = vi.fn();
const mockLeaveRoom = vi.fn();
let capturedBroadcastHandler;

vi.mock("../../hooks/useStompConnection", () => ({
  useStompConnection: (_wsPath, { onConnected } = {}) => {
    mockSubscribe.mockImplementation((_destination, handler) => {
      capturedBroadcastHandler = handler;
    });
    // Invoke asynchronously, like the real hook does after activation.
    if (onConnected) {
      Promise.resolve().then(() => onConnected());
    }
    return { send: mockSend, subscribe: mockSubscribe, connected: true };
  },
}));

vi.mock("react-router-dom", async (importOriginal) => {
  const actual = await importOriginal();
  return { ...actual, useNavigate: () => mockNavigate };
});

const USER = { userId: "user-1", username: "alice" };
const GAME = {
  key: "tictactoe",
  wsPath: "/tictactoe-ws",
  roomService: { joinRoom: mockJoinRoom, leaveRoom: mockLeaveRoom },
};
const ROOM = { gameRoomId: "room-1", gameRoomName: "Room A", firstUser: null, secondUser: null };

function renderLobby(room = ROOM) {
  const props = {
    game: GAME,
    room,
    setRoom: vi.fn(),
    user: USER,
    showLobby: true,
    setShowLobby: vi.fn(),
    setShowModal: vi.fn(),
    onLobbyClosed: vi.fn(),
  };
  render(
    <MemoryRouter>
      <GameLobbyPopup {...props} />
    </MemoryRouter>,
  );
  return props;
}

beforeEach(() => {
  vi.clearAllMocks();
  capturedBroadcastHandler = undefined;
  mockJoinRoom.mockResolvedValue({
    ...ROOM,
    firstUser: { userId: "user-1", username: "alice" },
    secondUser: { userId: "user-2", username: "bob" },
  });
  mockLeaveRoom.mockResolvedValue(ROOM);
});

describe("GameLobbyPopup", () => {
  test("joins once and seeds the opponent from the join response", async () => {
    const props = renderLobby();

    await waitFor(() => expect(mockJoinRoom).toHaveBeenCalledWith("room-1", "user-1"));
    expect(mockJoinRoom).toHaveBeenCalledTimes(1);
    expect(props.setRoom).toHaveBeenCalledWith(
      expect.objectContaining({ secondUser: expect.objectContaining({ username: "bob" }) }),
    );
    // The seeded opponent name shows as soon as the opponent broadcasts.
    await waitFor(() => expect(capturedBroadcastHandler).toBeDefined());
    act(() => {
      capturedBroadcastHandler({
        body: JSON.stringify({
          senderUsername: "bob",
          senderStatus: "JOIN",
          firstUserUsername: "alice",
          firstUserStatus: "JOIN",
          secondUserUsername: "bob",
          secondUserStatus: "JOIN",
        }),
      });
    });
    expect(await screen.findByText("bob - JOIN")).toBeInTheDocument();
  });

  test("join failure surfaces an error instead of crashing", async () => {
    mockJoinRoom.mockRejectedValue({});
    renderLobby();

    expect(await screen.findByText("Could not join the room.")).toBeInTheDocument();
  });

  test("Ready sends a READY lobby message and waits for the server broadcast", async () => {
    renderLobby();
    await waitFor(() => expect(capturedBroadcastHandler).toBeDefined());

    await userEvent.click(screen.getByRole("button", { name: "Ready" }));

    expect(mockSend).toHaveBeenCalledWith(
      expect.stringContaining("room-1"),
      expect.objectContaining({ senderUsername: "alice", senderStatus: "READY" }),
    );
    // No optimistic readiness: the button stays enabled until the server
    // rebuilds the lobby from the persisted room (GAME-13).
    expect(screen.getByRole("button", { name: "Ready" })).not.toBeDisabled();

    act(() => {
      capturedBroadcastHandler({
        body: JSON.stringify({
          senderUsername: "alice",
          senderStatus: "READY",
          firstUserUsername: "alice",
          firstUserStatus: "READY",
          secondUserUsername: "bob",
          secondUserStatus: "JOIN",
        }),
      });
    });
    expect(screen.getByRole("button", { name: "Ready" })).toBeDisabled();
  });

  test("opponent broadcast updates the opponent status", async () => {
    renderLobby();
    await waitFor(() => expect(capturedBroadcastHandler).toBeDefined());

    act(() => {
      capturedBroadcastHandler({
        body: JSON.stringify({
          senderUsername: "bob",
          senderStatus: "READY",
          firstUserUsername: "alice",
          firstUserStatus: "JOIN",
          secondUserUsername: "bob",
          secondUserStatus: "READY",
        }),
      });
    });

    expect(await screen.findByText("bob - READY")).toBeInTheDocument();
  });

  test("both ready starts the countdown and navigates to the room", async () => {
    vi.useFakeTimers();
    try {
      renderLobby();
      // Flush the join promise so the opponent is seeded from the response.
      await act(async () => {});
      act(() => {
        capturedBroadcastHandler({
          body: JSON.stringify({
            senderUsername: "bob",
            senderStatus: "READY",
            firstUserUsername: "alice",
            firstUserStatus: "JOIN",
            secondUserUsername: "bob",
            secondUserStatus: "READY",
          }),
        });
      });
      fireEvent.click(screen.getByRole("button", { name: "Ready" }));
      // The server confirms readiness only through its rebuilt broadcast.
      act(() => {
        capturedBroadcastHandler({
          body: JSON.stringify({
            senderUsername: "alice",
            senderStatus: "READY",
            firstUserUsername: "alice",
            firstUserStatus: "READY",
            secondUserUsername: "bob",
            secondUserStatus: "READY",
          }),
        });
      });

      expect(screen.getByText(/The game is about to start after 7 seconds/)).toBeInTheDocument();
      act(() => {
        vi.advanceTimersByTime(7000);
      });
      expect(mockNavigate).toHaveBeenCalledWith("/tictactoe/multiplayer/room/room-1");
    } finally {
      vi.useRealTimers();
    }
  });

  test("closing a full room leaves it and reports the close", async () => {
    const props = renderLobby({
      ...ROOM,
      firstUser: "user-1",
      secondUser: "user-2",
    });

    await userEvent.click(screen.getByText("Close"));

    await waitFor(() => expect(mockLeaveRoom).toHaveBeenCalledWith("room-1", "user-1"));
    await waitFor(() => expect(props.onLobbyClosed).toHaveBeenCalledTimes(1));
    expect(props.setShowLobby).toHaveBeenCalledWith(false);
  });

  test("leave failure surfaces an error but still closes", async () => {
    mockLeaveRoom.mockRejectedValue({});
    const props = renderLobby({ ...ROOM, firstUser: "user-1", secondUser: "user-2" });

    await userEvent.click(screen.getByText("Close"));

    expect(await screen.findByText("Could not leave the room.")).toBeInTheDocument();
    await waitFor(() => expect(props.onLobbyClosed).toHaveBeenCalledTimes(1));
  });
});
