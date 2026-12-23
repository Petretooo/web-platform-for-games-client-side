import { vi } from "vitest";
import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter } from "react-router-dom";
import SignUpPage from "./SignUpPage";

const mockRegister = vi.fn();

vi.mock("../../context/AuthContext", () => ({
  useAuth: () => ({ register: mockRegister }),
}));

vi.mock("../../components/AppNavbar", () => ({
  default: function MockAppNavbar() {
    return <div data-testid="navbar" />;
  },
}));

function renderPage() {
  return render(
    <MemoryRouter>
      <SignUpPage />
    </MemoryRouter>,
  );
}

async function fillValidForm() {
  await userEvent.type(screen.getByPlaceholderText("Enter username"), "alice1");
  await userEvent.type(screen.getByPlaceholderText("Enter Email"), "alice@example.com");
  await userEvent.type(screen.getByPlaceholderText("Enter Password"), "password123");
}

beforeEach(() => {
  vi.clearAllMocks();
});

describe("SignUpPage", () => {
  test("successful registration shows the success message", async () => {
    mockRegister.mockResolvedValue({ message: "User alice1 is registered successfully!" });
    renderPage();

    await fillValidForm();
    await userEvent.click(screen.getByRole("button", { name: "Create" }));

    await waitFor(() =>
      expect(mockRegister).toHaveBeenCalledWith("alice1", "alice@example.com", "password123"),
    );
    expect(await screen.findByText("Successful created account!")).toBeInTheDocument();
  });

  test("failed registration shows the server error message", async () => {
    mockRegister.mockRejectedValue(new Error("Username or email is already taken!"));
    renderPage();

    await fillValidForm();
    await userEvent.click(screen.getByRole("button", { name: "Create" }));

    expect(await screen.findByText("Username or email is already taken!")).toBeInTheDocument();
  });

  test("failed registration without a server message shows the fallback", async () => {
    mockRegister.mockRejectedValue({});
    renderPage();

    await fillValidForm();
    await userEvent.click(screen.getByRole("button", { name: "Create" }));

    expect(await screen.findByText("Could not create the account.")).toBeInTheDocument();
  });

  test("short username, invalid email and short password are flagged inline", async () => {
    renderPage();

    await userEvent.type(screen.getByPlaceholderText("Enter username"), "ab");
    await userEvent.type(screen.getByPlaceholderText("Enter Email"), "not-an-email");
    await userEvent.type(screen.getByPlaceholderText("Enter Password"), "short");

    expect(await screen.findByText("Username must be 5 characters long!")).toBeInTheDocument();
    expect(screen.getByText("Email is not valid!")).toBeInTheDocument();
    expect(screen.getByText("Password must be 10 characters long!")).toBeInTheDocument();
  });

  test("submitting an invalid form does not call register", async () => {
    renderPage();

    await userEvent.type(screen.getByPlaceholderText("Enter username"), "ab");
    await userEvent.type(screen.getByPlaceholderText("Enter Email"), "alice@example.com");
    await userEvent.type(screen.getByPlaceholderText("Enter Password"), "password123");
    await userEvent.click(screen.getByRole("button", { name: "Create" }));

    expect(await screen.findByText("Please check the inputs again!")).toBeInTheDocument();
    expect(mockRegister).not.toHaveBeenCalled();
  });

  test("submit button is disabled while creating", async () => {
    let resolveRegister;
    mockRegister.mockReturnValue(new Promise((resolve) => (resolveRegister = resolve)));
    renderPage();

    await fillValidForm();
    await userEvent.click(screen.getByRole("button", { name: "Create" }));

    expect(await screen.findByRole("button", { name: "Creating…" })).toBeDisabled();
    resolveRegister({ message: "ok" });
    await waitFor(() => expect(screen.getByRole("button", { name: "Create" })).not.toBeDisabled());
  });
});
