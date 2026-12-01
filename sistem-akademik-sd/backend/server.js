const express = require('express');
const cors = require('cors');
const bcrypt = require('bcryptjs');
require('dotenv').config();

const pool = require('./config/db');
const authRoutes = require('./routes/authRoutes');
const masterRoutes = require('./routes/masterRoutes');
const akademikRoutes = require('./routes/akademikRoutes');

const app = express();
app.use(cors());
app.use(express.json());

// Routing API
app.use('/api/auth', authRoutes);
app.use('/api', masterRoutes);
app.use('/api', akademikRoutes);

app.get('/', (req, res) => {
  res.json({ message: 'API Sistem Informasi Akademik & Raport SD berjalan normal.' });
});

// Sinkronisasi akun default agar selalu bisa dipakai login
const seedDefaultUsers = async () => {
  try {
    const adminPass = await bcrypt.hash('admin123', 10);
    const guruPass = await bcrypt.hash('guru123', 10);

    await pool.query(
      `INSERT INTO users (nama, username, password, role) VALUES
       ('Administrator Sekolah', 'admin', $1, 'admin'),
       ('Budi Santoso, S.Pd', 'guru', $2, 'guru')
       ON CONFLICT (username) DO UPDATE
       SET password = EXCLUDED.password, role = EXCLUDED.role`,
      [adminPass, guruPass]
    );
    console.log('Akun default siap digunakan -> admin/admin123 & guru/guru123');
  } catch (err) {
    console.error('Gagal seeding users (pastikan database.sql sudah dijalankan):', err.message);
  }
};

const PORT = process.env.PORT || 5000;

const startServer = async () => {
  await seedDefaultUsers();

  app.listen(PORT, (err) => {
    if (err) {
      if (err.code === 'EADDRINUSE') {
        console.error(`Port ${PORT} sedang dipakai proses lain. Tutup proses lama atau ganti PORT di .env.`);
      } else {
        console.error(`Gagal menjalankan server di port ${PORT}:`, err.message);
      }
      process.exit(1);
    }
    console.log(`Server backend berjalan di http://localhost:${PORT}`);
  });
};

startServer();