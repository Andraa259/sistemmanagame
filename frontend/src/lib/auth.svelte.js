// State autentikasi global memakai rune $state (Svelte 5).
// Token JWT disimpan di localStorage agar sesi bertahan setelah refresh.
export const auth = $state({
  user: null,
  token: null,
  ready: false,
});

export function loadAuth() {
  auth.token = localStorage.getItem('token');
  const raw = localStorage.getItem('user');
  auth.user = raw ? JSON.parse(raw) : null;
  auth.ready = true;
}

export function saveAuth(token, user) {
  localStorage.setItem('token', token);
  localStorage.setItem('user', JSON.stringify(user));
  auth.token = token;
  auth.user = user;
  auth.ready = true;
}

export function logout() {
  localStorage.removeItem('token');
  localStorage.removeItem('user');
  auth.token = null;
  auth.user = null;
}
