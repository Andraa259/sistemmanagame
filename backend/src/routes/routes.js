const express = require('express');
const { auth, authorize, validate } = require('../middleware/middleware');
const { registerSchema, loginSchema, gameSchema, playerSchema, purchaseSchema } = require('../validators/schemas');
const authController = require('../controllers/authController');
const gameController = require('../controllers/gameController');
const playerController = require('../controllers/playerController');
const purchaseController = require('../controllers/purchaseController');
const { AppDataSource } = require('../config/data-source');
const { asyncHandler } = require('../utils/helpers');

const router = express.Router();

// --- Autentikasi ---
router.post('/auth/register', validate(registerSchema), authController.register);
router.post('/auth/login', validate(loginSchema), authController.login);
router.get('/auth/me', auth, authController.me);

// --- Statistik dashboard ---
router.get('/stats', auth, asyncHandler(async (req, res) => {
  const games = await AppDataSource.getRepository('Game').find();
  const players = await AppDataSource.getRepository('Player').count();
  const purchases = await AppDataSource.getRepository('Purchase').find();
  const completed = purchases.filter((p) => p.status === 'completed');
  res.json({
    success: true,
    data: {
      totalGames: games.length,
      totalPlayers: players,
      totalPurchases: purchases.length,
      totalRevenue: completed.reduce((sum, p) => sum + p.pricePaid, 0),
      pcGames: games.filter((g) => g.platform.includes('PC')).length,
      mobileGames: games.filter((g) => g.platform.includes('Mobile')).length,
      pendingPurchases: purchases.filter((p) => p.status === 'pending').length,
      refundedPurchases: purchases.filter((p) => p.status === 'refunded').length,
    },
  });
}));

// --- CRUD Game (baca: semua pengguna login; ubah: khusus admin) ---
router.get('/games', auth, gameController.getAll);
router.get('/games/:id', auth, gameController.getById);
router.post('/games', auth, authorize('admin'), validate(gameSchema), gameController.create);
router.put('/games/:id', auth, authorize('admin'), validate(gameSchema), gameController.update);
router.delete('/games/:id', auth, authorize('admin'), gameController.remove);

// --- CRUD Pemain ---
router.get('/players', auth, playerController.getAll);
router.get('/players/:id', auth, playerController.getById);
router.post('/players', auth, authorize('admin'), validate(playerSchema), playerController.create);
router.put('/players/:id', auth, authorize('admin'), validate(playerSchema), playerController.update);
router.delete('/players/:id', auth, authorize('admin'), playerController.remove);

// --- CRUD Pembelian ---
router.get('/purchases', auth, purchaseController.getAll);
router.get('/purchases/:id', auth, purchaseController.getById);
router.post('/purchases', auth, authorize('admin'), validate(purchaseSchema), purchaseController.create);
router.put('/purchases/:id', auth, authorize('admin'), validate(purchaseSchema), purchaseController.update);
router.post('/purchases/:id/refund', auth, authorize('admin'), purchaseController.refund);
router.delete('/purchases/:id', auth, authorize('admin'), purchaseController.remove);

module.exports = router;
