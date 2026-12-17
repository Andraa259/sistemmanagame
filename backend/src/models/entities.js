const { EntitySchema } = require('typeorm');

// PostgreSQL memakai 'timestamp', driver sql.js (demo SQLite) memakai 'datetime'
const TIMESTAMP = (process.env.DB_TYPE || 'postgres') === 'sqlite' ? 'datetime' : 'timestamp';

/**
 * Model (entity) TypeORM untuk Sistem Manajemen Game PC/Mobile.
 * Tiga entitas utama sesuai Tugas 5: Game, Player, Purchase,
 * ditambah User untuk autentikasi/otorisasi.
 * Semua query TypeORM memakai parameter binding (prepared statement),
 * sehingga aman dari SQL Injection.
 */

const User = new EntitySchema({
  name: 'User',
  tableName: 'users',
  columns: {
    id: { type: Number, primary: true, generated: true },
    name: { type: String, length: 100 },
    email: { type: String, length: 150, unique: true },
    password: { type: String, length: 255 }, // hash bcryptjs, bukan plain text
    role: { type: String, length: 20, default: 'user' }, // 'admin' | 'user'
    createdAt: { type: TIMESTAMP, createDate: true },
  },
});

const Game = new EntitySchema({
  name: 'Game',
  tableName: 'games',
  columns: {
    id: { type: Number, primary: true, generated: true },
    title: { type: String, length: 200 },
    genre: { type: String, length: 60 },
    platform: { type: String, length: 30 }, // 'PC' | 'Mobile' | 'PC & Mobile'
    developer: { type: String, length: 120 },
    publisher: { type: String, length: 120 },
    releaseYear: { type: 'int' },
    price: { type: 'int' }, // harga lisensi dalam Rupiah
    rating: { type: 'float', default: 0 }, // 0 - 5
    sizeGB: { type: 'float', default: 0 }, // ukuran unduhan (GB)
    stock: { type: 'int', default: 0 }, // stok lisensi yang tersedia
    description: { type: 'text', nullable: true },
    createdAt: { type: TIMESTAMP, createDate: true },
  },
  relations: {
    purchases: { type: 'one-to-many', target: 'Purchase', inverseSide: 'game' },
  },
});

const Player = new EntitySchema({
  name: 'Player',
  tableName: 'players',
  columns: {
    id: { type: Number, primary: true, generated: true },
    name: { type: String, length: 100 },
    username: { type: String, length: 50, unique: true },
    email: { type: String, length: 150, unique: true },
    platformPreference: { type: String, length: 30, default: 'PC' }, // 'PC' | 'Mobile' | 'PC & Mobile'
    level: { type: 'int', default: 1 },
    country: { type: String, length: 80, nullable: true }, // negara/kota pemain
    phone: { type: String, length: 30, nullable: true },
    createdAt: { type: TIMESTAMP, createDate: true },
  },
  relations: {
    purchases: { type: 'one-to-many', target: 'Purchase', inverseSide: 'player' },
  },
});

const Purchase = new EntitySchema({
  name: 'Purchase',
  tableName: 'purchases',
  columns: {
    id: { type: Number, primary: true, generated: true },
    purchaseDate: { type: String, length: 10 }, // format YYYY-MM-DD
    pricePaid: { type: 'int' }, // total yang dibayar (Rupiah)
    paymentMethod: { type: String, length: 40, default: 'Transfer Bank' },
    status: { type: String, length: 20, default: 'completed' }, // 'pending' | 'completed' | 'refunded'
    quantity: { type: 'int', default: 1 }, // jumlah lisensi
    createdAt: { type: TIMESTAMP, createDate: true },
  },
  relations: {
    player: { type: 'many-to-one', target: 'Player', joinColumn: true, onDelete: 'CASCADE' },
    game: { type: 'many-to-one', target: 'Game', joinColumn: true, onDelete: 'CASCADE' },
  },
});

module.exports = { User, Game, Player, Purchase };
