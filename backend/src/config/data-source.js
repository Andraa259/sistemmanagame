require('reflect-metadata');
const { DataSource } = require('typeorm');
const { User, Game, Player, Purchase } = require('../models/entities');

/**
 * Konfigurasi database.
 * - Default (sesuai tugas): PostgreSQL melalui variabel DB_* di file .env
 * - Demo/pengujian tanpa server PostgreSQL: DB_TYPE=sqlite
 *   (skema entity yang sama persis, hanya driver-nya yang berbeda)
 */
function buildDataSource() {
  const entities = [User, Game, Player, Purchase];
  const synchronize = process.env.DB_SYNCHRONIZE !== 'false';

  if ((process.env.DB_TYPE || 'postgres') === 'sqlite') {
    // Driver sql.js (SQLite murni JavaScript/WASM) agar demo berjalan
    // di semua sistem operasi tanpa kompilasi native.
    const file = process.env.DB_DATABASE || 'game.sqlite';
    return new DataSource({
      type: 'sqljs',
      ...(file === ':memory:' ? {} : { location: file, autoSave: true }),
      synchronize,
      logging: false,
      entities,
    });
  }

  return new DataSource({
    type: 'postgres',
    host: process.env.DB_HOST || 'localhost',
    port: Number(process.env.DB_PORT || 5432),
    username: process.env.DB_USERNAME || 'postgres',
    password: process.env.DB_PASSWORD || 'postgres',
    database: process.env.DB_NAME || 'game_management',
    synchronize,
    logging: false,
    entities,
  });
}

const AppDataSource = buildDataSource();
module.exports = { AppDataSource };
