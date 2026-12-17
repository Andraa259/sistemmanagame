/**
 * Pengujian fungsional API Sistem Manajemen Game PC/Mobile.
 * Menjalankan server sungguhan (SQLite in-memory) lalu menguji lewat HTTP.
 * Jalankan: npm test
 */
const { spawn } = require('child_process');
const path = require('path');

const PORT = 5057;
const BASE = `http://localhost:${PORT}`;
let passed = 0;
let failed = 0;

function check(name, condition, extra = '') {
  if (condition) {
    passed++;
    console.log(`  PASS  ${name}`);
  } else {
    failed++;
    console.log(`  FAIL  ${name} ${extra}`);
  }
}

async function req(method, url, { token, body } = {}) {
  const res = await fetch(`${BASE}${url}`, {
    method,
    headers: {
      'Content-Type': 'application/json',
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
    },
    ...(body ? { body: JSON.stringify(body) } : {}),
  });
  const data = await res.json().catch(() => ({}));
  return { status: res.status, data };
}

async function main() {
  const server = spawn('node', ['src/server.js'], {
    cwd: path.join(__dirname, '..'),
    env: {
      ...process.env,
      PORT: String(PORT),
      DB_TYPE: 'sqlite',
      DB_DATABASE: ':memory:',
      JWT_SECRET: 'secret-uji',
      SEED_DATA: 'true',
    },
    stdio: ['ignore', 'pipe', 'pipe'],
  });
  let serverLog = '';
  server.stdout.on('data', (d) => { serverLog += d; });
  server.stderr.on('data', (d) => { serverLog += d; });

  try {
    // Tunggu server siap
    let ready = false;
    for (let i = 0; i < 60; i++) {
      try {
        const r = await fetch(`${BASE}/health`);
        if (r.ok) { ready = true; break; }
      } catch { /* belum siap */ }
      await new Promise((r) => setTimeout(r, 500));
    }
    if (!ready) throw new Error('Server tidak siap. Log:\n' + serverLog);

    console.log('=== PENGUJIAN API SISTEM MANAJEMEN GAME PC/MOBILE ===');

    // 1. Health check
    let r = await req('GET', '/health');
    check('GET /health -> 200 ok', r.status === 200 && r.data.status === 'ok');

    // 2. Akses tanpa token ditolak
    r = await req('GET', '/api/games');
    check('GET /api/games tanpa token -> 401', r.status === 401);

    // 3. Login admin (seed)
    r = await req('POST', '/api/auth/login', { body: { email: 'admin@game.id', password: 'admin123' } });
    check('POST /api/auth/login admin -> 200 + token', r.status === 200 && !!r.data.token);
    const admin = r.data.token;

    // 4. Login password salah
    r = await req('POST', '/api/auth/login', { body: { email: 'admin@game.id', password: 'salah' } });
    check('Login password salah -> 401', r.status === 401);

    // 5. Login validasi Zod (email tidak valid)
    r = await req('POST', '/api/auth/login', { body: { email: 'bukan-email', password: 'x' } });
    check('Login email tidak valid -> 400 (Zod)', r.status === 400 && Array.isArray(r.data.errors));

    // 6. Profil saya
    r = await req('GET', '/api/auth/me', { token: admin });
    check('GET /api/auth/me -> admin@game.id role admin', r.status === 200 && r.data.data.email === 'admin@game.id' && r.data.data.role === 'admin');

    // 7. Register pengguna baru
    r = await req('POST', '/api/auth/register', { body: { name: 'Pengguna Uji', email: 'uji@mail.id', password: 'rahasia1' } });
    check('POST /api/auth/register -> 201 role user', r.status === 201 && r.data.data.role === 'user');
    const userToken = r.data.token;

    // 8. Register email duplikat
    r = await req('POST', '/api/auth/register', { body: { name: 'Lain', email: 'uji@mail.id', password: 'rahasia1' } });
    check('Register email duplikat -> 409', r.status === 409);

    // 9. Otorisasi: user biasa tidak boleh menambah game
    const gameBaru = {
      title: 'Hades II', genre: 'Roguelike', platform: 'PC', developer: 'Supergiant Games',
      publisher: 'Supergiant Games', releaseYear: 2025, price: 249000, rating: 4.8, sizeGB: 10,
      stock: 5, description: 'Roguelike mitologi Yunani.',
    };
    r = await req('POST', '/api/games', { token: userToken, body: gameBaru });
    check('POST /api/games sebagai user -> 403 (otorisasi)', r.status === 403);

    // 10. Daftar game seed
    r = await req('GET', '/api/games', { token: admin });
    check('GET /api/games -> 10 game seed', r.status === 200 && r.data.count === 10, `count=${r.data.count}`);

    // 11. Search game
    r = await req('GET', '/api/games?search=elden', { token: admin });
    check('GET /api/games?search=elden -> 1 hasil', r.status === 200 && r.data.count === 1 && r.data.data[0].title === 'Elden Ring');

    // 12. Filter platform Mobile
    r = await req('GET', '/api/games?platform=Mobile', { token: admin });
    check('GET /api/games?platform=Mobile -> semua Mobile', r.status === 200 && r.data.count >= 3 && r.data.data.every((g) => g.platform === 'Mobile'));

    // 13. Tambah game (admin)
    r = await req('POST', '/api/games', { token: admin, body: gameBaru });
    check('POST /api/games (admin) -> 201', r.status === 201 && r.data.data.title === 'Hades II');
    const gameId = r.data.data.id;

    // 14. Validasi Zod game (platform tidak dikenal + rating > 5)
    r = await req('POST', '/api/games', { token: admin, body: { ...gameBaru, platform: 'Konsol', rating: 9 } });
    check('POST /api/games data tidak valid -> 400 (Zod)', r.status === 400 && r.data.errors.length >= 2);

    // 15. Detail game
    r = await req('GET', `/api/games/${gameId}`, { token: admin });
    check('GET /api/games/:id -> Hades II stok 5', r.status === 200 && r.data.data.stock === 5);

    // 16. Game tidak ditemukan
    r = await req('GET', '/api/games/99999', { token: admin });
    check('GET /api/games/99999 -> 404', r.status === 404);

    // 17. Update game
    r = await req('PUT', `/api/games/${gameId}`, { token: admin, body: { ...gameBaru, price: 199000 } });
    check('PUT /api/games/:id -> harga berubah', r.status === 200 && r.data.data.price === 199000);

    // 18. Daftar pemain seed + search
    r = await req('GET', '/api/players?search=budi', { token: admin });
    check('GET /api/players?search=budi -> 1 hasil', r.status === 200 && r.data.count === 1);
    const budiId = r.data.data[0].id;

    // 19. Tambah pemain
    r = await req('POST', '/api/players', {
      token: admin,
      body: { name: 'Tania Lestari', username: 'tania_plays', email: 'tania@mail.id', platformPreference: 'Mobile', level: 12, country: 'Indonesia (Depok)', phone: '081300011122' },
    });
    check('POST /api/players -> 201', r.status === 201 && r.data.data.username === 'tania_plays');
    const taniaId = r.data.data.id;

    // 20. Username duplikat
    r = await req('POST', '/api/players', {
      token: admin,
      body: { name: 'Tania Lain', username: 'tania_plays', email: 'lain@mail.id', platformPreference: 'PC', level: 1 },
    });
    check('POST /api/players username duplikat -> 409', r.status === 409);

    // 21. Update pemain
    r = await req('PUT', `/api/players/${taniaId}`, {
      token: admin,
      body: { name: 'Tania Lestari', username: 'tania_plays', email: 'tania@mail.id', platformPreference: 'PC & Mobile', level: 15, country: 'Indonesia (Depok)', phone: '081300011122' },
    });
    check('PUT /api/players/:id -> level 15', r.status === 200 && r.data.data.level === 15);

    // 22. Pembelian baru: stok berkurang, pricePaid otomatis
    r = await req('POST', '/api/purchases', {
      token: admin,
      body: { playerId: budiId, gameId, purchaseDate: '2026-12-16', paymentMethod: 'QRIS', status: 'completed', quantity: 2 },
    });
    check('POST /api/purchases -> 201 pricePaid=398000', r.status === 201 && r.data.data.pricePaid === 398000, JSON.stringify(r.data));
    const purchaseId = r.data.data.id;
    r = await req('GET', `/api/games/${gameId}`, { token: admin });
    check('Stok game berkurang 5 -> 3 setelah pembelian', r.data.data.stock === 3, `stock=${r.data.data.stock}`);

    // 23. Pembelian melebihi stok ditolak
    r = await req('POST', '/api/purchases', {
      token: admin,
      body: { playerId: budiId, gameId, purchaseDate: '2026-12-16', paymentMethod: 'QRIS', status: 'completed', quantity: 99 },
    });
    check('POST /api/purchases quantity > stok -> 400', r.status === 400);

    // 24. Pembelian pemain tidak ada
    r = await req('POST', '/api/purchases', {
      token: admin,
      body: { playerId: 99999, gameId, purchaseDate: '2026-12-16', paymentMethod: 'QRIS', status: 'completed', quantity: 1 },
    });
    check('POST /api/purchases playerId tidak ada -> 404', r.status === 404);

    // 25. Filter pembelian per status
    r = await req('GET', '/api/purchases?status=pending', { token: admin });
    check('GET /api/purchases?status=pending -> semua pending', r.status === 200 && r.data.data.every((p) => p.status === 'pending'));

    // 26. Update pembelian quantity 2 -> 1: stok kembali 1
    r = await req('PUT', `/api/purchases/${purchaseId}`, {
      token: admin,
      body: { playerId: budiId, gameId, purchaseDate: '2026-12-16', paymentMethod: 'E-Wallet', status: 'completed', quantity: 1 },
    });
    check('PUT /api/purchases/:id -> quantity 1', r.status === 200 && r.data.data.quantity === 1);
    r = await req('GET', `/api/games/${gameId}`, { token: admin });
    check('Stok kembali 3 -> 4 setelah quantity dikurangi', r.data.data.stock === 4, `stock=${r.data.data.stock}`);

    // 27. Refund: stok kembali penuh
    r = await req('POST', `/api/purchases/${purchaseId}/refund`, { token: admin });
    check('POST /api/purchases/:id/refund -> status refunded', r.status === 200 && r.data.data.status === 'refunded');
    r = await req('GET', `/api/games/${gameId}`, { token: admin });
    check('Stok kembali 4 -> 5 setelah refund', r.data.data.stock === 5, `stock=${r.data.data.stock}`);

    // 28. Refund dua kali ditolak
    r = await req('POST', `/api/purchases/${purchaseId}/refund`, { token: admin });
    check('Refund pembelian yang sudah refunded -> 400', r.status === 400);

    // 29. Statistik dashboard
    r = await req('GET', '/api/stats', { token: admin });
    check('GET /api/stats -> totalGames 11, totalPlayers 6', r.status === 200 && r.data.data.totalGames === 11 && r.data.data.totalPlayers === 6, JSON.stringify(r.data.data));

    // 30. Hapus pembelian, pemain, game
    r = await req('DELETE', `/api/purchases/${purchaseId}`, { token: admin });
    check('DELETE /api/purchases/:id -> 200', r.status === 200);
    r = await req('DELETE', `/api/players/${taniaId}`, { token: admin });
    check('DELETE /api/players/:id -> 200', r.status === 200);
    r = await req('DELETE', `/api/games/${gameId}`, { token: admin });
    check('DELETE /api/games/:id -> 200', r.status === 200);
    r = await req('GET', `/api/games/${gameId}`, { token: admin });
    check('Game yang dihapus -> 404', r.status === 404);

    // 31. Endpoint tidak dikenal
    r = await req('GET', '/api/tidak-ada', { token: admin });
    check('GET endpoint tidak dikenal -> 404', r.status === 404);

    // 32. Token rusak
    r = await req('GET', '/api/games', { token: 'token.palsu.xxx' });
    check('Token JWT tidak valid -> 401', r.status === 401);
  } finally {
    server.kill();
  }

  console.log(`\n=== HASIL: ${passed} PASS, ${failed} FAIL dari ${passed + failed} pengujian ===`);
  process.exit(failed === 0 ? 0 : 1);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
