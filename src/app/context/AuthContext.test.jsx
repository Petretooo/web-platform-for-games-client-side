import { vi } from "vitest";
import { render, screen, fireEvent, act } from "@testing-library/react";
import { MemoryRouter, Routes, Route } from "react-router-dom";
import { AuthProvider, useAuth } from "./AuthContext";
import AuthRoute from "../components/AuthRoute";
import { clearCurrentUser, setCurrentUser } from "../services/authSession";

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
  clearCurrentUser();
});

test("starts signed out when nothing is in memory", () => {
  render(
    <AuthProvider>
      <Probe />
    </AuthProvider>,
  );

  expect(screen.getByTestId("state")).toHaveTextContent("signed-out");
});

test("signin updates the reactive state without a reload and keeps the token in memory only", async () => {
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
  // SEC-09: the token is never written to persistent browser storage.
  expect(localStorage.getItem("user")).toBeNull();
  expect(sessionStorage.getItem("user")).toBeNull();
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
});

test("AuthRoute blocks non-admins from admin routes (SEC-12)", async () => {
  setCurrentUser(USER); // ROLE_USER only
  render(
    <AuthProvider>
      <MemoryRouter initialEntries={["/admin"]}>
        <Routes>
          <Route
            path="/admin"
            element={<AuthRoute element={<div>Admin</div>} admin />}
          />
          <Route path="/" element={<div>Home</div>} />
        </Routes>
      </MemoryRouter>
    </AuthProvider>,
  );

  expect(await screen.findByText("Home")).toBeInTheDocument();
  expect(screen.queryByText("Admin")).not.toBeInTheDocument();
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

  setCurrentUser(USER);
  render(renderGuarded());
  expect(await screen.findByText("Protected")).toBeInTheDocument();
});
