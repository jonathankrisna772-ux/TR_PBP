import { useEffect, useState } from 'react';
import api from '../api/api';
import { Modal, ConfirmModal, useToast } from '../components/UI';

export default function NilaiPage() {
  const [data, setData] = useState([]);
  const [siswaList, setSiswaList] = useState([]);
  const [mapelList, setMapelList] = useState([]);
  const [search, setSearch] = useState('');
  const [filterSemester, setFilterSemester] = useState('');
  const [modalOpen, setModalOpen] = useState(false);
  const [deleteId, setDeleteId] = useState(null);

  const initialForm = {
    siswa_id: '', mapel_id: '', semester: 'Ganjil', tahun_ajaran: '2026/2027',
    nilai_tugas: '', nilai_uts: '', nilai_uas: '', catatan: ''
  };
  const [form, setForm] = useState(initialForm);
  const [editId, setEditId] = useState(null);
  const showToast = useToast();

  const fetchData = async () => {
    const [nRes, sRes, mRes] = await Promise.all([api.get('/nilai'), api.get('/siswa'), api.get('/mapel')]);
    setData(nRes.data);
    setSiswaList(sRes.data);
    setMapelList(mRes.data);
  };

  useEffect(() => { fetchData(); }, []);

  // Live preview nilai akhir (30% Tugas + 30% UTS + 40% UAS)
  const previewAkhir = (
    0.3 * Number(form.nilai_tugas || 0) +
    0.3 * Number(form.nilai_uts || 0) +
    0.4 * Number(form.nilai_uas || 0)
  ).toFixed(2);

  const previewPredikat =
    previewAkhir >= 90 ? 'A' : previewAkhir >= 80 ? 'B' : previewAkhir >= 70 ? 'C' : 'D';

  const openAdd = () => {
    setForm(initialForm);
    setEditId(null);
    setModalOpen(true);
  };

  const openEdit = (n) => {
    setForm({
      siswa_id: n.siswa_id, mapel_id: n.mapel_id, semester: n.semester, tahun_ajaran: n.tahun_ajaran,
      nilai_tugas: n.nilai_tugas, nilai_uts: n.nilai_uts, nilai_uas: n.nilai_uas, catatan: n.catatan || ''
    });
    setEditId(n.id);
    setModalOpen(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      if (editId) {
        await api.put(`/nilai/${editId}`, form);
        showToast('Data nilai berhasil diperbarui');
      } else {
        await api.post('/nilai', form);
        showToast('Nilai siswa berhasil disimpan');
      }
      setModalOpen(false);
      fetchData();
    } catch (err) {
      showToast(err.response?.data?.message || 'Gagal menyimpan nilai', 'error');
    }
  };

  const confirmDelete = async () => {
    try {
      await api.delete(`/nilai/${deleteId}`);
      showToast('Data nilai berhasil dihapus');
      setDeleteId(null);
      fetchData();
    } catch {
      showToast('Gagal menghapus nilai', 'error');
    }
  };

  const filtered = data.filter((n) => {
    const matchText =
      n.nama_siswa.toLowerCase().includes(search.toLowerCase()) ||
      n.nama_mapel.toLowerCase().includes(search.toLowerCase());
    const matchSem = filterSemester ? n.semester === filterSemester : true;
    return matchText && matchSem;
  });

  return (
    <div>
      <div className="page-header">
        <div className="page-title-group">
          <h1>Input & Kelola Nilai</h1>
          <p>Perhitungan otomatis Nilai Akhir (30% Tugas, 30% UTS, 40% UAS) & Predikat</p>
        </div>
        <button onClick={openAdd} className="btn-primary">
          + Input Nilai Baru
        </button>
      </div>

      <div className="card">
        <div className="toolbar">
          <div className="search-box">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2">
              <circle cx="11" cy="11" r="8" />
              <line x1="21" y1="21" x2="16.65" y2="16.65" />
            </svg>
            <input placeholder="Cari nama siswa atau mata pelajaran..." value={search} onChange={(e) => setSearch(e.target.value)} />
          </div>
          <div className="filter-group">
            <select value={filterSemester} onChange={(e) => setFilterSemester(e.target.value)}>
              <option value="">Semua Semester</option>
              <option value="Ganjil">Semester Ganjil</option>
              <option value="Genap">Semester Genap</option>
            </select>
          </div>
        </div>

        <div className="table-responsive">
          <table>
            <thead>
              <tr>
                <th>Siswa</th>
                <th>Mata Pelajaran</th>
                <th>Periode</th>
                <th>Tugas</th>
                <th>UTS</th>
                <th>UAS</th>
                <th>Nilai Akhir</th>
                <th>Predikat</th>
                <th>Status</th>
                <th>Aksi</th>
              </tr>
            </thead>
            <tbody>
              {filtered.length === 0 ? (
                <tr>
                  <td colSpan="10" className="empty-state">Belum ada data nilai.</td>
                </tr>
              ) : (
                filtered.map((n) => {
                  const tuntas = Number(n.nilai_akhir) >= Number(n.kkm || 75);
                  return (
                    <tr key={n.id}>
                      <td><strong>{n.nama_siswa}</strong></td>
                      <td>{n.nama_mapel}</td>
                      <td>{n.semester} ({n.tahun_ajaran})</td>
                      <td>{n.nilai_tugas}</td>
                      <td>{n.nilai_uts}</td>
                      <td>{n.nilai_uas}</td>
                      <td><strong>{n.nilai_akhir}</strong></td>
                      <td><span className={`predikat p-${n.predikat}`}>{n.predikat}</span></td>
                      <td>
                        <span className={`pill ${tuntas ? 'pill-green' : 'pill-red'}`}>
                          {tuntas ? 'Tuntas' : 'Remedial'}
                        </span>
                      </td>
                      <td>
                        <div className="action-cell">
                          <button onClick={() => openEdit(n)} className="btn-edit">Edit</button>
                          <button onClick={() => setDeleteId(n.id)} className="btn-danger-soft">Hapus</button>
                        </div>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>

      <Modal open={modalOpen} title={editId ? 'Edit Nilai Siswa' : 'Input Nilai Siswa'} onClose={() => setModalOpen(false)}>
        <form onSubmit={handleSubmit} className="form-grid">
          <div className="form-field full">
            <label>Pilih Siswa</label>
            <select value={form.siswa_id} onChange={(e) => setForm({ ...form, siswa_id: e.target.value })} required>
              <option value="">-- Pilih Siswa --</option>
              {siswaList.map((s) => <option key={s.id} value={s.id}>{s.nisn} - {s.nama}</option>)}
            </select>
          </div>
          <div className="form-field full">
            <label>Mata Pelajaran</label>
            <select value={form.mapel_id} onChange={(e) => setForm({ ...form, mapel_id: e.target.value })} required>
              <option value="">-- Pilih Mata Pelajaran --</option>
              {mapelList.map((m) => <option key={m.id} value={m.id}>{m.nama_mapel} (KKM: {m.kkm})</option>)}
            </select>
          </div>
          <div className="form-field">
            <label>Semester</label>
            <select value={form.semester} onChange={(e) => setForm({ ...form, semester: e.target.value })}>
              <option value="Ganjil">Semester Ganjil</option>
              <option value="Genap">Semester Genap</option>
            </select>
          </div>
          <div className="form-field">
            <label>Tahun Ajaran</label>
            <input value={form.tahun_ajaran} onChange={(e) => setForm({ ...form, tahun_ajaran: e.target.value })} required />
          </div>
          <div className="form-field">
            <label>Nilai Tugas (30%)</label>
            <input type="number" min="0" max="100" value={form.nilai_tugas} onChange={(e) => setForm({ ...form, nilai_tugas: e.target.value })} placeholder="0 - 100" required />
          </div>
          <div className="form-field">
            <label>Nilai UTS (30%)</label>
            <input type="number" min="0" max="100" value={form.nilai_uts} onChange={(e) => setForm({ ...form, nilai_uts: e.target.value })} placeholder="0 - 100" required />
          </div>
          <div className="form-field full">
            <label>Nilai UAS (40%)</label>
            <input type="number" min="0" max="100" value={form.nilai_uas} onChange={(e) => setForm({ ...form, nilai_uas: e.target.value })} placeholder="0 - 100" required />
          </div>

          <div className="live-score-box">
            <div>
              <small>Pratinjau Kalkulasi Otomatis</small>
              <strong>Nilai Akhir</strong>
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
              <span className="live-score-val">{previewAkhir}</span>
              <span className={`predikat p-${previewPredikat}`}>{previewPredikat}</span>
            </div>
          </div>

          <div className="form-field full">
            <label>Catatan Guru / Deskripsi Capaian (Opsional)</label>
            <input value={form.catatan} onChange={(e) => setForm({ ...form, catatan: e.target.value })} placeholder="Kosongkan untuk deskripsi otomatis di raport" />
          </div>
          <div className="form-field full" style={{ flexDirection: 'row', justifyContent: 'flex-end', marginTop: 8 }}>
            <button type="button" className="btn-outline" onClick={() => setModalOpen(false)}>Batal</button>
            <button type="submit" className="btn-primary">{editId ? 'Simpan Perubahan' : 'Simpan Nilai'}</button>
          </div>
        </form>
      </Modal>

      <ConfirmModal
        open={Boolean(deleteId)}
        message="Apakah Anda yakin ingin menghapus data nilai ini?"
        onConfirm={confirmDelete}
        onCancel={() => setDeleteId(null)}
      />
    </div>
  );
}