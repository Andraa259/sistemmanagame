const { AppDataSource } = require('../config/data-source');
const { asyncHandler, ApiError } = require('../utils/helpers');

const repo = () => AppDataSource.getRepository('Player');

// GET /api/players?search=&platformPreference=
const getAll = asyncHandler(async (req, res) => {
  const { search = '', platformPreference = '' } = req.query;
  const qb = repo().createQueryBuilder('player').orderBy('player.id', 'ASC');
  if (search) {
    qb.andWhere('(LOWER(player.name) LIKE LOWER(:s) OR LOWER(player.username) LIKE LOWER(:s) OR LOWER(player.email) LIKE LOWER(:s))', { s: `%${search}%` });
  }
  if (platformPreference) qb.andWhere('player.platformPreference = :p', { p: platformPreference });
  const data = await qb.getMany();
  res.json({ success: true, count: data.length, data });
});

// GET /api/players/:id
const getById = asyncHandler(async (req, res) => {
  const player = await repo().findOneBy({ id: Number(req.params.id) });
  if (!player) throw new ApiError(404, 'Pemain tidak ditemukan');
  res.json({ success: true, data: player });
});

// POST /api/players (admin)
const create = asyncHandler(async (req, res) => {
  if (await repo().findOneBy({ username: req.body.username })) throw new ApiError(409, 'Username sudah dipakai');
  if (await repo().findOneBy({ email: req.body.email })) throw new ApiError(409, 'Email sudah dipakai');
  const player = await repo().save(req.body);
  res.status(201).json({ success: true, message: 'Pemain berhasil ditambahkan', data: player });
});

// PUT /api/players/:id (admin)
const update = asyncHandler(async (req, res) => {
  const player = await repo().findOneBy({ id: Number(req.params.id) });
  if (!player) throw new ApiError(404, 'Pemain tidak ditemukan');
  const dupUser = await repo().findOneBy({ username: req.body.username });
  if (dupUser && dupUser.id !== player.id) throw new ApiError(409, 'Username sudah dipakai');
  const dupEmail = await repo().findOneBy({ email: req.body.email });
  if (dupEmail && dupEmail.id !== player.id) throw new ApiError(409, 'Email sudah dipakai');
  Object.assign(player, req.body);
  await repo().save(player);
  res.json({ success: true, message: 'Pemain berhasil diperbarui', data: player });
});

// DELETE /api/players/:id (admin) — pembelian terkait ikut terhapus (CASCADE)
const remove = asyncHandler(async (req, res) => {
  const player = await repo().findOneBy({ id: Number(req.params.id) });
  if (!player) throw new ApiError(404, 'Pemain tidak ditemukan');
  await repo().remove(player);
  res.json({ success: true, message: 'Pemain berhasil dihapus' });
});

module.exports = { getAll, getById, create, update, remove };
