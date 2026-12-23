import { errorMessage, normalizeApiError } from "./apiError";

describe("normalizeApiError", () => {
  it("reads the detail of a ProblemDetail error body (API-02)", () => {
    const error = {
      response: {
        status: 409,
        data: {
          type: "/errors/conflict",
          title: "Conflict",
          status: 409,
          detail: "Fail -> Username is already taken!",
          instance: "/api/v1/auth/registrations",
          requestId: "req-1",
        },
      },
      message: "Request failed with status code 409",
    };

    const normalized = normalizeApiError(error);

    expect(normalized.message).toBe("Fail -> Username is already taken!");
    expect(normalized.status).toBe(409);
  });

  it("falls back to the legacy message field", () => {
    const error = {
      response: { status: 400, data: { message: "legacy message" } },
      message: "Request failed with status code 400",
    };

    expect(normalizeApiError(error).message).toBe("legacy message");
  });

  it("errorMessage returns the normalized message for display", () => {
    const normalized = normalizeApiError({
      response: { status: 409, data: { detail: "Fail -> Username is already taken!" } },
      message: "Request failed with status code 409",
    });

    expect(errorMessage(normalized)).toBe("Fail -> Username is already taken!");
  });

  it("errorMessage falls back when the error carries no message", () => {
    expect(errorMessage(null, "Fallback text")).toBe("Fallback text");
    expect(errorMessage(new Error(""))).toBe(
      "Something went wrong. Please try again.",
    );
  });

  it("falls back to the axios message when the body has no text", () => {
    const error = {
      response: { status: 500, data: {} },
      message: "Request failed with status code 500",
    };

    expect(normalizeApiError(error).message).toBe(
      "Request failed with status code 500",
    );
  });
});
