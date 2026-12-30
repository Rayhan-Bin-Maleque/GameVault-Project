import axios from "axios";
import { getToken, loginLink, removeToken } from "@/lib/session";

// Every request goes through this, so the token is added in one place.
export const api = axios.create({ baseURL: "/api" });

api.interceptors.request.use((config) => {
  const token = getToken();
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// 401 means there is no login, or it has expired. A wrong password is also 401,
// but the login page shows that error itself.
api.interceptors.response.use(undefined, (error) => {
  if (error.response?.status === 401 && error.config.url !== "/auth/login") {
    goToLogin();
  }
  return Promise.reject(error);
});

export function signOut() {
  removeToken();
  // A full reload also clears the old user from every page
  // eslint-disable-next-line @next/next/no-location-assign-relative-destination
  window.location.href = "/login";
}

// Like signOut, but the user comes back to this page after the login.
export function goToLogin() {
  removeToken();
  window.location.href = loginLink(
    window.location.pathname + window.location.search,
  );
}

// The backend sends "message" as one text or as a list of texts.
export function getErrorMessage(error: unknown): string {
  const message = axios.isAxiosError(error)
    ? error.response?.data?.message
    : undefined;

  return message
    ? [message].flat().join(". ")
    : "Could not reach the server. Is the backend running?";
}
