import apiClient from "./apiClient";
import { createGameRoomService } from "./gameRoomServiceFactory";
import { createGameService } from "./gameServiceFactory";
import { GAMES } from "../config/games";

// Services go through apiClient (the single axios instance), so mock that
// module rather than the global axios package.
jest.mock("./apiClient", () => ({
  __esModule: true,
  default: {
    get: jest.fn(),
    post: jest.fn(),
    put: jest.fn(),
    delete: jest.fn(),
  },
}));

const ok = (data) => Promise.resolve({ data });

beforeEach(() => {
  jest.clearAllMocks();
});

describe("createGameRoomService", () => {
  it("builds URLs from the base path and unwraps response.data", async () => {
    apiClient.get.mockResolvedValue(ok([{ gameRoomId: 1 }]));
    const service = createGameRoomService("/api/v1/multiplayer/tictactoe");

    await expect(service.getGameRooms()).resolves.toEqual([{ gameRoomId: 1 }]);
    expect(apiClient.get).toHaveBeenCalledWith("/api/v1/multiplayer/tictactoe");
  });

  it("posts a room to <base>/create and joins/leaves via <base>/join|leave", async () => {
    apiClient.post.mockResolvedValue(ok({ gameRoomId: 2 }));
    apiClient.put.mockResolvedValue(ok({ gameRoomId: 2 }));
    const service = createGameRoomService("/api/v1/multiplayer/dotsandboxes");

    await service.postGameRoom("Room A", 7);
    expect(apiClient.post).toHaveBeenCalledWith("/api/v1/multiplayer/dotsandboxes/create", {
      gameRoomName: "Room A",
      firstUserId: 7,
    });

    await service.joinGameRoom(2, 7);
    expect(apiClient.put).toHaveBeenCalledWith("/api/v1/multiplayer/dotsandboxes/join", {
      gameRoomId: 2,
      userId: 7,
    });

    await service.leaveGameRoom(2, 7);
    expect(apiClient.put).toHaveBeenCalledWith("/api/v1/multiplayer/dotsandboxes/leave", {
      gameRoomId: 2,
      userId: 7,
    });
  });

  it("fetches a room by id only, unless a username is given", async () => {
    apiClient.get.mockResolvedValue(ok({}));
    const service = createGameRoomService("/api/v1/multiplayer/tictactoe");

    await service.getRoomGame(9);
    expect(apiClient.get).toHaveBeenCalledWith("/api/v1/multiplayer/tictactoe/room/9");

    await service.getRoomGame(9, "alice");
    expect(apiClient.get).toHaveBeenCalledWith(
      "/api/v1/multiplayer/tictactoe/room/9/username/alice",
    );
  });

  it("only exposes the Hangman extras when requested", async () => {
    const plain = createGameRoomService("/api/v1/multiplayer/tictactoe");
    expect(plain.getUsedLetters).toBeUndefined();
    expect(plain.updateGame).toBeUndefined();
    expect(plain.getCurrentGameAlphabet).toBeUndefined();

    apiClient.get.mockResolvedValue(ok(["a", "b"]));
    apiClient.put.mockResolvedValue({ status: 200 });
    const hangman = createGameRoomService("/api/v1/multiplayer/hangman", {
      hangmanExtras: true,
    });

    await expect(hangman.getUsedLetters(3, "alice")).resolves.toEqual(["a", "b"]);
    expect(apiClient.get).toHaveBeenCalledWith(
      "/api/v1/multiplayer/hangman/room/letters/3/username/alice",
    );

    await hangman.updateGame(3, "alice", "x");
    expect(apiClient.put).toHaveBeenCalledWith(
      "/api/v1/multiplayer/hangman/room/try/3/username/alice?letter=x",
    );

    await hangman.getCurrentGameAlphabet(3, "alice");
    expect(apiClient.get).toHaveBeenCalledWith(
      "/api/v1/multiplayer/hangman/room/alphabet/3/username/alice",
    );
  });

  it("propagates failures instead of swallowing them", async () => {
    // Error normalization now happens in apiClient's response interceptor;
    // the factory itself must not swallow a rejection.
    const failure = new Error("boom");
    apiClient.get.mockRejectedValue(failure);
    const service = createGameRoomService("/api/v1/multiplayer/tictactoe");
    await expect(service.getGameRooms()).rejects.toBe(failure);
  });
});

describe("createGameService", () => {
  it("uses the plain game API for non-Hangman games", async () => {
    apiClient.get.mockResolvedValue(ok({ id: 1 }));
    apiClient.post.mockResolvedValue({ status: 201 });
    const service = createGameService("/api/v1/games/tictactoe");

    await service.getGameById(1);
    expect(apiClient.get).toHaveBeenCalledWith("/api/v1/games/tictactoe/1");
    await service.postGame();
    expect(apiClient.post).toHaveBeenCalledWith("/api/v1/games/tictactoe");
    expect(service.updateGame).toBeUndefined();
  });

  it("creates Hangman games for a username and exposes Hangman extras", async () => {
    apiClient.post.mockResolvedValue({ status: 201 });
    apiClient.get.mockResolvedValue(ok(["a"]));
    apiClient.put.mockResolvedValue({ status: 200 });
    const service = createGameService("/api/v1/games/hangman", {
      hangmanExtras: true,
    });

    await service.postGame("alice");
    expect(apiClient.post).toHaveBeenCalledWith("/api/v1/games/hangman/create/alice");

    await service.getCurrentGameAlphabet(5);
    expect(apiClient.get).toHaveBeenCalledWith("/api/v1/alphabet/5");

    await service.getUsedLetters(5);
    expect(apiClient.get).toHaveBeenCalledWith("/api/v1/games/hangman/letters/5");

    await service.updateGame(5, "z");
    expect(apiClient.put).toHaveBeenCalledWith("/api/v1/games/hangman/5?letter=z");
  });
});

describe("GAMES config", () => {
  it("defines one entry per game with matching routes, ws paths and APIs", () => {
    expect(Object.keys(GAMES).sort()).toEqual(["dotsandboxes", "hangman", "tictactoe"]);
    for (const game of Object.values(GAMES)) {
      expect(game.key).toBeTruthy();
      expect(game.homeRoute).toBe(`/${game.key}`);
      expect(game.wsPath).toBe(`/${game.key}-ws`);
      expect(game.baseApi).toBe(`/api/v1/multiplayer/${game.key}`);
      expect(game.gameApi).toBe(`/api/v1/games/${game.key}`);
      expect(game.image).toBeTruthy();
      expect(typeof game.roomService.getGameRooms).toBe("function");
      expect(typeof game.gameService.getAllGames).toBe("function");
    }
    // Only Hangman gets the extra endpoints.
    expect(GAMES.hangman.roomService.getUsedLetters).toBeDefined();
    expect(GAMES.tictactoe.roomService.getUsedLetters).toBeUndefined();
    expect(GAMES.dotsandboxes.gameService.updateGame).toBeUndefined();
  });
});
