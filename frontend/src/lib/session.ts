// The login token. With "Remember me" it is in localStorage, which stays after the browser
// is closed. Without it, it is in sessionStorage, which is only for this tab.

export function getToken() {
  return (
    localStorage.getItem("access_token") ??
    sessionStorage.getItem("access_token")
  );
}

export function saveToken(token: string, rememberMe: boolean) {
  removeToken();
  const storage = rememberMe ? localStorage : sessionStorage;
  storage.setItem("access_token", token);
}

export function removeToken() {
  localStorage.removeItem("access_token");
  sessionStorage.removeItem("access_token");
}

// The login link remembers the page: /login?next=/games/123
export function loginLink(page: string) {
  return `/login?next=${encodeURIComponent(page)}`;
}

// The page to open after login. Only normal pages of this site are allowed, so a bad link
// cannot send the user to another website.
export function getNextPage(search: string): string | undefined {
  const next = new URLSearchParams(search).get("next") ?? "";
  return /^(\/[\w-]+)+(\?[\w=&%+-]*)?$/.test(next) ? next : undefined;
}
