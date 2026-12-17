const bcrypt = require('bcryptjs');
const { AppDataSource } = require('./data-source');

/**
 * Data awal (seed): akun admin, katalog game PC & Mobile,
 * pemain contoh, dan pembelian contoh.
 * Seed hanya dijalankan bila tabel users masih kosong,
 * sehingga aman dijalankan berulang kali.
 */
async function seed() {
  const userRepo = AppDataSource.getRepository('User');
  if ((await userRepo.count()) > 0) {
    return;
  }

  await userRepo.save({
    name: 'Admin Game',
    email: 'admin@game.id',
    password: await bcrypt.hash('admin123', 10),
    role: 'admin',
  });

  const gameRepo = AppDataSource.getRepository('Game');
  const games = await gameRepo.save([
    { title: 'Elden Ring', genre: 'Action RPG', platform: 'PC', developer: 'FromSoftware', publisher: 'Bandai Namco', releaseYear: 2022, price: 599000, rating: 4.8, sizeGB: 60, stock: 25, description: 'Action RPG dunia terbuka yang menantang di Lands Between.' },
    { title: 'Cyberpunk 2077', genre: 'Action RPG', platform: 'PC', developer: 'CD Projekt Red', publisher: 'CD Projekt', releaseYear: 2020, price: 699000, rating: 4.5, sizeGB: 70, stock: 18, description: 'RPG futuristik di Night City dengan grafis memukau.' },
    { title: 'Valorant', genre: 'FPS', platform: 'PC', developer: 'Riot Games', publisher: 'Riot Games', releaseYear: 2020, price: 0, rating: 4.4, sizeGB: 28, stock: 999, description: 'FPS taktis 5v5 berbasis agent, gratis dimainkan.' },
    { title: 'Minecraft', genre: 'Sandbox', platform: 'PC & Mobile', developer: 'Mojang Studios', publisher: 'Xbox Game Studios', releaseYear: 2011, price: 379000, rating: 4.9, sizeGB: 2, stock: 50, description: 'Game sandbox membangun dunia dari blok, lintas platform.' },
    { title: 'Genshin Impact', genre: 'Action RPG', platform: 'PC & Mobile', developer: 'HoYoverse', publisher: 'HoYoverse', releaseYear: 2020, price: 0, rating: 4.6, sizeGB: 85, stock: 999, description: 'RPG dunia terbuka bergaya anime dengan sistem gacha.' },
    { title: 'Mobile Legends: Bang Bang', genre: 'MOBA', platform: 'Mobile', developer: 'Moonton', publisher: 'Moonton', releaseYear: 2016, price: 0, rating: 4.3, sizeGB: 6, stock: 999, description: 'MOBA mobile 5v5 paling populer di Indonesia.' },
    { title: 'PUBG Mobile', genre: 'Battle Royale', platform: 'Mobile', developer: 'Tencent Games', publisher: 'Level Infinite', releaseYear: 2018, price: 0, rating: 4.2, sizeGB: 12, stock: 999, description: 'Battle royale 100 pemain di peta besar.' },
    { title: 'Honkai: Star Rail', genre: 'Turn-Based RPG', platform: 'PC & Mobile', developer: 'HoYoverse', publisher: 'HoYoverse', releaseYear: 2023, price: 0, rating: 4.7, sizeGB: 20, stock: 999, description: 'RPG turn-based petualangan antariksa.' },
    { title: 'Baldur\'s Gate 3', genre: 'CRPG', platform: 'PC', developer: 'Larian Studios', publisher: 'Larian Studios', releaseYear: 2023, price: 649000, rating: 4.9, sizeGB: 150, stock: 12, description: 'CRPG berbasis Dungeons & Dragons dengan cerita bercabang.' },
    { title: 'Free Fire', genre: 'Battle Royale', platform: 'Mobile', developer: '111dots Studio', publisher: 'Garena', releaseYear: 2017, price: 0, rating: 4.1, sizeGB: 3, stock: 999, description: 'Battle royale mobile ringan, 50 pemain per match.' },
  ]);

  const playerRepo = AppDataSource.getRepository('Player');
  const players = await playerRepo.save([
    { name: 'Budi Santoso', username: 'budi_pro', email: 'budi@mail.id', platformPreference: 'PC', level: 42, country: 'Indonesia (Jakarta)', phone: '081234567890' },
    { name: 'Sari Dewi', username: 'sari_gg', email: 'sari@mail.id', platformPreference: 'Mobile', level: 35, country: 'Indonesia (Bandung)', phone: '082198765432' },
    { name: 'Andi Wijaya', username: 'andi_legend', email: 'andi@mail.id', platformPreference: 'PC & Mobile', level: 58, country: 'Indonesia (Surabaya)', phone: null },
    { name: 'Rina Putri', username: 'rina_chan', email: 'rina@mail.id', platformPreference: 'Mobile', level: 27, country: 'Indonesia (Yogyakarta)', phone: '085612345678' },
    { name: 'Dimas Prasetyo', username: 'dimasfps', email: 'dimas@mail.id', platformPreference: 'PC', level: 49, country: 'Indonesia (Medan)', phone: null },
  ]);

  const purchaseRepo = AppDataSource.getRepository('Purchase');
  // Pembelian contoh. Nilai stok pada data game di atas adalah stok akhir
  // setelah pembelian contoh ini (agar konsisten dengan aturan stok).
  const seedPurchases = [
    { player: players[0], game: games[0], purchaseDate: '2026-12-01', paymentMethod: 'QRIS', status: 'completed', quantity: 1 },
    { player: players[1], game: games[5], purchaseDate: '2026-12-03', paymentMethod: 'E-Wallet', status: 'completed', quantity: 1 },
    { player: players[2], game: games[3], purchaseDate: '2026-12-05', paymentMethod: 'Transfer Bank', status: 'completed', quantity: 2 },
    { player: players[3], game: games[4], purchaseDate: '2026-12-08', paymentMethod: 'E-Wallet', status: 'pending', quantity: 1 },
    { player: players[4], game: games[8], purchaseDate: '2026-12-10', paymentMethod: 'Kartu Kredit', status: 'completed', quantity: 1 },
  ];
  for (const p of seedPurchases) {
    await purchaseRepo.save({ ...p, pricePaid: p.game.price * p.quantity });
  }
}

module.exports = { seed };
