import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'
import Landing from './pages/Landing'
import Login from './pages/Login'
import Registrasi from './pages/Registrasi'
import ForgotPassword from './pages/ForgotPassword'
import ResetPassword from './pages/ResetPassword'
import Beranda from './pages/Beranda'
import DaftarLapangan from './pages/DaftarLapangan'
import DetailLapangan from './pages/DetailLapangan'
import FormBooking from './pages/FormBooking'
import Pembayaran from './pages/Pembayaran'
import PembayaranBerhasil from './pages/PembayaranBerhasil'
import RiwayatBooking from './pages/RiwayatBooking'
import DashboardAdmin from './pages/DashboardAdmin'
import JenisOlahraga from './pages/JenisOlahraga'
import KelolaLapangan from './pages/KelolaLapangan'
import JamOperasional from './pages/JamOperasional'
import KelolaBooking from './pages/KelolaBooking'
import Laporan from './pages/Laporan'

function getAuthSession() {
  const token = localStorage.getItem('token')
  try {
    const user = JSON.parse(localStorage.getItem('user') || 'null')
    return { token, user, role: String(user?.role || '').toLowerCase() }
  } catch {
    return { token, user: null, role: '' }
  }
}

function RequireCustomer({ children }) {
  const { token, role } = getAuthSession()
  if (!token) return <Navigate to="/login" replace />
  if (role === 'admin') return <Navigate to="/admin" replace />
  return children
}

function RequireAdmin({ children }) {
  const { token, role } = getAuthSession()
  if (!token) return <Navigate to="/login" replace />
  if (role !== 'admin') return <Navigate to="/beranda" replace />
  return children
}

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Landing />} />
        <Route path="/login" element={<Login />} />
        <Route path="/registrasi" element={<Registrasi />} />
        <Route path="/forgot-password" element={<ForgotPassword />} />
        <Route path="/reset-password/:token" element={<ResetPassword />} />

        <Route path="/beranda" element={<RequireCustomer><Beranda /></RequireCustomer>} />
        <Route path="/lapangan" element={<RequireCustomer><DaftarLapangan /></RequireCustomer>} />
        <Route path="/lapangan/:id" element={<RequireCustomer><DetailLapangan /></RequireCustomer>} />
        <Route path="/booking" element={<RequireCustomer><FormBooking /></RequireCustomer>} />
        <Route path="/pembayaran" element={<RequireCustomer><Pembayaran /></RequireCustomer>} />
        <Route path="/pembayaran-berhasil" element={<RequireCustomer><PembayaranBerhasil /></RequireCustomer>} />
        <Route path="/riwayat" element={<RequireCustomer><RiwayatBooking /></RequireCustomer>} />

        <Route path="/admin" element={<RequireAdmin><DashboardAdmin /></RequireAdmin>} />
        <Route path="/admin/jenis-olahraga" element={<RequireAdmin><JenisOlahraga /></RequireAdmin>} />
        <Route path="/admin/lapangan" element={<RequireAdmin><KelolaLapangan /></RequireAdmin>} />
        <Route path="/admin/jam-operasional" element={<RequireAdmin><JamOperasional /></RequireAdmin>} />
        <Route path="/admin/booking" element={<RequireAdmin><KelolaBooking /></RequireAdmin>} />
        <Route path="/admin/laporan" element={<RequireAdmin><Laporan /></RequireAdmin>} />

        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </BrowserRouter>
  )
}