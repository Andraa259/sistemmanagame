const jwt = require('jsonwebtoken');
const { ApiError } = require('../utils/helpers');

/** Middleware logger: mencatat method, URL, status, dan durasi setiap request. */
function logger(req, res, next) {
  const start = Date.now();
  res.on('finish', () => {
    console.log(`[${new Date().toISOString()}] ${req.method} ${req.originalUrl} -> ${res.statusCode} (${Date.now() - start}ms)`);
  });
  next();
}

/** Middleware autentikasi JWT: header "Authorization: Bearer <token>". */
function auth(req, res, next) {
  const header = req.headers.authorization || '';
  const token = header.startsWith('Bearer ') ? header.slice(7) : null;
  if (!token) return next(new ApiError(401, 'Token tidak ditemukan, silakan login terlebih dahulu'));
  try {
    req.user = jwt.verify(token, process.env.JWT_SECRET || 'secret-dev');
    return next();
  } catch {
    return next(new ApiError(401, 'Token tidak valid atau sudah kedaluwarsa'));
  }
}

/** Middleware otorisasi berdasarkan role, mis. authorize('admin'). */
function authorize(...roles) {
  return (req, res, next) => {
    if (!req.user || !roles.includes(req.user.role)) {
      return next(new ApiError(403, 'Anda tidak memiliki hak akses untuk aksi ini (khusus admin)'));
    }
    return next();
  };
}

/** Middleware validasi input memakai skema Zod. */
function validate(schema) {
  return (req, res, next) => {
    const result = schema.safeParse(req.body);
    if (!result.success) {
      const errors = result.error.issues.map((i) => ({ field: i.path.join('.'), message: i.message }));
      return res.status(400).json({ success: false, message: 'Validasi gagal', errors });
    }
    req.body = result.data;
    return next();
  };
}

function notFound(req, res) {
  res.status(404).json({ success: false, message: `Endpoint ${req.method} ${req.originalUrl} tidak ditemukan` });
}

/** Error handler terpusat. */
// eslint-disable-next-line no-unused-vars
function errorHandler(err, req, res, next) {
  if (!err.status || err.status >= 500) console.error(err);
  if (err.code === '23505' || /UNIQUE constraint failed/i.test(err.message || '')) {
    return res.status(409).json({ success: false, message: 'Data sudah ada (nilai unik duplikat, mis. email/username)' });
  }
  const status = err.status || 500;
  return res.status(status).json({
    success: false,
    message: status === 500 ? 'Terjadi kesalahan pada server' : err.message,
  });
}

module.exports = { logger, auth, authorize, validate, notFound, errorHandler };
