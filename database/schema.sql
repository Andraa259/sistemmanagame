-- ============================================================
-- Skema Database PostgreSQL — Sistem Manajemen Game PC/Mobile
-- Database: game_management
-- Catatan: backend TypeORM juga dapat membuat tabel ini otomatis
-- (synchronize). File ini adalah dokumentasi/bukti struktur tabel
-- dan dapat dijalankan manual: psql -d game_management -f schema.sql
-- ============================================================

CREATE TABLE IF NOT EXISTS users (
    id          SERIAL PRIMARY KEY,
    name        VARCHAR(100) NOT NULL,
    email       VARCHAR(150) NOT NULL UNIQUE,
    password    VARCHAR(255) NOT NULL,          -- hash bcryptjs
    role        VARCHAR(20)  NOT NULL DEFAULT 'user',  -- 'admin' | 'user'
    "createdAt" TIMESTAMP    NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS games (
    id            SERIAL PRIMARY KEY,
    title         VARCHAR(200) NOT NULL,
    genre         VARCHAR(60)  NOT NULL,
    platform      VARCHAR(30)  NOT NULL,        -- 'PC' | 'Mobile' | 'PC & Mobile'
    developer     VARCHAR(120) NOT NULL,
    publisher     VARCHAR(120) NOT NULL,
    "releaseYear" INT          NOT NULL,
    price         INT          NOT NULL DEFAULT 0,  -- Rupiah, 0 = gratis
    rating        DOUBLE PRECISION NOT NULL DEFAULT 0,  -- 0 - 5
    "sizeGB"      DOUBLE PRECISION NOT NULL DEFAULT 0,
    stock         INT          NOT NULL DEFAULT 0,  -- stok lisensi
    description   TEXT,
    "createdAt"   TIMESTAMP    NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS players (
    id                   SERIAL PRIMARY KEY,
    name                 VARCHAR(100) NOT NULL,
    username             VARCHAR(50)  NOT NULL UNIQUE,
    email                VARCHAR(150) NOT NULL UNIQUE,
    "platformPreference" VARCHAR(30)  NOT NULL DEFAULT 'PC',
    level                INT          NOT NULL DEFAULT 1,
    country              VARCHAR(80),
    phone                VARCHAR(30),
    "createdAt"          TIMESTAMP    NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS purchases (
    id              SERIAL PRIMARY KEY,
    "purchaseDate"  VARCHAR(10) NOT NULL,       -- YYYY-MM-DD
    "pricePaid"     INT         NOT NULL,       -- total bayar (Rupiah)
    "paymentMethod" VARCHAR(40) NOT NULL DEFAULT 'Transfer Bank',
    status          VARCHAR(20) NOT NULL DEFAULT 'completed',  -- pending|completed|refunded
    quantity        INT         NOT NULL DEFAULT 1,
    "createdAt"     TIMESTAMP   NOT NULL DEFAULT NOW(),
    "playerId"      INT         NOT NULL REFERENCES players(id) ON DELETE CASCADE,
    "gameId"        INT         NOT NULL REFERENCES games(id)   ON DELETE CASCADE
);
