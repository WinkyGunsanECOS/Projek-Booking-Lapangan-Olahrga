import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { apiRequest } from '../lib/api'
import adminLogo from '../assets/shared/admin-logo.png'
import iDashboard from '../assets/shared/nav-dashboard.svg'
import iSport from '../assets/shared/nav-sport.svg'
import iCourt from '../assets/shared/nav-court.svg'
import iHours from '../assets/shared/nav-hours.svg'
import iBooking from '../assets/shared/nav-booking.svg'
import iReport from '../assets/shared/nav-report.svg'
import iLogout from '../assets/shared/nav-logout.svg'

const items = [
  { key: 'dashboard', to: '/admin', label: 'Dashboard', icon: iDashboard },
  { key: 'olahraga', to: '/admin/jenis-olahraga', label: 'Jenis Olahraga', icon: iSport },
  { key: 'lapangan', to: '/admin/lapangan', label: 'Lapangan', icon: iCourt },
  { key: 'jam', to: '/admin/jam-operasional', label: 'Jam Operasional', icon: iHours },
  { key: 'booking', to: '/admin/booking', label: 'Booking', icon: iBooking },
  { key: 'laporan', to: '/admin/laporan', label: 'Laporan', icon: iReport },
]

/**
 * Catatan: ikon aktif (Dashboard) di desain berwarna gelap di atas latar kuning,
 * ikon lainnya berwarna terang di atas latar gelap. Aset ikon dari Figma dipakai apa adanya.
 */
export default function AdminSidebar({ active }) {
  const navigate = useNavigate()
  const [mobileOpen, setMobileOpen] = useState(false)

  const handleLogout = async () => {
    try {
      await apiRequest('/logout', { method: 'POST' })
    } catch {
      // Tetap lanjut hapus sesi lokal jika token sudah kedaluwarsa
    } finally {
      localStorage.removeItem('token')
      localStorage.removeItem('user')
      navigate('/login', { replace: true })
    }
  }

  return (
    <>
      <div className="lg:hidden bg-[#111827] w-full px-4 py-3 flex flex-col gap-3">
        <div className="flex items-center justify-between w-full">
          <Link to="/admin" className="flex gap-3 items-center rounded-lg">
            <img src={adminLogo} alt="" className="size-[36px] object-cover" />
            <div className="flex flex-col">
              <span className="font-semibold text-[16px] leading-[20px] text-white">Jaguar Space</span>
              <span className="font-semibold text-[11px] leading-[14px] tracking-[0.25px] text-[#e5e7eb]">Pengelola</span>
            </div>
          </Link>
          <button
            type="button"
            aria-label="Toggle menu admin"
            aria-expanded={mobileOpen}
            onClick={() => setMobileOpen((prev) => !prev)}
            className="inline-flex items-center justify-center p-2 border border-[#4b5563] text-white cursor-pointer"
          >
            <svg className="size-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
              {mobileOpen ? (
                <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
              ) : (
                <path strokeLinecap="round" strokeLinejoin="round" d="M4 6h16M4 12h16M4 18h16" />
              )}
            </svg>
          </button>
        </div>

        {mobileOpen && (
          <div className="flex flex-col gap-2 pt-2 border-t border-[#4b5563]">
            <nav className="flex flex-col gap-1">
              {items.map((it) => (
                <Link
                  key={it.key}
                  to={it.to}
                  onClick={() => setMobileOpen(false)}
                  className={`flex gap-3 items-center px-[14px] py-[10px] w-full ${
                    active === it.key ? 'bg-[#f59e0b]' : 'hover:bg-white/5'
                  }`}
                >
                  <img src={it.icon} alt="" className="size-5" />
                  <span
                    className={`font-semibold text-[15px] leading-6 ${
                      active === it.key ? 'text-[#111827]' : 'text-[#e5e7eb]'
                    }`}
                  >
                    {it.label}
                  </span>
                </Link>
              ))}
            </nav>
            <button
              type="button"
              onClick={handleLogout}
              className="flex gap-3 items-center px-[14px] py-[10px] w-full border-t border-[#4b5563] mt-1 pt-3 hover:bg-white/5 cursor-pointer text-left"
            >
              <img src={iLogout} alt="" className="size-5" />
              <span className="font-semibold text-[15px] leading-6 text-[#e5e7eb]">Keluar</span>
            </button>
          </div>
        )}
      </div>

      <aside className="hidden lg:flex bg-[#111827] flex-col justify-between min-h-[1024px] p-6 self-stretch shrink-0 w-[256px]">
        <div className="flex flex-col gap-8 w-full">
          <Link to="/admin" className="flex gap-3 items-center rounded-lg w-full">
            <img src={adminLogo} alt="" className="size-[40px] object-cover" />
            <div className="flex flex-col">
              <span className="font-semibold text-[18px] leading-[22.5px] tracking-[-0.15px] text-white">Jaguar Space</span>
              <span className="font-semibold text-[12px] leading-[15px] tracking-[0.25px] text-[#e5e7eb]">Pengelola</span>
            </div>
          </Link>
          <nav className="flex flex-col gap-[6px] w-full">
            {items.map((it) => (
              <Link
                key={it.key}
                to={it.to}
                className={`flex gap-3 items-center px-[14px] py-[10px] w-full ${
                  active === it.key ? 'bg-[#f59e0b]' : 'hover:bg-white/5'
                }`}
              >
                <img src={it.icon} alt="" className="size-5" />
                <span
                  className={`font-semibold text-[16px] leading-6 ${
                    active === it.key ? 'text-[#111827]' : 'text-[#e5e7eb]'
                  }`}
                >
                  {it.label}
                </span>
              </Link>
            ))}
          </nav>
        </div>
        <div className="border-t border-[#4b5563] pt-[17px] w-full">
          <button
            type="button"
            onClick={handleLogout}
            className="flex gap-3 items-center px-[14px] py-[10px] w-full hover:bg-white/5 cursor-pointer text-left"
          >
            <img src={iLogout} alt="" className="size-5" />
            <span className="font-semibold text-[16px] leading-6 text-[#e5e7eb]">Keluar</span>
          </button>
        </div>
      </aside>
    </>
  )
}