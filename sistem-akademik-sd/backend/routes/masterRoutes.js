const express = require('express');
const router = express.Router();
const pool = require('../config/db');
const { verifyToken, authorizeRoles } = require('../middleware/authMiddleware');

// ==================== GURU ====================
router.get('/guru', verifyToken, async (req, res) => {
  try {
    const result = await pool.query('SELECT * FROM guru ORDER BY id DESC');
    res.json(result.rows);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

router.post('/guru', verifyToken, authorizeRoles('admin'), async (req, res) => {
  const { nip, nama, jenis_kelamin, no_hp, alamat } = req.body;
  try {
    const result = await pool.query(
      'INSERT INTO guru (nip, nama, jenis_kelamin, no_hp, alamat) VALUES ($1,$2,$3,$4,$5) RETURNING *',
      [nip, nama, jenis_kelamin, no_hp, alamat]
    );
    res.status(201).json(result.rows[0]);
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
});

router.put('/guru/:id', verifyToken, authorizeRoles('admin'), async (req, res) => {
  const { nip, nama, jenis_kelamin, no_hp, alamat } = req.body;
  try {
    const result = await pool.query(
      'UPDATE guru SET nip=$1, nama=$2, jenis_kelamin=$3, no_hp=$4, alamat=$5 WHERE id=$6 RETURNING *',
      [nip, nama, jenis_kelamin, no_hp, alamat, req.params.id]
    );
    res.json(result.rows[0]);
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
});

router.delete('/guru/:id', verifyToken, authorizeRoles('admin'), async (req, res) => {
  try {
    await pool.query('DELETE FROM guru WHERE id=$1', [req.params.id]);
    res.json({ message: 'Data guru dihapus' });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// ==================== KELAS ====================
router.get('/kelas', verifyToken, async (req, res) => {
  try {
    const result = await pool.query(`
      SELECT k.*, g.nama AS nama_wali_kelas
      FROM kelas k
      LEFT JOIN guru g ON k.wali_kelas_id = g.id
      ORDER BY k.tingkat ASC, k.nama_kelas ASC
    `);
    res.json(result.rows);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

router.post('/kelas', verifyToken, authorizeRoles('admin'), async (req, res) => {
  const { nama_kelas, tingkat, wali_kelas_id } = req.body;
  try {
    const result = await pool.query(
      'INSERT INTO kelas (nama_kelas, tingkat, wali_kelas_id) VALUES ($1,$2,$3) RETURNING *',
      [nama_kelas, tingkat, wali_kelas_id || null]
    );
    res.status(201).json(result.rows[0]);
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
});

router.put('/kelas/:id', verifyToken, authorizeRoles('admin'), async (req, res) => {
  const { nama_kelas, tingkat, wali_kelas_id } = req.body;
  try {
    const result = await pool.query(
      'UPDATE kelas SET nama_kelas=$1, tingkat=$2, wali_kelas_id=$3 WHERE id=$4 RETURNING *',
      [nama_kelas, tingkat, wali_kelas_id || null, req.params.id]
    );
    res.json(result.rows[0]);
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
});

router.delete('/kelas/:id', verifyToken, authorizeRoles('admin'), async (req, res) => {
  try {
    await pool.query('DELETE FROM kelas WHERE id=$1', [req.params.id]);
    res.json({ message: 'Data kelas dihapus' });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// ==================== SISWA ====================
router.get('/siswa', verifyToken, async (req, res) => {
  try {
    const result = await pool.query(`
      SELECT s.*, k.nama_kelas
      FROM siswa s
      LEFT JOIN kelas k ON s.kelas_id = k.id
      ORDER BY s.id DESC
    `);
    res.json(result.rows);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

router.post('/siswa', verifyToken, authorizeRoles('admin'), async (req, res) => {
  const { nisn, nama, jenis_kelamin, tanggal_lahir, alamat, nama_ortu, kelas_id } = req.body;
  try {
    const result = await pool.query(
      `INSERT INTO siswa (nisn, nama, jenis_kelamin, tanggal_lahir, alamat, nama_ortu, kelas_id)
       VALUES ($1,$2,$3,$4,$5,$6,$7) RETURNING *`,
      [nisn, nama, jenis_kelamin, tanggal_lahir || null, alamat, nama_ortu, kelas_id || null]
    );
    res.status(201).json(result.rows[0]);
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
});

router.put('/siswa/:id', verifyToken, authorizeRoles('admin'), async (req, res) => {
  const { nisn, nama, jenis_kelamin, tanggal_lahir, alamat, nama_ortu, kelas_id } = req.body;
  try {
    const result = await pool.query(
      `UPDATE siswa SET nisn=$1, nama=$2, jenis_kelamin=$3, tanggal_lahir=$4,
       alamat=$5, nama_ortu=$6, kelas_id=$7 WHERE id=$8 RETURNING *`,
      [nisn, nama, jenis_kelamin, tanggal_lahir || null, alamat, nama_ortu, kelas_id || null, req.params.id]
    );
    res.json(result.rows[0]);
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
});

router.delete('/siswa/:id', verifyToken, authorizeRoles('admin'), async (req, res) => {
  try {
    await pool.query('DELETE FROM siswa WHERE id=$1', [req.params.id]);
    res.json({ message: 'Data siswa dihapus' });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// ==================== MATA PELAJARAN ====================
router.get('/mapel', verifyToken, async (req, res) => {
  try {
    const result = await pool.query('SELECT * FROM mata_pelajaran ORDER BY kode_mapel ASC');
    res.json(result.rows);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

router.post('/mapel', verifyToken, authorizeRoles('admin'), async (req, res) => {
  const { kode_mapel, nama_mapel, kkm } = req.body;
  try {
    const result = await pool.query(
      'INSERT INTO mata_pelajaran (kode_mapel, nama_mapel, kkm) VALUES ($1,$2,$3) RETURNING *',
      [kode_mapel, nama_mapel, kkm || 75]
    );
    res.status(201).json(result.rows[0]);
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
});

router.put('/mapel/:id', verifyToken, authorizeRoles('admin'), async (req, res) => {
  const { kode_mapel, nama_mapel, kkm } = req.body;
  try {
    const result = await pool.query(
      'UPDATE mata_pelajaran SET kode_mapel=$1, nama_mapel=$2, kkm=$3 WHERE id=$4 RETURNING *',
      [kode_mapel, nama_mapel, kkm, req.params.id]
    );
    res.json(result.rows[0]);
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
});

router.delete('/mapel/:id', verifyToken, authorizeRoles('admin'), async (req, res) => {
  try {
    await pool.query('DELETE FROM mata_pelajaran WHERE id=$1', [req.params.id]);
    res.json({ message: 'Mata pelajaran dihapus' });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

module.exports = router;