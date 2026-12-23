import { vi } from "vitest";
import { clearCurrentUser, setCurrentUser } from "./authSession";

// Capture the interceptors apiClient registers, instead of exercising a
// real HTTP client.
const interceptors = { request: null, response: null };

vi.mock("axios", () => ({
  default: {
    create: vi.fn(() => ({
    interceptors: {
      request: { use: vi.fn((fn) => (interceptors.request = fn)) },
      response: { use: vi.fn((onOk, onErr) => (interceptors.response = { onOk, onErr })) },
    },
    })),
  },
}));

beforeEach(() => {
  vi.clearAllMocks();
  clearCurrentUser();
  vi.resetModules();
});

const loadApiClient = async () => (await import("./apiClient")).default;

test("stateless: the client is created without cookie credentials", async () => {
  const axiosModule = await import("axios");
  await loadApiClient();
  expect(axiosModule.default.create).toHaveBeenCalledWith(
    expect.not.objectContaining({ withCredentials: true }),
  );
});

test("request interceptor attaches the in-memory user's Bearer token", async () => {
  await loadApiClient();
  const { setCurrentUser: setUser } = await import("./authSession");
  setUser({ accessToken: "tok-123" });
  const config = interceptors.request({ headers: {} });
  expect(config.headers.Authorization).toBe("Bearer tok-123");
});

test("request interceptor adds no header when signed out or tokenless", async () => {
  await loadApiClient();
  expect(interceptors.request({ headers: {} }).headers).toEqual({});
  const { setCurrentUser: setUser } = await import("./authSession");
  setUser({ username: "a" });
  expect(interceptors.request({ headers: {} }).headers).toEqual({});
});

test("response interceptor normalizes failures and passes successes through", async () => {
  await loadApiClient();
  const response = { data: 1 };
  expect(interceptors.response.onOk(response)).toBe(response);
  await expect(
    interceptors.response.onErr({
      response: { status: 500, data: { message: "boom" } },
      message: "Request failed",
    }),
  ).rejects.toMatchObject({ message: "boom", status: 500 });
});
