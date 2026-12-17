// Klien API: semua komunikasi frontend <-> backend memakai Fetch + async/await.
const BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';

export function getToken() {
  return typeof localStorage !== 'undefined' ? localStorage.getItem('token') : null;
}

async function request(path, options = {}) {
  const token = getToken();
  let response;
  try {
    response = await fetch(`${BASE_URL}${path}`, {
      ...options,
      headers: {
        'Content-Type': 'application/json',
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
        ...options.headers,
      },
    });
  } catch {
    throw new Error('Tidak dapat terhubung ke backend. Pastikan backend berjalan di port 5000.');
  }
  const data = await response.json().catch(() => ({}));
  if (!response.ok) {
    if (response.status === 401 && !path.startsWith('/auth/')) {
      localStorage.removeItem('token');
      localStorage.removeItem('user');
      window.location.href = '/login';
    }
    const detail = data.errors ? data.errors.map((e) => e.message).join(', ') : '';
    throw new Error(detail || data.message || `Request gagal (${response.status})`);
  }
  return data;
}

const qs = (params) => {
  const p = new URLSearchParams(Object.entries(params).filter(([, v]) => v));
  const s = p.toString();
  return s ? `?${s}` : '';
};

export const api = {
  login: (email, password) => request('/auth/login', { method: 'POST', body: JSON.stringify({ email, password }) }),
  register: (name, email, password) =>
    request('/auth/register', { method: 'POST', body: JSON.stringify({ name, email, password }) }),
  me: () => request('/auth/me'),
  stats: () => request('/stats'),
  getGames: (search = '', platform = '') => request(`/games${qs({ search, platform })}`),
  createGame: (game) => request('/games', { method: 'POST', body: JSON.stringify(game) }),
  updateGame: (id, game) => request(`/games/${id}`, { method: 'PUT', body: JSON.stringify(game) }),
  deleteGame: (id) => request(`/games/${id}`, { method: 'DELETE' }),
  getPlayers: (search = '') => request(`/players${qs({ search })}`),
  createPlayer: (player) => request('/players', { method: 'POST', body: JSON.stringify(player) }),
  updatePlayer: (id, player) => request(`/players/${id}`, { method: 'PUT', body: JSON.stringify(player) }),
  deletePlayer: (id) => request(`/players/${id}`, { method: 'DELETE' }),
  getPurchases: (status = '') => request(`/purchases${qs({ status })}`),
  createPurchase: (purchase) => request('/purchases', { method: 'POST', body: JSON.stringify(purchase) }),
  updatePurchase: (id, purchase) => request(`/purchases/${id}`, { method: 'PUT', body: JSON.stringify(purchase) }),
  refundPurchase: (id) => request(`/purchases/${id}/refund`, { method: 'POST' }),
  deletePurchase: (id) => request(`/purchases/${id}`, { method: 'DELETE' }),
};

export const formatRupiah = (n) =>
  Number(n) === 0 ? 'Gratis' : 'Rp' + Number(n || 0).toLocaleString('id-ID');
