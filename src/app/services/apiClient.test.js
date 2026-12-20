import { STORAGE_KEYS } from "../constants/storageKeys";

// Capture the interceptors apiClient registers, instead of exercising a
// real HTTP client.
const interceptors = { request: null, response: null };

jest.mock("axios", () => ({
  create: jest.fn(() => ({
    interceptors: {
      request: { use: jest.fn((fn) => (interceptors.request = fn)) },
      response: { use: jest.fn((onOk, onErr) => (interceptors.response = { onOk, onErr })) },
    },
  })),
}));

beforeEach(() => {
  jest.clearAllMocks();
  localStorage.clear();
  jest.resetModules();
});

const loadApiClient = () => require("./apiClient").default;

test("request interceptor attaches the stored user's Bearer token", () => {
  loadApiClient();
  localStorage.setItem(STORAGE_KEYS.USER, JSON.stringify({ accessToken: "tok-123" }));
  const config = interceptors.request({ headers: {} });
  expect(config.headers.Authorization).toBe("Bearer tok-123");
});

test("request interceptor adds no header when signed out or tokenless", () => {
  loadApiClient();
  expect(interceptors.request({ headers: {} }).headers).toEqual({});
  localStorage.setItem(STORAGE_KEYS.USER, JSON.stringify({ username: "a" }));
  expect(interceptors.request({ headers: {} }).headers).toEqual({});
});

test("response interceptor normalizes failures and passes successes through", async () => {
  loadApiClient();
  const response = { data: 1 };
  expect(interceptors.response.onOk(response)).toBe(response);
  await expect(
    interceptors.response.onErr({
      response: { status: 500, data: { message: "boom" } },
      message: "Request failed",
    }),
  ).rejects.toMatchObject({ message: "boom", status: 500 });
});
