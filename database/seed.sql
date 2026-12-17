-- ============================================================
-- Data contoh (seed) — Sistem Manajemen Game PC/Mobile
-- Jalankan setelah schema.sql: psql -d game_management -f seed.sql
-- Catatan: backend juga mengisi data yang sama otomatis saat
-- pertama kali jalan (termasuk akun admin admin@game.id),
-- jadi file ini hanya perlu bila mengisi database secara manual.
-- Password admin TIDAK dimasukkan di sini karena harus berupa
-- hash bcryptjs; buat akun lewat endpoint POST /api/auth/register
-- atau biarkan seed otomatis backend yang membuatnya.
-- ============================================================

INSERT INTO games (title, genre, platform, developer, publisher, "releaseYear", price, rating, "sizeGB", stock, description) VALUES
('Elden Ring', 'Action RPG', 'PC', 'FromSoftware', 'Bandai Namco', 2022, 599000, 4.8, 60, 25, 'Action RPG dunia terbuka yang menantang di Lands Between.'),
('Cyberpunk 2077', 'Action RPG', 'PC', 'CD Projekt Red', 'CD Projekt', 2020, 699000, 4.5, 70, 18, 'RPG futuristik di Night City dengan grafis memukau.'),
('Valorant', 'FPS', 'PC', 'Riot Games', 'Riot Games', 2020, 0, 4.4, 28, 999, 'FPS taktis 5v5 berbasis agent, gratis dimainkan.'),
('Minecraft', 'Sandbox', 'PC & Mobile', 'Mojang Studios', 'Xbox Game Studios', 2011, 379000, 4.9, 2, 50, 'Game sandbox membangun dunia dari blok, lintas platform.'),
('Genshin Impact', 'Action RPG', 'PC & Mobile', 'HoYoverse', 'HoYoverse', 2020, 0, 4.6, 85, 999, 'RPG dunia terbuka bergaya anime dengan sistem gacha.'),
('Mobile Legends: Bang Bang', 'MOBA', 'Mobile', 'Moonton', 'Moonton', 2016, 0, 4.3, 6, 999, 'MOBA mobile 5v5 paling populer di Indonesia.'),
('PUBG Mobile', 'Battle Royale', 'Mobile', 'Tencent Games', 'Level Infinite', 2018, 0, 4.2, 12, 999, 'Battle royale 100 pemain di peta besar.'),
('Honkai: Star Rail', 'Turn-Based RPG', 'PC & Mobile', 'HoYoverse', 'HoYoverse', 2023, 0, 4.7, 20, 999, 'RPG turn-based petualangan antariksa.'),
('Baldur''s Gate 3', 'CRPG', 'PC', 'Larian Studios', 'Larian Studios', 2023, 649000, 4.9, 150, 12, 'CRPG berbasis Dungeons & Dragons dengan cerita bercabang.'),
('Free Fire', 'Battle Royale', 'Mobile', '111dots Studio', 'Garena', 2017, 0, 4.1, 3, 999, 'Battle royale mobile ringan, 50 pemain per match.');

INSERT INTO players (name, username, email, "platformPreference", level, country, phone) VALUES
('Budi Santoso', 'budi_pro', 'budi@mail.id', 'PC', 42, 'Indonesia (Jakarta)', '081234567890'),
('Sari Dewi', 'sari_gg', 'sari@mail.id', 'Mobile', 35, 'Indonesia (Bandung)', '082198765432'),
('Andi Wijaya', 'andi_legend', 'andi@mail.id', 'PC & Mobile', 58, 'Indonesia (Surabaya)', NULL),
('Rina Putri', 'rina_chan', 'rina@mail.id', 'Mobile', 27, 'Indonesia (Yogyakarta)', '085612345678'),
('Dimas Prasetyo', 'dimasfps', 'dimas@mail.id', 'PC', 49, 'Indonesia (Medan)', NULL);

-- Pembelian contoh (mengacu id game/pemain dari urutan insert di atas)
INSERT INTO purchases ("purchaseDate", "pricePaid", "paymentMethod", status, quantity, "playerId", "gameId") VALUES
('2026-12-01', 599000, 'QRIS', 'completed', 1, 1, 1),
('2026-12-03', 0, 'E-Wallet', 'completed', 1, 2, 6),
('2026-12-05', 758000, 'Transfer Bank', 'completed', 2, 3, 4),
('2026-12-08', 0, 'E-Wallet', 'pending', 1, 4, 5),
('2026-12-10', 649000, 'Kartu Kredit', 'completed', 1, 5, 9);
