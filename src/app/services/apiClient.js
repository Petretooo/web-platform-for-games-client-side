import axios from "axios";
import { STORAGE_KEYS } from "../constants/storageKeys";
import { getStoredJson } from "../utils/storage";
import { normalizeApiError } from "./apiError";

// The one axios instance for the whole app. Services import this instead
// of the global `axios` module, so the auth interceptor and error
// normalization live in exactly one place (previously BackendService
// mutated the global axios instance as an import side effect).
//
// URLs stay relative (no baseURL): the CRA dev proxy forwards /api/* to
// the gateway, and the production deployment serves the app and API from
// the same origin.
//
// Request interceptor: attach the stored user's Bearer token, if any.
// Response interceptor: every failure rejects with the normalized Error
// from apiError, so services no longer need per-call .catch handlers.
const apiClient = axios.create();

apiClient.interceptors.request.use((config) => {
  const user = getStoredJson(STORAGE_KEYS.USER);
  if (user && user.accessToken) {
    config.headers.Authorization = `Bearer ${user.accessToken}`;
  }
  return config;
});

apiClient.interceptors.response.use(
  (response) => response,
  (error) => Promise.reject(normalizeApiError(error)),
);

export default apiClient;
