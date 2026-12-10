import { useEffect, useState } from 'react';
import api from '../api/api';
import { Modal, ConfirmModal, useToast } from '../components/UI';

export default function MapelPage() {
  const [data, setData] = useState([]);
  const [search, setSearch] = useState('');
  const [modalOpen, setModalOpen] = useState(false);
  const [deleteId, setDeleteId] = useState(null);

  const initialForm = { kode_mapel: '', nama_mapel: '', kkm: 75 };
  const [form, setForm] = useState(initialForm);
  const [editId, setEditId] = useState(null);
  const isAdmin = JSON.parse(localStorage.getItem('user') || '{}').role === 'admin';
  const showToast = useToast();

  const fetchData = async () => {
    const res = await api.get('/mapel');
    setData(res.data);
  };

  useEffect(() => { fetchData(); }, []);

  const openAdd = () => {
    setForm(initialForm);
    setEditId(null);
    setModalOpen(true);
  };

  const openEdit = (m) => {
    setForm({ kode_mapel: m.kode_mapel, nama_mapel: m.nama_mapel, kkm: m.kkm });
    setEditId(m.id);
    setModalOpen(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      if (editId) {
        await api.put(`/mapel/${editId}`, form);
        showToast('Mata pelajaran berhasil diperbarui');
      } else {
        await api.post('/mapel', form);
        showToast('Mata pelajaran berhasil ditambahkan');
      }
      setModalOpen(false);
      fetchData();
    } catch (err) {
      showToast(err.response?.data?.message || 'Gagal menyimpan mata pelajaran', 'error');
    }
  };

  const confirmDelete = async () => {
    try {
      await api.delete(`/mapel/${deleteId}`);
      showToast('Mata pelajaran berhasil dihapus');
      setDeleteId(null);
      fetchData();
    } catch {
      showToast('Gagal menghapus mata pelajaran', 'error');
    }
  };

  const filtered = data.filter(
    (m) =>
      m.nama_mapel.toLowerCase().includes(search.toLowerCase()) ||
      m.kode_mapel.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div>
      <div className="page-header">
        <div className="page-title-group">
          <h1>Mata Pelajaran</h1>
          <p>Daftar kurikulum dan standar Kriteria Ketuntasan Minimal (KKM)</p>
        </div>
        {isAdmin && (
          <button onClick={openAdd} className="btn-primary">
            + Tambah Mapel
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
            <input placeholder="Cari kode atau nama mata pelajaran..." value={search} onChange={(e) => setSearch(e.target.value)} />
          </div>
        </div>

        <div className="table-responsive">
          <table>
            <thead>
              <tr>
                <th>Kode</th>
                <th>Nama Mata Pelajaran</th>
                <th>KKM</th>
                {isAdmin && <th>Aksi</th>}
              </tr>
            </thead>
            <tbody>
              {filtered.length === 0 ? (
                <tr>
                  <td colSpan={isAdmin ? 4 : 3} className="empty-state">Mata pelajaran tidak ditemukan.</td>
                </tr>
              ) : (
                filtered.map((m) => (
                  <tr key={m.id}>
                    <td><span className="pill pill-dark">{m.kode_mapel}</span></td>
                    <td><strong>{m.nama_mapel}</strong></td>
                    <td><span className="pill pill-orange">KKM {m.kkm}</span></td>
                    {isAdmin && (
                      <td>
                        <div className="action-cell">
                          <button onClick={() => openEdit(m)} className="btn-edit">Edit</button>
                          <button onClick={() => setDeleteId(m.id)} className="btn-danger-soft">Hapus</button>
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

      <Modal open={modalOpen} title={editId ? 'Edit Mata Pelajaran' : 'Tambah Mata Pelajaran'} onClose={() => setModalOpen(false)}>
        <form onSubmit={handleSubmit} className="form-grid">
          <div className="form-field">
            <label>Kode Mapel</label>
            <input value={form.kode_mapel} onChange={(e) => setForm({ ...form, kode_mapel: e.target.value.toUpperCase() })} placeholder="Contoh: MTK" required />
          </div>
          <div className="form-field">
            <label>Nilai KKM</label>
            <input type="number" min="0" max="100" value={form.kkm} onChange={(e) => setForm({ ...form, kkm: Number(e.target.value) })} required />
          </div>
          <div className="form-field full">
            <label>Nama Mata Pelajaran</label>
            <input value={form.nama_mapel} onChange={(e) => setForm({ ...form, nama_mapel: e.target.value })} placeholder="Contoh: Matematika" required />
          </div>
          <div className="form-field full" style={{ flexDirection: 'row', justifyContent: 'flex-end', marginTop: 8 }}>
            <button type="button" className="btn-outline" onClick={() => setModalOpen(false)}>Batal</button>
            <button type="submit" className="btn-primary">{editId ? 'Simpan Perubahan' : 'Simpan Mapel'}</button>
          </div>
        </form>
      </Modal>

      <ConfirmModal
        open={Boolean(deleteId)}
        message="Apakah Anda yakin ingin menghapus mata pelajaran ini?"
        onConfirm={confirmDelete}
        onCancel={() => setDeleteId(null)}
      />
    </div>
  );
}