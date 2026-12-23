import { vi } from "vitest";
import { render, screen, fireEvent } from "@testing-library/react";
import LoadingState from "./LoadingState";
import ErrorState from "./ErrorState";

describe("LoadingState", () => {
  it("announces the loading message", () => {
    render(<LoadingState message="Loading rankings…" />);

    expect(screen.getByText("Loading rankings…")).toBeInTheDocument();
  });
});

describe("ErrorState", () => {
  it("shows the message and calls onRetry from the button", () => {
    const onRetry = vi.fn();
    render(<ErrorState message="Could not load the words." onRetry={onRetry} />);

    expect(screen.getByRole("alert")).toHaveTextContent("Could not load the words.");
    fireEvent.click(screen.getByRole("button", { name: "Try again" }));
    expect(onRetry).toHaveBeenCalledTimes(1);
  });

  it("omits the retry button when no handler is given", () => {
    render(<ErrorState message="Could not load the words." />);

    expect(screen.queryByRole("button")).not.toBeInTheDocument();
  });
});
