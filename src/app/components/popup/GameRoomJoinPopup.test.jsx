import { vi } from "vitest";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import GameRoomJoinPopup from "./GameRoomJoinPopup";

const USER = { userId: "user-1", username: "alice" };

function renderPopup(room, setters = {}) {
  const props = {
    room,
    user: USER,
    showModal: true,
    setShowModal: vi.fn(),
    setShowLobbyPopup: vi.fn(),
    setShowApologizeModal: vi.fn(),
    ...setters,
  };
  render(<GameRoomJoinPopup {...props} />);
  return props;
}

describe("GameRoomJoinPopup", () => {
  test("empty room opens the lobby", async () => {
    const props = renderPopup({ gameRoomName: "Room A", firstUser: null, secondUser: null });

    await userEvent.click(screen.getByRole("button", { name: "Join" }));

    expect(props.setShowLobbyPopup).toHaveBeenCalledWith(true);
    expect(props.setShowApologizeModal).not.toHaveBeenCalled();
    expect(props.setShowModal).toHaveBeenCalledWith(false);
  });

  test("half-full room opens the lobby", async () => {
    const props = renderPopup({ gameRoomName: "Room A", firstUser: "user-2", secondUser: null });

    await userEvent.click(screen.getByRole("button", { name: "Join" }));

    expect(props.setShowLobbyPopup).toHaveBeenCalledWith(true);
    expect(props.setShowApologizeModal).not.toHaveBeenCalled();
  });

  test("full room opens the lobby for an existing member", async () => {
    const props = renderPopup({
      gameRoomName: "Room A",
      firstUser: { userId: "user-1", username: "alice" },
      secondUser: { userId: "user-2", username: "bob" },
    });

    await userEvent.click(screen.getByRole("button", { name: "Join" }));

    expect(props.setShowLobbyPopup).toHaveBeenCalledWith(true);
    expect(props.setShowApologizeModal).not.toHaveBeenCalled();
  });

  test("full room shows the apologize modal for a non-member", async () => {
    const props = renderPopup({
      gameRoomName: "Room A",
      firstUser: "user-2",
      secondUser: "user-3",
    });

    await userEvent.click(screen.getByRole("button", { name: "Join" }));

    expect(props.setShowApologizeModal).toHaveBeenCalledWith(true);
    expect(props.setShowLobbyPopup).not.toHaveBeenCalled();
  });

  test("Close only closes the popup", async () => {
    const props = renderPopup({ gameRoomName: "Room A", firstUser: null, secondUser: null });

    await userEvent.click(screen.getByText("Close"));

    expect(props.setShowModal).toHaveBeenCalledWith(false);
    expect(props.setShowLobbyPopup).not.toHaveBeenCalled();
    expect(props.setShowApologizeModal).not.toHaveBeenCalled();
  });
});
