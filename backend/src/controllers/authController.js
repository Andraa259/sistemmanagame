const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const { AppDataSource } = require('../config/data-source');
const { asyncHandler, ApiError } = require('../utils/helpers');

const repo = () => AppDataSource.getRepository('User');

function signToken(user) {
  return jwt.sign(
    { id: user.id, email: user.email, name: user.name, role: user.role },
    process.env.JWT_SECRET || 'secret-dev',
    { expiresIn: process.env.JWT_EXPIRES_IN || '1d' }
  );
}

const publicUser = (u) => ({ id: u.id, name: u.name, email: u.email, role: u.role, createdAt: u.createdAt });

// POST /api/auth/register — pendaftaran akun baru (role selalu 'user')
const register = asyncHandler(async (req, res) => {
  const { name, email, password } = req.body;
  if (await repo().findOneBy({ email })) throw new ApiError(409, 'Email sudah terdaftar');
  const user = await repo().save({
    name,
    email,
    password: await bcrypt.hash(password, 10),
    role: 'user',
  });
  res.status(201).json({ success: true, message: 'Registrasi berhasil', token: signToken(user), data: publicUser(user) });
});

// POST /api/auth/login
const login = asyncHandler(async (req, res) => {
  const { email, password } = req.body;
  const user = await repo().findOneBy({ email });
  if (!user || !(await bcrypt.compare(password, user.password))) {
    throw new ApiError(401, 'Email atau password salah');
  }
  res.json({ success: true, message: 'Login berhasil', token: signToken(user), data: publicUser(user) });
});

// GET /api/auth/me — profil pengguna dari token JWT
const me = asyncHandler(async (req, res) => {
  const user = await repo().findOneBy({ id: req.user.id });
  if (!user) throw new ApiError(404, 'Pengguna tidak ditemukan');
  res.json({ success: true, data: publicUser(user) });
});

module.exports = { register, login, me };
