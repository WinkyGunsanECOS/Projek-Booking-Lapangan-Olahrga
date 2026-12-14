import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { apiRequest } from '../lib/api'
import logo from '../assets/shared/logo.png'
import avatar from '../assets/shared/avatar.png'

const links = [
  { to: '/beranda', label: 'Beranda', key: 'beranda' },
  { to: '/lapangan', label: 'Lapangan', key: 'lapangan' },
  { to: '/riwayat', label: 'Riwayat', key: 'riwayat' },
]

export default function UserNavbar({ active }) {
  const navigate = useNavigate()
  const [loggingOut, setLoggingOut] = useState(false)

  const user = (() => {
    try {
      return JSON.parse(localStorage.getItem('user') || 'null')
    } catch {
      return null
    }
  })()

  const userName = user?.name || 'Pelanggan'
  const userRole = user?.role === 'admin' ? 'Admin' : 'Pelanggan'

  const handleLogout = async () => {
    if (loggingOut) return
    setLoggingOut(true)
    try {
      await apiRequest('/logout', { method: 'POST' })
    } catch {
      // Tetap lanjut hapus sesi lokal meski token sudah kedaluwarsa
    } finally {
      localStorage.removeItem('token')
      localStorage.removeItem('user')
      setLoggingOut(false)
      navigate('/login')
    }
  }

  return (
    <header className="bg-white border-b border-[#e5e7eb] px-6 lg:px-[120px] w-full">
      <div className="h-[80px] max-w-[1200px] mx-auto flex items-center justify-between">
        <Link to="/beranda" className="flex gap-3 items-center rounded-lg">
          <img src={logo} alt="" className="size-[40px] object-cover" />
          <span className="font-semibold text-[20px] leading-[28px] tracking-[-0.5px] text-[#111827]">
            Jaguar Space
          </span>
        </Link>

        <nav className="flex gap-2 items-center">
          {links.map((l) => (
            <Link
              key={l.key}
              to={l.to}
              className={`px-4 py-2 font-semibold text-[16px] leading-6 ${
                active === l.key ? 'bg-[#fef3c7] text-[#92400e]' : 'text-[#6b7280] hover:text-[#111827]'
              }`}
            >
              {l.label}
            </Link>
          ))}
        </nav>

        <div className="flex gap-4 items-center">
          <div className="flex gap-3 items-center">
            <div className="size-[40px] rounded-full border border-[#e5e7eb] overflow-hidden relative shrink-0">
              <img
                src={avatar}
                alt={userName}
                className="absolute -left-[3.25px] -top-[5px] size-[47px] max-w-none object-cover"
              />
            </div>
            <div className="flex flex-col">
              <span className="font-semibold text-[16px] leading-5 text-[#111827]">{userName}</span>
              <span className="font-medium text-[14px] leading-[17.5px] text-[#6b7280]">{userRole}</span>
            </div>
          </div>

          <button
            type="button"
            onClick={handleLogout}
            disabled={loggingOut}
            className="border border-[#e5e7eb] hover:border-[#991b1b] hover:text-[#991b1b] px-3 py-1.5 text-[14px] font-semibold text-[#6b7280] transition-colors cursor-pointer disabled:opacity-50"
          >
            {loggingOut ? '...' : 'Keluar'}
          </button>
        </div>
      </div>
    </header>
  )
}