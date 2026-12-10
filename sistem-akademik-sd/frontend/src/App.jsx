import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { ToastProvider } from './components/UI';
import Layout from './components/Layout';
import Login from './pages/Login';
import Dashboard from './pages/Dashboard';
import SiswaPage from './pages/SiswaPage';
import GuruPage from './pages/GuruPage';
import KelasPage from './pages/KelasPage';
import MapelPage from './pages/MapelPage';
import NilaiPage from './pages/NilaiPage';
import AbsensiPage from './pages/AbsensiPage';
import RaportPage from './pages/RaportPage';
import './App.css';

function ProtectedRoute({ children }) {
  const token = localStorage.getItem('token');
  if (!token) return <Navigate to="/login" replace />;
  return <Layout>{children}</Layout>;
}

export default function App() {
  return (
    <ToastProvider>
      <BrowserRouter>
        <Routes>
          <Route path="/login" element={<Login />} />
          <Route path="/" element={<ProtectedRoute><Dashboard /></ProtectedRoute>} />
          <Route path="/siswa" element={<ProtectedRoute><SiswaPage /></ProtectedRoute>} />
          <Route path="/guru" element={<ProtectedRoute><GuruPage /></ProtectedRoute>} />
          <Route path="/kelas" element={<ProtectedRoute><KelasPage /></ProtectedRoute>} />
          <Route path="/mapel" element={<ProtectedRoute><MapelPage /></ProtectedRoute>} />
          <Route path="/nilai" element={<ProtectedRoute><NilaiPage /></ProtectedRoute>} />
          <Route path="/absensi" element={<ProtectedRoute><AbsensiPage /></ProtectedRoute>} />
          <Route path="/raport" element={<ProtectedRoute><RaportPage /></ProtectedRoute>} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </BrowserRouter>
    </ToastProvider>
  );
}