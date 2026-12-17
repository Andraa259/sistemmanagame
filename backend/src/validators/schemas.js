const { z } = require('zod');

/** Skema validasi Zod untuk semua input API. */

const platformEnum = z.enum(['PC', 'Mobile', 'PC & Mobile'], {
  errorMap: () => ({ message: 'Platform harus PC, Mobile, atau PC & Mobile' }),
});

const registerSchema = z.object({
  name: z.string().min(2, 'Nama minimal 2 karakter'),
  email: z.string().email('Format email tidak valid'),
  password: z.string().min(6, 'Password minimal 6 karakter'),
});

const loginSchema = z.object({
  email: z.string().email('Format email tidak valid'),
  password: z.string().min(1, 'Password wajib diisi'),
});

const gameSchema = z.object({
  title: z.string().min(1, 'Judul game wajib diisi'),
  genre: z.string().min(1, 'Genre wajib diisi'),
  platform: platformEnum,
  developer: z.string().min(1, 'Developer wajib diisi'),
  publisher: z.string().min(1, 'Publisher wajib diisi'),
  releaseYear: z.coerce.number().int().min(1970, 'Tahun rilis tidak valid').max(2100, 'Tahun rilis tidak valid'),
  price: z.coerce.number().int().min(0, 'Harga tidak boleh negatif'),
  rating: z.coerce.number().min(0, 'Rating minimal 0').max(5, 'Rating maksimal 5').default(0),
  sizeGB: z.coerce.number().min(0, 'Ukuran tidak boleh negatif').default(0),
  stock: z.coerce.number().int().min(0, 'Stok tidak boleh negatif').default(0),
  description: z.string().optional().nullable(),
});

const playerSchema = z.object({
  name: z.string().min(2, 'Nama pemain minimal 2 karakter'),
  username: z.string().min(3, 'Username minimal 3 karakter').regex(/^[a-zA-Z0-9_]+$/, 'Username hanya boleh huruf, angka, dan underscore'),
  email: z.string().email('Format email tidak valid'),
  platformPreference: platformEnum.default('PC'),
  level: z.coerce.number().int().min(1, 'Level minimal 1').default(1),
  country: z.string().optional().nullable(),
  phone: z.string().optional().nullable(),
});

const purchaseSchema = z.object({
  playerId: z.coerce.number().int().positive('playerId wajib diisi'),
  gameId: z.coerce.number().int().positive('gameId wajib diisi'),
  purchaseDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, 'Tanggal harus berformat YYYY-MM-DD'),
  // pricePaid opsional: bila kosong, dihitung otomatis dari harga game x quantity
  pricePaid: z.coerce.number().int().min(0, 'Harga bayar tidak boleh negatif').optional(),
  paymentMethod: z.enum(['Transfer Bank', 'E-Wallet', 'Kartu Kredit', 'QRIS', 'Pulsa'], {
    errorMap: () => ({ message: 'Metode pembayaran tidak dikenal' }),
  }).default('Transfer Bank'),
  status: z.enum(['pending', 'completed', 'refunded'], {
    errorMap: () => ({ message: 'Status harus pending, completed, atau refunded' }),
  }).default('completed'),
  quantity: z.coerce.number().int().min(1, 'Quantity minimal 1').default(1),
});

module.exports = { registerSchema, loginSchema, gameSchema, playerSchema, purchaseSchema };
