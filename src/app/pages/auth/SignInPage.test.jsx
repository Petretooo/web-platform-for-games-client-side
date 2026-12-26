import { vi } from "vitest";
import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter } from "react-router-dom";
import SignInPage from "./SignInPage";

const mockSignin = vi.fn();
const mockNavigate = vi.fn();

vi.mock("../../context/AuthContext", () => ({
  useAuth: () => ({ signin: mockSignin }),
}));

vi.mock("react-router-dom", async (importOriginal) => {
  const actual = await importOriginal();
  return { ...actual, useNavigate: () => mockNavigate };
});

vi.mock("../../components/AppNavbar", () => ({
  default: function MockAppNavbar() {
    return <div data-testid="navbar" />;
  },
}));

function renderPage() {
  return render(
    <MemoryRouter>
      <SignInPage />
    </MemoryRouter>,
  );
}

beforeEach(() => {
  vi.clearAllMocks();
});

describe("SignInPage", () => {
  test("successful sign-in navigates home", async () => {
    mockSignin.mockResolvedValue({ username: "alice" });
    renderPage();

    await userEvent.type(screen.getByPlaceholderText("Enter username"), "alice");
    await userEvent.type(screen.getByPlaceholderText("Enter Password"), "password123");
    await userEvent.click(screen.getByRole("button", { name: "Sign In" }));

    await waitFor(() => expect(mockSignin).toHaveBeenCalledWith("alice", "password123"));
    await waitFor(() => expect(mockNavigate).toHaveBeenCalledWith("/"));
  });

  test("failed sign-in shows the server error and does not navigate", async () => {
    mockSignin.mockRejectedValue(new Error("Invalid username or password."));
    renderPage();

    await userEvent.type(screen.getByPlaceholderText("Enter username"), "alice");
    await userEvent.type(screen.getByPlaceholderText("Enter Password"), "wrongpassword");
    await userEvent.click(screen.getByRole("button", { name: "Sign In" }));

    expect(await screen.findByText("Invalid username or password.")).toBeInTheDocument();
    expect(mockNavigate).not.toHaveBeenCalled();
  });

  test("failed sign-in without a server message shows the fallback", async () => {
    mockSignin.mockRejectedValue({});
    renderPage();

    await userEvent.type(screen.getByPlaceholderText("Enter username"), "alice");
    await userEvent.type(screen.getByPlaceholderText("Enter Password"), "wrongpassword");
    await userEvent.click(screen.getByRole("button", { name: "Sign In" }));

    expect(
      await screen.findByText(
        /Can not signin successfully ! Please check username\/password again/,
      ),
    ).toBeInTheDocument();
  });

  test("submit button is disabled while signing in", async () => {
    let resolveSignin;
    mockSignin.mockReturnValue(new Promise((resolve) => (resolveSignin = resolve)));
    renderPage();

    await userEvent.type(screen.getByPlaceholderText("Enter username"), "alice");
    await userEvent.type(screen.getByPlaceholderText("Enter Password"), "password123");
    await userEvent.click(screen.getByRole("button", { name: "Sign In" }));

    expect(await screen.findByRole("button", { name: "Signing in…" })).toBeDisabled();
    resolveSignin({ username: "alice" });
    await waitFor(() => expect(screen.getByRole("button", { name: "Sign In" })).not.toBeDisabled());
  });
});
