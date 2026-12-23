import axios from "axios";
import { STORAGE_KEYS } from "../constants/storageKeys";
import { getStoredJson } from "../utils/storage";
import { normalizeApiError } from "./apiError";

// The one axios instance for the whole app. Services import this instead
// of the global `axios` module, so the auth interceptor and error
// normalization live in exactly one place (previously BackendService
// mutated the global axios instance as an import side effect).
//
// baseURL defaults to "" (relative URLs): the Vite dev proxy forwards
// /api/* to the gateway, and the production deployment serves the app
// and API from the same origin. Set VITE_API_BASE_URL to point at a
// different API origin.
//
// Stateless authentication (SEC-08): the Bearer token in localStorage is
// the only credential. No cookies are sent or expected - withCredentials
// stays unset and the backend never creates a server-side session, so
// sign-out is simply clearing the stored user.
//
// Request interceptor: attach the stored user's Bearer token, if any.
// Response interceptor: every failure rejects with the normalized Error
// from apiError, so services no longer need per-call .catch handlers.
const apiClient = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL || "",
});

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
