import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'
import Landing from './pages/Landing'
import Login from './pages/Login'
import Registrasi from './pages/Registrasi'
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

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Landing />} />
        <Route path="/login" element={<Login />} />
        <Route path="/registrasi" element={<Registrasi />} />

        <Route path="/beranda" element={<Beranda />} />
        <Route path="/lapangan" element={<DaftarLapangan />} />
        <Route path="/lapangan/:id" element={<DetailLapangan />} />
        <Route path="/booking" element={<FormBooking />} />
        <Route path="/pembayaran" element={<Pembayaran />} />
        <Route path="/pembayaran-berhasil" element={<PembayaranBerhasil />} />
        <Route path="/riwayat" element={<RiwayatBooking />} />

        <Route path="/admin" element={<DashboardAdmin />} />
        <Route path="/admin/jenis-olahraga" element={<JenisOlahraga />} />
        <Route path="/admin/lapangan" element={<KelolaLapangan />} />
        <Route path="/admin/jam-operasional" element={<JamOperasional />} />
        <Route path="/admin/booking" element={<KelolaBooking />} />
        <Route path="/admin/laporan" element={<Laporan />} />

        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </BrowserRouter>
  )
}
