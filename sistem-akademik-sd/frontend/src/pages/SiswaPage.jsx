import { useEffect, useState } from 'react';
import api from '../api/api';
import { Modal, ConfirmModal, useToast } from '../components/UI';

export default function SiswaPage() {
  const [data, setData] = useState([]);
  const [kelasList, setKelasList] = useState([]);
  const [search, setSearch] = useState('');
  const [filterKelas, setFilterKelas] = useState('');
  const [modalOpen, setModalOpen] = useState(false);
  const [deleteId, setDeleteId] = useState(null);

  const initialForm = {
    nisn: '', nama: '', jenis_kelamin: 'Laki-laki',
    tanggal_lahir: '', alamat: '', nama_ortu: '', kelas_id: ''
  };
  const [form, setForm] = useState(initialForm);
  const [editId, setEditId] = useState(null);
  const isAdmin = JSON.parse(localStorage.getItem('user') || '{}').role === 'admin';
  const showToast = useToast();

  const fetchData = async () => {
    const [sRes, kRes] = await Promise.all([api.get('/siswa'), api.get('/kelas')]);
    setData(sRes.data);
    setKelasList(kRes.data);
  };

  useEffect(() => { fetchData(); }, []);

  const openAdd = () => {
    setForm(initialForm);
    setEditId(null);
    setModalOpen(true);
  };

  const openEdit = (s) => {
    setForm({
      nisn: s.nisn,
      nama: s.nama,
      jenis_kelamin: s.jenis_kelamin,
      tanggal_lahir: s.tanggal_lahir ? String(s.tanggal_lahir).split('T')[0] : '',
      alamat: s.alamat || '',
      nama_ortu: s.nama_ortu || '',
      kelas_id: s.kelas_id || '',
    });
    setEditId(s.id);
    setModalOpen(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      if (editId) {
        await api.put(`/siswa/${editId}`, form);
        showToast('Data siswa berhasil diperbarui');
      } else {
        await api.post('/siswa', form);
        showToast('Siswa baru berhasil ditambahkan');
      }
      setModalOpen(false);
      fetchData();
    } catch (err) {
      showToast(err.response?.data?.message || 'Gagal menyimpan siswa', 'error');
    }
  };

  const confirmDelete = async () => {
    try {
      await api.delete(`/siswa/${deleteId}`);
      showToast('Data siswa berhasil dihapus');
      setDeleteId(null);
      fetchData();
    } catch {
      showToast('Gagal menghapus siswa', 'error');
    }
  };

  const filtered = data.filter((s) => {
    const matchText =
      s.nama.toLowerCase().includes(search.toLowerCase()) ||
      s.nisn.toLowerCase().includes(search.toLowerCase());
    const matchKelas = filterKelas ? String(s.kelas_id) === filterKelas : true;
    return matchText && matchKelas;
  });

  return (
    <div>
      <div className="page-header">
        <div className="page-title-group">
          <h1>Data Siswa</h1>
          <p>Kelola biodata peserta didik dan penempatan kelas ({filtered.length} siswa ditampilkan)</p>
        </div>
        {isAdmin && (
          <button onClick={openAdd} className="btn-primary">
            + Tambah Siswa
          </button>
        )}
      </div>

      <div className="card">
        <div className="toolbar">
          <div className="search-box">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2">
              <circle cx="11" cy="11" r="8" />
              <line x1="21" y1="21" x2="16.65" y2="16.65" />
            </svg>
            <input
              placeholder="Cari nama atau NISN siswa..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>
          <div className="filter-group">
            <select value={filterKelas} onChange={(e) => setFilterKelas(e.target.value)}>
              <option value="">Semua Kelas</option>
              {kelasList.map((k) => (
                <option key={k.id} value={k.id}>{k.nama_kelas}</option>
              ))}
            </select>
          </div>
        </div>

        <div className="table-responsive">
          <table>
            <thead>
              <tr>
                <th>NISN</th>
                <th>Nama Siswa</th>
                <th>Jenis Kelamin</th>
                <th>Kelas</th>
                <th>Orang Tua</th>
                <th>Alamat</th>
                {isAdmin && <th>Aksi</th>}
              </tr>
            </thead>
            <tbody>
              {filtered.length === 0 ? (
                <tr>
                  <td colSpan={isAdmin ? 7 : 6} className="empty-state">
                    Data siswa tidak ditemukan.
                  </td>
                </tr>
              ) : (
                filtered.map((s) => (
                  <tr key={s.id}>
                    <td><strong>{s.nisn}</strong></td>
                    <td>{s.nama}</td>
                    <td>
                      <span className={`pill ${s.jenis_kelamin === 'Laki-laki' ? 'pill-dark' : 'pill-orange'}`}>
                        {s.jenis_kelamin}
                      </span>
                    </td>
                    <td><span className="pill pill-gray">{s.nama_kelas || 'Belum diatur'}</span></td>
                    <td>{s.nama_ortu || '-'}</td>
                    <td>{s.alamat || '-'}</td>
                    {isAdmin && (
                      <td>
                        <div className="action-cell">
                          <button onClick={() => openEdit(s)} className="btn-edit">Edit</button>
                          <button onClick={() => setDeleteId(s.id)} className="btn-danger-soft">Hapus</button>
                        </div>
                      </td>
                    )}
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      <Modal open={modalOpen} title={editId ? 'Edit Data Siswa' : 'Tambah Siswa Baru'} onClose={() => setModalOpen(false)}>
        <form onSubmit={handleSubmit} className="form-grid">
          <div className="form-field">
            <label>NISN</label>
            <input value={form.nisn} onChange={(e) => setForm({ ...form, nisn: e.target.value })} placeholder="Contoh: 0012345680" required />
          </div>
          <div className="form-field">
            <label>Nama Lengkap</label>
            <input value={form.nama} onChange={(e) => setForm({ ...form, nama: e.target.value })} placeholder="Nama siswa" required />
          </div>
          <div className="form-field">
            <label>Jenis Kelamin</label>
            <select value={form.jenis_kelamin} onChange={(e) => setForm({ ...form, jenis_kelamin: e.target.value })}>
              <option value="Laki-laki">Laki-laki</option>
              <option value="Perempuan">Perempuan</option>
            </select>
          </div>
          <div className="form-field">
            <label>Tanggal Lahir</label>
            <input type="date" value={form.tanggal_lahir} onChange={(e) => setForm({ ...form, tanggal_lahir: e.target.value })} />
          </div>
          <div className="form-field">
            <label>Nama Orang Tua / Wali</label>
            <input value={form.nama_ortu} onChange={(e) => setForm({ ...form, nama_ortu: e.target.value })} placeholder="Nama ayah / ibu" />
          </div>
          <div className="form-field">
            <label>Kelas</label>
            <select value={form.kelas_id} onChange={(e) => setForm({ ...form, kelas_id: e.target.value })}>
              <option value="">-- Pilih Kelas --</option>
              {kelasList.map((k) => <option key={k.id} value={k.id}>{k.nama_kelas}</option>)}
            </select>
          </div>
          <div className="form-field full">
            <label>Alamat</label>
            <input value={form.alamat} onChange={(e) => setForm({ ...form, alamat: e.target.value })} placeholder="Alamat lengkap rumah" />
          </div>
          <div className="form-field full" style={{ flexDirection: 'row', justifyContent: 'flex-end', marginTop: 8 }}>
            <button type="button" className="btn-outline" onClick={() => setModalOpen(false)}>Batal</button>
            <button type="submit" className="btn-primary">{editId ? 'Simpan Perubahan' : 'Simpan Siswa'}</button>
          </div>
        </form>
      </Modal>

      <ConfirmModal
        open={Boolean(deleteId)}
        message="Menghapus data siswa juga akan menghapus riwayat nilai dan absensi siswa tersebut. Lanjutkan?"
        onConfirm={confirmDelete}
        onCancel={() => setDeleteId(null)}
      />
    </div>
  );
}