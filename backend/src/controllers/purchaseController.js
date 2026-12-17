const { AppDataSource } = require('../config/data-source');
const { asyncHandler, ApiError } = require('../utils/helpers');

const purchaseRepo = () => AppDataSource.getRepository('Purchase');
const gameRepo = () => AppDataSource.getRepository('Game');
const playerRepo = () => AppDataSource.getRepository('Player');

/**
 * Aturan stok lisensi:
 * - Pembelian berstatus pending/completed mengurangi stok game.
 * - Pembelian refunded tidak mengurangi stok (stok dikembalikan).
 * - Mengubah pembelian menghitung ulang alokasi stok lama vs baru.
 * - Menghapus pembelian non-refunded mengembalikan stok.
 */

// GET /api/purchases?status=&playerId=&gameId=
const getAll = asyncHandler(async (req, res) => {
  const { status = '', playerId = '', gameId = '' } = req.query;
  const qb = purchaseRepo()
    .createQueryBuilder('purchase')
    .leftJoinAndSelect('purchase.player', 'player')
    .leftJoinAndSelect('purchase.game', 'game')
    .orderBy('purchase.id', 'DESC');
  if (status) qb.andWhere('purchase.status = :status', { status });
  if (playerId) qb.andWhere('player.id = :playerId', { playerId: Number(playerId) });
  if (gameId) qb.andWhere('game.id = :gameId', { gameId: Number(gameId) });
  const data = await qb.getMany();
  res.json({ success: true, count: data.length, data });
});

// GET /api/purchases/:id
const getById = asyncHandler(async (req, res) => {
  const purchase = await purchaseRepo().findOne({
    where: { id: Number(req.params.id) },
    relations: { player: true, game: true },
  });
  if (!purchase) throw new ApiError(404, 'Pembelian tidak ditemukan');
  res.json({ success: true, data: purchase });
});

// POST /api/purchases (admin)
const create = asyncHandler(async (req, res) => {
  const { playerId, gameId, purchaseDate, paymentMethod, status, quantity } = req.body;
  const player = await playerRepo().findOneBy({ id: playerId });
  if (!player) throw new ApiError(404, 'Pemain tidak ditemukan');
  const game = await gameRepo().findOneBy({ id: gameId });
  if (!game) throw new ApiError(404, 'Game tidak ditemukan');
  if (status !== 'refunded' && game.stock < quantity) {
    throw new ApiError(400, `Stok lisensi tidak cukup (tersedia ${game.stock}, diminta ${quantity})`);
  }
  const pricePaid = req.body.pricePaid ?? game.price * quantity;
  const purchase = await purchaseRepo().save({
    player, game, purchaseDate, paymentMethod, status, quantity, pricePaid,
  });
  if (status !== 'refunded') {
    game.stock -= quantity;
    await gameRepo().save(game);
  }
  const data = await purchaseRepo().findOne({ where: { id: purchase.id }, relations: { player: true, game: true } });
  res.status(201).json({ success: true, message: 'Pembelian berhasil dicatat', data });
});

// PUT /api/purchases/:id (admin)
const update = asyncHandler(async (req, res) => {
  const purchase = await purchaseRepo().findOne({
    where: { id: Number(req.params.id) },
    relations: { player: true, game: true },
  });
  if (!purchase) throw new ApiError(404, 'Pembelian tidak ditemukan');

  const { playerId, gameId, purchaseDate, paymentMethod, status, quantity } = req.body;
  const player = await playerRepo().findOneBy({ id: playerId });
  if (!player) throw new ApiError(404, 'Pemain tidak ditemukan');
  const newGame = await gameRepo().findOneBy({ id: gameId });
  if (!newGame) throw new ApiError(404, 'Game tidak ditemukan');

  const oldGame = purchase.game;
  const oldAllocated = purchase.status !== 'refunded' ? purchase.quantity : 0;
  // Stok yang tersedia untuk alokasi baru (termasuk alokasi lama bila game sama)
  const available = newGame.stock + (newGame.id === oldGame.id ? oldAllocated : 0);
  if (status !== 'refunded' && available < quantity) {
    throw new ApiError(400, `Stok lisensi tidak cukup (tersedia ${available}, diminta ${quantity})`);
  }

  // Kembalikan alokasi lama, lalu terapkan alokasi baru
  if (oldAllocated > 0) {
    oldGame.stock += oldAllocated;
    await gameRepo().save(oldGame);
  }
  if (status !== 'refunded') {
    const fresh = await gameRepo().findOneBy({ id: newGame.id });
    fresh.stock -= quantity;
    await gameRepo().save(fresh);
  }

  purchase.player = player;
  purchase.game = newGame;
  purchase.purchaseDate = purchaseDate;
  purchase.paymentMethod = paymentMethod;
  purchase.status = status;
  purchase.quantity = quantity;
  purchase.pricePaid = req.body.pricePaid ?? newGame.price * quantity;
  await purchaseRepo().save(purchase);

  const data = await purchaseRepo().findOne({ where: { id: purchase.id }, relations: { player: true, game: true } });
  res.json({ success: true, message: 'Pembelian berhasil diperbarui', data });
});

// POST /api/purchases/:id/refund (admin) — ubah status menjadi refunded, stok kembali
const refund = asyncHandler(async (req, res) => {
  const purchase = await purchaseRepo().findOne({
    where: { id: Number(req.params.id) },
    relations: { player: true, game: true },
  });
  if (!purchase) throw new ApiError(404, 'Pembelian tidak ditemukan');
  if (purchase.status === 'refunded') throw new ApiError(400, 'Pembelian sudah berstatus refunded');
  purchase.game.stock += purchase.quantity;
  await gameRepo().save(purchase.game);
  purchase.status = 'refunded';
  await purchaseRepo().save(purchase);
  const data = await purchaseRepo().findOne({ where: { id: purchase.id }, relations: { player: true, game: true } });
  res.json({ success: true, message: 'Pembelian berhasil di-refund, stok lisensi dikembalikan', data });
});

// DELETE /api/purchases/:id (admin)
const remove = asyncHandler(async (req, res) => {
  const purchase = await purchaseRepo().findOne({
    where: { id: Number(req.params.id) },
    relations: { game: true },
  });
  if (!purchase) throw new ApiError(404, 'Pembelian tidak ditemukan');
  if (purchase.status !== 'refunded') {
    purchase.game.stock += purchase.quantity;
    await gameRepo().save(purchase.game);
  }
  await purchaseRepo().remove(purchase);
  res.json({ success: true, message: 'Pembelian berhasil dihapus' });
});

module.exports = { getAll, getById, create, update, refund, remove };
