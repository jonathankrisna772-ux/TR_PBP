import { useEffect, useState } from 'react';
import api from '../api/api';
import { Modal, ConfirmModal, useToast } from '../components/UI';

export default function GuruPage() {
  const [data, setData] = useState([]);
  const [search, setSearch] = useState('');
  const [modalOpen, setModalOpen] = useState(false);
  const [deleteId, setDeleteId] = useState(null);

  const initialForm = { nip: '', nama: '', jenis_kelamin: 'Laki-laki', no_hp: '', alamat: '' };
  const [form, setForm] = useState(initialForm);
  const [editId, setEditId] = useState(null);
  const isAdmin = JSON.parse(localStorage.getItem('user') || '{}').role === 'admin';
  const showToast = useToast();

  const fetchData = async () => {
    const res = await api.get('/guru');
    setData(res.data);
  };

  useEffect(() => { fetchData(); }, []);

  const openAdd = () => {
    setForm(initialForm);
    setEditId(null);
    setModalOpen(true);
  };

  const openEdit = (g) => {
    setForm({ nip: g.nip, nama: g.nama, jenis_kelamin: g.jenis_kelamin, no_hp: g.no_hp || '', alamat: g.alamat || '' });
    setEditId(g.id);
    setModalOpen(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      if (editId) {
        await api.put(`/guru/${editId}`, form);
        showToast('Data guru berhasil diperbarui');
      } else {
        await api.post('/guru', form);
        showToast('Data guru baru berhasil ditambahkan');
      }
      setModalOpen(false);
      fetchData();
    } catch (err) {
      showToast(err.response?.data?.message || 'Gagal menyimpan data guru', 'error');
    }
  };

  const confirmDelete = async () => {
    try {
      await api.delete(`/guru/${deleteId}`);
      showToast('Data guru berhasil dihapus');
      setDeleteId(null);
      fetchData();
    } catch {
      showToast('Gagal menghapus data guru', 'error');
    }
  };

  const filtered = data.filter(
    (g) =>
      g.nama.toLowerCase().includes(search.toLowerCase()) ||
      g.nip.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div>
      <div className="page-header">
        <div className="page-title-group">
          <h1>Data Guru</h1>
          <p>Daftar tenaga pendidik dan wali kelas aktif ({filtered.length} guru)</p>
        </div>
        {isAdmin && (
          <button onClick={openAdd} className="btn-primary">
            + Tambah Guru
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
            <input placeholder="Cari nama atau NIP guru..." value={search} onChange={(e) => setSearch(e.target.value)} />
          </div>
        </div>

        <div className="table-responsive">
          <table>
            <thead>
              <tr>
                <th>NIP</th>
                <th>Nama Guru</th>
                <th>Jenis Kelamin</th>
                <th>No. HP</th>
                <th>Alamat</th>
                {isAdmin && <th>Aksi</th>}
              </tr>
            </thead>
            <tbody>
              {filtered.length === 0 ? (
                <tr>
                  <td colSpan={isAdmin ? 6 : 5} className="empty-state">Data guru tidak ditemukan.</td>
                </tr>
              ) : (
                filtered.map((g) => (
                  <tr key={g.id}>
                    <td><strong>{g.nip}</strong></td>
                    <td>{g.nama}</td>
                    <td>
                      <span className={`pill ${g.jenis_kelamin === 'Laki-laki' ? 'pill-dark' : 'pill-orange'}`}>
                        {g.jenis_kelamin}
                      </span>
                    </td>
                    <td>{g.no_hp || '-'}</td>
                    <td>{g.alamat || '-'}</td>
                    {isAdmin && (
                      <td>
                        <div className="action-cell">
                          <button onClick={() => openEdit(g)} className="btn-edit">Edit</button>
                          <button onClick={() => setDeleteId(g.id)} className="btn-danger-soft">Hapus</button>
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

      <Modal open={modalOpen} title={editId ? 'Edit Data Guru' : 'Tambah Guru Baru'} onClose={() => setModalOpen(false)}>
        <form onSubmit={handleSubmit} className="form-grid">
          <div className="form-field">
            <label>NIP</label>
            <input value={form.nip} onChange={(e) => setForm({ ...form, nip: e.target.value })} placeholder="Nomor Induk Pegawai" required />
          </div>
          <div className="form-field">
            <label>Nama Lengkap & Gelar</label>
            <input value={form.nama} onChange={(e) => setForm({ ...form, nama: e.target.value })} placeholder="Contoh: Budi Santoso, S.Pd" required />
          </div>
          <div className="form-field">
            <label>Jenis Kelamin</label>
            <select value={form.jenis_kelamin} onChange={(e) => setForm({ ...form, jenis_kelamin: e.target.value })}>
              <option value="Laki-laki">Laki-laki</option>
              <option value="Perempuan">Perempuan</option>
            </select>
          </div>
          <div className="form-field">
            <label>No. HP / WhatsApp</label>
            <input value={form.no_hp} onChange={(e) => setForm({ ...form, no_hp: e.target.value })} placeholder="08xxxxxxxxxx" />
          </div>
          <div className="form-field full">
            <label>Alamat</label>
            <input value={form.alamat} onChange={(e) => setForm({ ...form, alamat: e.target.value })} placeholder="Alamat lengkap" />
          </div>
          <div className="form-field full" style={{ flexDirection: 'row', justifyContent: 'flex-end', marginTop: 8 }}>
            <button type="button" className="btn-outline" onClick={() => setModalOpen(false)}>Batal</button>
            <button type="submit" className="btn-primary">{editId ? 'Simpan Perubahan' : 'Simpan Guru'}</button>
          </div>
        </form>
      </Modal>

      <ConfirmModal
        open={Boolean(deleteId)}
        message="Apakah Anda yakin ingin menghapus data guru ini?"
        onConfirm={confirmDelete}
        onCancel={() => setDeleteId(null)}
      />
    </div>
  );
}