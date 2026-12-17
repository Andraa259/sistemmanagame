const nowIso = () => new Date().toISOString();

/** Membungkus handler async agar error diteruskan ke error handler. */
const asyncHandler = (fn) => (req, res, next) => Promise.resolve(fn(req, res, next)).catch(next);

class ApiError extends Error {
  constructor(status, message) {
    super(message);
    this.status = status;
  }
}

/** Format angka ke Rupiah, mis. 599000 -> "Rp599.000". */
const formatRupiah = (n) => 'Rp' + Number(n || 0).toLocaleString('id-ID');

module.exports = { nowIso, asyncHandler, ApiError, formatRupiah };
