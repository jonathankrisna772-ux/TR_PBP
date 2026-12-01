const express = require('express');
const router = express.Router();
const pool = require('../config/db');
const { verifyToken, authorizeRoles } = require('../middleware/authMiddleware');

// Helper hitung nilai akhir (30% Tugas, 30% UTS, 40% UAS) & Predikat
const hitungNilai = (tugas, uts, uas) => {
  const akhir = Number((0.3 * Number(tugas) + 0.3 * Number(uts) + 0.4 * Number(uas)).toFixed(2));
  let predikat = 'D';
  if (akhir >= 90) predikat = 'A';
  else if (akhir >= 80) predikat = 'B';
  else if (akhir >= 70) predikat = 'C';
  return { akhir, predikat };
};

// ==================== DASHBOARD ====================
router.get('/dashboard', verifyToken, async (req, res) => {
  try {
    const [siswa, guru, kelas, mapel] = await Promise.all([
      pool.query('SELECT COUNT(*) FROM siswa'),
      pool.query('SELECT COUNT(*) FROM guru'),
      pool.query('SELECT COUNT(*) FROM kelas'),
      pool.query('SELECT COUNT(*) FROM mata_pelajaran'),
    ]);
    res.json({
      totalSiswa: Number(siswa.rows[0].count),
      totalGuru: Number(guru.rows[0].count),
      totalKelas: Number(kelas.rows[0].count),
      totalMapel: Number(mapel.rows[0].count),
    });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// ==================== NILAI ====================
router.get('/nilai', verifyToken, async (req, res) => {
  try {
    const result = await pool.query(`
      SELECT n.*, s.nama AS nama_siswa, s.nisn, m.nama_mapel, m.kkm
      FROM nilai n
      JOIN siswa s ON n.siswa_id = s.id
      JOIN mata_pelajaran m ON n.mapel_id = m.id
      ORDER BY n.id DESC
    `);
    res.json(result.rows);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

router.post('/nilai', verifyToken, authorizeRoles('admin', 'guru'), async (req, res) => {
  const { siswa_id, mapel_id, semester, tahun_ajaran, nilai_tugas, nilai_uts, nilai_uas, catatan } = req.body;
  const { akhir, predikat } = hitungNilai(nilai_tugas, nilai_uts, nilai_uas);
  try {
    const result = await pool.query(
      `INSERT INTO nilai (siswa_id, mapel_id, semester, tahun_ajaran, nilai_tugas, nilai_uts, nilai_uas, nilai_akhir, predikat, catatan)
       VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10) RETURNING *`,
      [siswa_id, mapel_id, semester, tahun_ajaran, nilai_tugas, nilai_uts, nilai_uas, akhir, predikat, catatan]
    );
    res.status(201).json(result.rows[0]);
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
});

router.put('/nilai/:id', verifyToken, authorizeRoles('admin', 'guru'), async (req, res) => {
  const { siswa_id, mapel_id, semester, tahun_ajaran, nilai_tugas, nilai_uts, nilai_uas, catatan } = req.body;
  const { akhir, predikat } = hitungNilai(nilai_tugas, nilai_uts, nilai_uas);
  try {
    const result = await pool.query(
      `UPDATE nilai SET siswa_id=$1, mapel_id=$2, semester=$3, tahun_ajaran=$4,
       nilai_tugas=$5, nilai_uts=$6, nilai_uas=$7, nilai_akhir=$8, predikat=$9, catatan=$10
       WHERE id=$11 RETURNING *`,
      [siswa_id, mapel_id, semester, tahun_ajaran, nilai_tugas, nilai_uts, nilai_uas, akhir, predikat, catatan, req.params.id]
    );
    res.json(result.rows[0]);
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
});

router.delete('/nilai/:id', verifyToken, authorizeRoles('admin', 'guru'), async (req, res) => {
  try {
    await pool.query('DELETE FROM nilai WHERE id=$1', [req.params.id]);
    res.json({ message: 'Data nilai dihapus' });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// ==================== ABSENSI ====================
router.get('/absensi', verifyToken, async (req, res) => {
  try {
    const result = await pool.query(`
      SELECT a.*, s.nama AS nama_siswa, s.nisn
      FROM absensi a
      JOIN siswa s ON a.siswa_id = s.id
      ORDER BY a.tanggal DESC, a.id DESC
    `);
    res.json(result.rows);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

router.post('/absensi', verifyToken, authorizeRoles('admin', 'guru'), async (req, res) => {
  const { siswa_id, tanggal, semester, status, keterangan } = req.body;
  try {
    const result = await pool.query(
      'INSERT INTO absensi (siswa_id, tanggal, semester, status, keterangan) VALUES ($1,$2,$3,$4,$5) RETURNING *',
      [siswa_id, tanggal, semester, status, keterangan]
    );
    res.status(201).json(result.rows[0]);
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
});

router.put('/absensi/:id', verifyToken, authorizeRoles('admin', 'guru'), async (req, res) => {
  const { siswa_id, tanggal, semester, status, keterangan } = req.body;
  try {
    const result = await pool.query(
      'UPDATE absensi SET siswa_id=$1, tanggal=$2, semester=$3, status=$4, keterangan=$5 WHERE id=$6 RETURNING *',
      [siswa_id, tanggal, semester, status, keterangan, req.params.id]
    );
    res.json(result.rows[0]);
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
});

router.delete('/absensi/:id', verifyToken, authorizeRoles('admin', 'guru'), async (req, res) => {
  try {
    await pool.query('DELETE FROM absensi WHERE id=$1', [req.params.id]);
    res.json({ message: 'Data absensi dihapus' });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// ==================== RAPORT ====================
router.get('/raport/:siswa_id', verifyToken, async (req, res) => {
  const { siswa_id } = req.params;
  const { semester = 'Ganjil', tahun_ajaran = '2026/2027' } = req.query;

  try {
    const siswaRes = await pool.query(`
      SELECT s.*, k.nama_kelas, k.tingkat, g.nama AS wali_kelas, g.nip AS nip_wali_kelas
      FROM siswa s
      LEFT JOIN kelas k ON s.kelas_id = k.id
      LEFT JOIN guru g ON k.wali_kelas_id = g.id
      WHERE s.id = $1
    `, [siswa_id]);

    if (siswaRes.rows.length === 0) {
      return res.status(404).json({ message: 'Siswa tidak ditemukan' });
    }

    const nilaiRes = await pool.query(`
      SELECT n.*, m.kode_mapel, m.nama_mapel, m.kkm
      FROM nilai n
      JOIN mata_pelajaran m ON n.mapel_id = m.id
      WHERE n.siswa_id = $1 AND n.semester = $2 AND n.tahun_ajaran = $3
      ORDER BY m.nama_mapel ASC
    `, [siswa_id, semester, tahun_ajaran]);

    const absensiRes = await pool.query(`
      SELECT
        COUNT(*) FILTER (WHERE status = 'Sakit') AS sakit,
        COUNT(*) FILTER (WHERE status = 'Izin') AS izin,
        COUNT(*) FILTER (WHERE status = 'Alpa') AS alpa
      FROM absensi
      WHERE siswa_id = $1 AND semester = $2
    `, [siswa_id, semester]);

    const daftarNilai = nilaiRes.rows;
    const totalNilai = daftarNilai.reduce((sum, item) => sum + Number(item.nilai_akhir), 0);
    const rataRata = daftarNilai.length > 0 ? (totalNilai / daftarNilai.length).toFixed(2) : 0;

    res.json({
      siswa: siswaRes.rows[0],
      semester,
      tahun_ajaran,
      nilai: daftarNilai,
      rata_rata: Number(rataRata),
      rekap_absensi: {
        sakit: Number(absensiRes.rows[0].sakit),
        izin: Number(absensiRes.rows[0].izin),
        alpa: Number(absensiRes.rows[0].alpa),
      },
    });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

module.exports = router;