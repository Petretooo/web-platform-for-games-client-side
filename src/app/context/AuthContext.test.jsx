import { vi } from "vitest";
import { render, screen, fireEvent, act } from "@testing-library/react";
import { MemoryRouter, Routes, Route } from "react-router-dom";
import { AuthProvider, useAuth } from "./AuthContext";
import AuthRoute from "../components/AuthRoute";

const mockPost = vi.fn();

vi.mock("../services/apiClient", () => ({
  __esModule: true,
  default: { post: (...args) => mockPost(...args) },
}));

const USER = {
  userId: "user-1",
  username: "alice",
  accessToken: "token-1",
  tokenType: "Bearer",
  authorities: [{ authority: "ROLE_USER" }],
};

function Probe() {
  const { user, isAuthenticated, signin, signOut } = useAuth();
  return (
    <div>
      <span data-testid="state">{isAuthenticated ? user.username : "signed-out"}</span>
      <button type="button" onClick={() => signin("alice", "password")}>
        Sign in
      </button>
      <button type="button" onClick={signOut}>
        Sign out
      </button>
    </div>
  );
}

beforeEach(() => {
  vi.clearAllMocks();
  localStorage.clear();
});

test("starts signed out when nothing is stored", () => {
  render(
    <AuthProvider>
      <Probe />
    </AuthProvider>,
  );

  expect(screen.getByTestId("state")).toHaveTextContent("signed-out");
});

test("signin updates the reactive state without a reload", async () => {
  mockPost.mockResolvedValue({ data: USER });
  render(
    <AuthProvider>
      <Probe />
    </AuthProvider>,
  );

  await act(async () => {
    fireEvent.click(screen.getByRole("button", { name: "Sign in" }));
  });

  expect(await screen.findByTestId("state")).toHaveTextContent("alice");
  expect(localStorage.getItem("user")).toContain("alice");
});

test("signOut clears the reactive state", async () => {
  mockPost.mockResolvedValue({ data: USER });
  render(
    <AuthProvider>
      <Probe />
    </AuthProvider>,
  );
  await act(async () => {
    fireEvent.click(screen.getByRole("button", { name: "Sign in" }));
  });
  await screen.findByText("alice");

  fireEvent.click(screen.getByRole("button", { name: "Sign out" }));

  expect(screen.getByTestId("state")).toHaveTextContent("signed-out");
  expect(localStorage.getItem("user")).toBeNull();
});

test("a storage event from another tab syncs the state", async () => {
  render(
    <AuthProvider>
      <Probe />
    </AuthProvider>,
  );
  expect(screen.getByTestId("state")).toHaveTextContent("signed-out");

  act(() => {
    localStorage.setItem("user", JSON.stringify(USER));
    window.dispatchEvent(new StorageEvent("storage", { key: "user" }));
  });

  expect(await screen.findByTestId("state")).toHaveTextContent("alice");
});

test("AuthRoute redirects when signed out and renders when signed in", async () => {
  const renderGuarded = () => (
    <AuthProvider>
      <MemoryRouter initialEntries={["/protected"]}>
        <Routes>
          <Route path="/protected" element={<AuthRoute element={<div>Protected</div>} />} />
          <Route path="/signin" element={<div>Sign in page</div>} />
        </Routes>
      </MemoryRouter>
    </AuthProvider>
  );

  const { unmount } = render(renderGuarded());
  expect(await screen.findByText("Sign in page")).toBeInTheDocument();
  unmount();

  localStorage.setItem("user", JSON.stringify(USER));
  render(renderGuarded());
  expect(await screen.findByText("Protected")).toBeInTheDocument();
});
