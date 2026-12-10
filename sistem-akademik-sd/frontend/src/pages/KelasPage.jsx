import { useEffect, useState } from 'react';
import api from '../api/api';
import { Modal, ConfirmModal, useToast } from '../components/UI';

export default function KelasPage() {
  const [data, setData] = useState([]);
  const [guruList, setGuruList] = useState([]);
  const [filterTingkat, setFilterTingkat] = useState('');
  const [modalOpen, setModalOpen] = useState(false);
  const [deleteId, setDeleteId] = useState(null);

  const initialForm = { nama_kelas: '', tingkat: 1, wali_kelas_id: '' };
  const [form, setForm] = useState(initialForm);
  const [editId, setEditId] = useState(null);
  const isAdmin = JSON.parse(localStorage.getItem('user') || '{}').role === 'admin';
  const showToast = useToast();

  const fetchData = async () => {
    const [kRes, gRes] = await Promise.all([api.get('/kelas'), api.get('/guru')]);
    setData(kRes.data);
    setGuruList(gRes.data);
  };

  useEffect(() => { fetchData(); }, []);

  const openAdd = () => {
    setForm(initialForm);
    setEditId(null);
    setModalOpen(true);
  };

  const openEdit = (k) => {
    setForm({ nama_kelas: k.nama_kelas, tingkat: k.tingkat, wali_kelas_id: k.wali_kelas_id || '' });
    setEditId(k.id);
    setModalOpen(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      if (editId) {
        await api.put(`/kelas/${editId}`, form);
        showToast('Data kelas berhasil diperbarui');
      } else {
        await api.post('/kelas', form);
        showToast('Kelas baru berhasil ditambahkan');
      }
      setModalOpen(false);
      fetchData();
    } catch (err) {
      showToast(err.response?.data?.message || 'Gagal menyimpan kelas', 'error');
    }
  };

  const confirmDelete = async () => {
    try {
      await api.delete(`/kelas/${deleteId}`);
      showToast('Data kelas berhasil dihapus');
      setDeleteId(null);
      fetchData();
    } catch {
      showToast('Gagal menghapus kelas', 'error');
    }
  };

  const filtered = filterTingkat
    ? data.filter((k) => String(k.tingkat) === filterTingkat)
    : data;

  return (
    <div>
      <div className="page-header">
        <div className="page-title-group">
          <h1>Data Kelas</h1>
          <p>Pengaturan rombongan belajar dan penugasan wali kelas</p>
        </div>
        {isAdmin && (
          <button onClick={openAdd} className="btn-primary">
            + Tambah Kelas
          </button>
        )}
      </div>

      <div className="card">
        <div className="toolbar">
          <div className="filter-group">
            <select value={filterTingkat} onChange={(e) => setFilterTingkat(e.target.value)}>
              <option value="">Semua Tingkat (1 - 6)</option>
              {[1, 2, 3, 4, 5, 6].map((t) => (
                <option key={t} value={t}>Tingkat {t}</option>
              ))}
            </select>
          </div>
        </div>

        <div className="table-responsive">
          <table>
            <thead>
              <tr>
                <th>Nama Kelas</th>
                <th>Tingkat</th>
                <th>Wali Kelas</th>
                {isAdmin && <th>Aksi</th>}
              </tr>
            </thead>
            <tbody>
              {filtered.length === 0 ? (
                <tr>
                  <td colSpan={isAdmin ? 4 : 3} className="empty-state">Belum ada data kelas.</td>
                </tr>
              ) : (
                filtered.map((k) => (
                  <tr key={k.id}>
                    <td><strong>{k.nama_kelas}</strong></td>
                    <td><span className="pill pill-orange">Kelas {k.tingkat}</span></td>
                    <td>{k.nama_wali_kelas || <span style={{ color: '#9ca3af' }}>Belum ditentukan</span>}</td>
                    {isAdmin && (
                      <td>
                        <div className="action-cell">
                          <button onClick={() => openEdit(k)} className="btn-edit">Edit</button>
                          <button onClick={() => setDeleteId(k.id)} className="btn-danger-soft">Hapus</button>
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

      <Modal open={modalOpen} title={editId ? 'Edit Data Kelas' : 'Tambah Kelas Baru'} onClose={() => setModalOpen(false)}>
        <form onSubmit={handleSubmit} className="form-grid">
          <div className="form-field">
            <label>Nama Kelas</label>
            <input value={form.nama_kelas} onChange={(e) => setForm({ ...form, nama_kelas: e.target.value })} placeholder="Contoh: Kelas 3A" required />
          </div>
          <div className="form-field">
            <label>Tingkat</label>
            <select value={form.tingkat} onChange={(e) => setForm({ ...form, tingkat: Number(e.target.value) })}>
              {[1, 2, 3, 4, 5, 6].map((t) => <option key={t} value={t}>Tingkat {t}</option>)}
            </select>
          </div>
          <div className="form-field full">
            <label>Wali Kelas</label>
            <select value={form.wali_kelas_id} onChange={(e) => setForm({ ...form, wali_kelas_id: e.target.value })}>
              <option value="">-- Pilih Wali Kelas --</option>
              {guruList.map((g) => <option key={g.id} value={g.id}>{g.nama}</option>)}
            </select>
          </div>
          <div className="form-field full" style={{ flexDirection: 'row', justifyContent: 'flex-end', marginTop: 8 }}>
            <button type="button" className="btn-outline" onClick={() => setModalOpen(false)}>Batal</button>
            <button type="submit" className="btn-primary">{editId ? 'Simpan Perubahan' : 'Simpan Kelas'}</button>
          </div>
        </form>
      </Modal>

      <ConfirmModal
        open={Boolean(deleteId)}
        message="Apakah Anda yakin ingin menghapus data kelas ini?"
        onConfirm={confirmDelete}
        onCancel={() => setDeleteId(null)}
      />
    </div>
  );
}