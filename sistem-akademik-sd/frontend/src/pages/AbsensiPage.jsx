import { useEffect, useState } from 'react';
import api from '../api/api';
import { Modal, ConfirmModal, useToast } from '../components/UI';

export default function AbsensiPage() {
  const [data, setData] = useState([]);
  const [siswaList, setSiswaList] = useState([]);
  const [filterStatus, setFilterStatus] = useState('');
  const [search, setSearch] = useState('');
  const [modalOpen, setModalOpen] = useState(false);
  const [deleteId, setDeleteId] = useState(null);

  const today = new Date().toISOString().split('T')[0];
  const initialForm = { siswa_id: '', tanggal: today, semester: 'Ganjil', status: 'Hadir', keterangan: '' };
  const [form, setForm] = useState(initialForm);
  const [editId, setEditId] = useState(null);
  const showToast = useToast();

  const fetchData = async () => {
    const [aRes, sRes] = await Promise.all([api.get('/absensi'), api.get('/siswa')]);
    setData(aRes.data);
    setSiswaList(sRes.data);
  };

  useEffect(() => { fetchData(); }, []);

  const countStatus = (st) => data.filter((a) => a.status === st).length;

  const openAdd = () => {
    setForm(initialForm);
    setEditId(null);
    setModalOpen(true);
  };

  const openEdit = (a) => {
    setForm({
      siswa_id: a.siswa_id,
      tanggal: String(a.tanggal).split('T')[0],
      semester: a.semester,
      status: a.status,
      keterangan: a.keterangan || '',
    });
    setEditId(a.id);
    setModalOpen(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      if (editId) {
        await api.put(`/absensi/${editId}`, form);
        showToast('Catatan absensi berhasil diperbarui');
      } else {
        await api.post('/absensi', form);
        showToast('Absensi siswa berhasil dicatat');
      }
      setModalOpen(false);
      fetchData();
    } catch (err) {
      showToast(err.response?.data?.message || 'Gagal menyimpan absensi', 'error');
    }
  };

  const confirmDelete = async () => {
    try {
      await api.delete(`/absensi/${deleteId}`);
      showToast('Catatan absensi berhasil dihapus');
      setDeleteId(null);
      fetchData();
    } catch {
      showToast('Gagal menghapus absensi', 'error');
    }
  };

  const statusPillClass = (status) => {
    if (status === 'Hadir') return 'pill-green';
    if (status === 'Sakit') return 'pill-orange';
    if (status === 'Izin') return 'pill-blue';
    return 'pill-red';
  };

  const filtered = data.filter((a) => {
    const matchText = a.nama_siswa.toLowerCase().includes(search.toLowerCase());
    const matchStatus = filterStatus ? a.status === filterStatus : true;
    return matchText && matchStatus;
  });

  return (
    <div>
      <div className="page-header">
        <div className="page-title-group">
          <h1>Absensi Siswa</h1>
          <p>Rekap kehadiran harian yang otomatis terhubung dengan Cetak Raport</p>
        </div>
        <button onClick={openAdd} className="btn-primary">
          + Catat Absensi
        </button>
      </div>

      <div className="mini-stats">
        <div className="mini-stat">
          <span className="pill pill-green">Hadir</span>
          <strong>{countStatus('Hadir')}</strong>
        </div>
        <div className="mini-stat">
          <span className="pill pill-orange">Sakit</span>
          <strong>{countStatus('Sakit')}</strong>
        </div>
        <div className="mini-stat">
          <span className="pill pill-blue">Izin</span>
          <strong>{countStatus('Izin')}</strong>
        </div>
        <div className="mini-stat">
          <span className="pill pill-red">Alpa</span>
          <strong>{countStatus('Alpa')}</strong>
        </div>
      </div>

      <div className="card">
        <div className="toolbar">
          <div className="search-box">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2">
              <circle cx="11" cy="11" r="8" />
              <line x1="21" y1="21" x2="16.65" y2="16.65" />
            </svg>
            <input placeholder="Cari nama siswa..." value={search} onChange={(e) => setSearch(e.target.value)} />
          </div>
          <div className="filter-group">
            <select value={filterStatus} onChange={(e) => setFilterStatus(e.target.value)}>
              <option value="">Semua Status</option>
              <option value="Hadir">Hadir</option>
              <option value="Sakit">Sakit</option>
              <option value="Izin">Izin</option>
              <option value="Alpa">Alpa</option>
            </select>
          </div>
        </div>

        <div className="table-responsive">
          <table>
            <thead>
              <tr>
                <th>Tanggal</th>
                <th>Nama Siswa</th>
                <th>Semester</th>
                <th>Status</th>
                <th>Keterangan</th>
                <th>Aksi</th>
              </tr>
            </thead>
            <tbody>
              {filtered.length === 0 ? (
                <tr>
                  <td colSpan="6" className="empty-state">Belum ada data absensi.</td>
                </tr>
              ) : (
                filtered.map((a) => (
                  <tr key={a.id}>
                    <td>{String(a.tanggal).split('T')[0]}</td>
                    <td><strong>{a.nama_siswa}</strong></td>
                    <td>{a.semester}</td>
                    <td><span className={`pill ${statusPillClass(a.status)}`}>{a.status}</span></td>
                    <td>{a.keterangan || '-'}</td>
                    <td>
                      <div className="action-cell">
                        <button onClick={() => openEdit(a)} className="btn-edit">Edit</button>
                        <button onClick={() => setDeleteId(a.id)} className="btn-danger-soft">Hapus</button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      <Modal open={modalOpen} title={editId ? 'Edit Absensi Siswa' : 'Catat Absensi Baru'} onClose={() => setModalOpen(false)}>
        <form onSubmit={handleSubmit} className="form-grid">
          <div className="form-field full">
            <label>Pilih Siswa</label>
            <select value={form.siswa_id} onChange={(e) => setForm({ ...form, siswa_id: e.target.value })} required>
              <option value="">-- Pilih Siswa --</option>
              {siswaList.map((s) => <option key={s.id} value={s.id}>{s.nisn} - {s.nama}</option>)}
            </select>
          </div>
          <div className="form-field">
            <label>Tanggal</label>
            <input type="date" value={form.tanggal} onChange={(e) => setForm({ ...form, tanggal: e.target.value })} required />
          </div>
          <div className="form-field">
            <label>Semester</label>
            <select value={form.semester} onChange={(e) => setForm({ ...form, semester: e.target.value })}>
              <option value="Ganjil">Semester Ganjil</option>
              <option value="Genap">Semester Genap</option>
            </select>
          </div>
          <div className="form-field full">
            <label>Status Kehadiran (Klik Salah Satu)</label>
            <div className="status-selector">
              {['Hadir', 'Sakit', 'Izin', 'Alpa'].map((st) => (
                <button
                  key={st}
                  type="button"
                  className={`status-option ${form.status === st ? 'selected' : ''}`}
                  onClick={() => setForm({ ...form, status: st })}
                >
                  {st}
                </button>
              ))}
            </div>
          </div>
          <div className="form-field full">
            <label>Keterangan (Opsional)</label>
            <input value={form.keterangan} onChange={(e) => setForm({ ...form, keterangan: e.target.value })} placeholder="Contoh: Surat dokter / izin keluarga" />
          </div>
          <div className="form-field full" style={{ flexDirection: 'row', justifyContent: 'flex-end', marginTop: 8 }}>
            <button type="button" className="btn-outline" onClick={() => setModalOpen(false)}>Batal</button>
            <button type="submit" className="btn-primary">{editId ? 'Simpan Perubahan' : 'Simpan Absensi'}</button>
          </div>
        </form>
      </Modal>

      <ConfirmModal
        open={Boolean(deleteId)}
        message="Apakah Anda yakin ingin menghapus catatan absensi ini?"
        onConfirm={confirmDelete}
        onCancel={() => setDeleteId(null)}
      />
    </div>
  );
}