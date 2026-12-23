import { vi } from "vitest";
import { renderHook, act, waitFor } from "@testing-library/react";
import { useGameRoom } from "./useGameRoom";
import { AuthProvider } from "../context/AuthContext";

const mockGetRooms = vi.fn();
const mockGetRoomById = vi.fn();

vi.mock("../services/AuthenticationService", () => ({
  __esModule: true,
  default: { getCurrentUser: () => ({ userId: "me", username: "me" }) },
}));

const wrapper = ({ children }) => <AuthProvider>{children}</AuthProvider>;

const game = {
  roomService: {
    getRooms: (...args) => mockGetRooms(...args),
    getRoomById: (...args) => mockGetRoomById(...args),
  },
};

beforeEach(() => {
  vi.clearAllMocks();
  mockGetRooms.mockResolvedValue([{ gameRoomId: "room-1", gameRoomName: "Stale" }]);
});

test("loads the authoritative room list on mount", async () => {
  const { result } = renderHook(() => useGameRoom(game), { wrapper });

  await waitFor(() => expect(result.current.isLoadingRooms).toBe(false));
  expect(result.current.gameRooms).toEqual([
    { gameRoomId: "room-1", gameRoomName: "Stale" },
  ]);
  expect(result.current.roomsError).toBe("");
});

test("selectRoom re-fetches the room before opening the join popup", async () => {
  mockGetRoomById.mockResolvedValue({ gameRoomId: "room-1", gameRoomName: "Fresh" });
  const { result } = renderHook(() => useGameRoom(game), { wrapper });
  await waitFor(() => expect(result.current.isLoadingRooms).toBe(false));

  await act(async () => {
    await result.current.selectRoom({ gameRoomId: "room-1", gameRoomName: "Stale" });
  });

  expect(mockGetRoomById).toHaveBeenCalledWith("room-1");
  expect(result.current.gameRoom).toEqual({ gameRoomId: "room-1", gameRoomName: "Fresh" });
  expect(result.current.showModal).toBe(true);
});

test("selectRoom surfaces a load failure instead of opening the popup", async () => {
  mockGetRoomById.mockRejectedValue(new Error("Room not found: room-1"));
  const { result } = renderHook(() => useGameRoom(game), { wrapper });
  await waitFor(() => expect(result.current.isLoadingRooms).toBe(false));

  await act(async () => {
    await result.current.selectRoom({ gameRoomId: "room-1" });
  });

  expect(result.current.showModal).toBe(false);
  expect(result.current.roomsError).toBe("Room not found: room-1");
});

test("refreshRooms reloads the list from the server", async () => {
  const { result } = renderHook(() => useGameRoom(game), { wrapper });
  await waitFor(() => expect(result.current.isLoadingRooms).toBe(false));

  mockGetRooms.mockResolvedValue([{ gameRoomId: "room-2", gameRoomName: "New" }]);
  await act(async () => {
    await result.current.refreshRooms();
  });

  expect(result.current.gameRooms).toEqual([{ gameRoomId: "room-2", gameRoomName: "New" }]);
});
