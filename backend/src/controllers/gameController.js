const { AppDataSource } = require('../config/data-source');
const { asyncHandler, ApiError } = require('../utils/helpers');

const repo = () => AppDataSource.getRepository('Game');

// GET /api/games?search=&genre=&platform=
// Query memakai parameter binding TypeORM (anti SQL Injection).
const getAll = asyncHandler(async (req, res) => {
  const { search = '', genre = '', platform = '' } = req.query;
  const qb = repo().createQueryBuilder('game').orderBy('game.id', 'ASC');
  if (search) {
    qb.andWhere('(LOWER(game.title) LIKE LOWER(:s) OR LOWER(game.developer) LIKE LOWER(:s) OR LOWER(game.publisher) LIKE LOWER(:s))', { s: `%${search}%` });
  }
  if (genre) qb.andWhere('game.genre = :genre', { genre });
  if (platform) qb.andWhere('game.platform = :platform', { platform });
  const data = await qb.getMany();
  res.json({ success: true, count: data.length, data });
});

// GET /api/games/:id
const getById = asyncHandler(async (req, res) => {
  const game = await repo().findOneBy({ id: Number(req.params.id) });
  if (!game) throw new ApiError(404, 'Game tidak ditemukan');
  res.json({ success: true, data: game });
});

// POST /api/games (admin)
const create = asyncHandler(async (req, res) => {
  const game = await repo().save(req.body);
  res.status(201).json({ success: true, message: 'Game berhasil ditambahkan', data: game });
});

// PUT /api/games/:id (admin)
const update = asyncHandler(async (req, res) => {
  const game = await repo().findOneBy({ id: Number(req.params.id) });
  if (!game) throw new ApiError(404, 'Game tidak ditemukan');
  Object.assign(game, req.body);
  await repo().save(game);
  res.json({ success: true, message: 'Game berhasil diperbarui', data: game });
});

// DELETE /api/games/:id (admin) — pembelian terkait ikut terhapus (CASCADE)
const remove = asyncHandler(async (req, res) => {
  const game = await repo().findOneBy({ id: Number(req.params.id) });
  if (!game) throw new ApiError(404, 'Game tidak ditemukan');
  await repo().remove(game);
  res.json({ success: true, message: 'Game berhasil dihapus' });
});

module.exports = { getAll, getById, create, update, remove };
