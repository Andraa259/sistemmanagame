require('dotenv').config();
const app = require('./app');
const { AppDataSource } = require('./config/data-source');
const { seed } = require('./config/seed');

const PORT = process.env.PORT || 5000;

AppDataSource.initialize()
  .then(async () => {
    if (process.env.SEED_DATA !== 'false') await seed();
    app.listen(PORT, () => console.log(`Server berjalan di http://localhost:${PORT}`));
  })
  .catch((err) => {
    console.error('Gagal terhubung ke database:', err.message);
    console.error('Periksa konfigurasi .env, atau gunakan DB_TYPE=sqlite untuk demo tanpa PostgreSQL.');
    process.exit(1);
  });
