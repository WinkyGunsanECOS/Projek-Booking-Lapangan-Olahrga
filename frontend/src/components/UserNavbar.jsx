import { Link } from 'react-router-dom'
import logo from '../assets/shared/logo.png'
import avatar from '../assets/shared/avatar.png'

const links = [
  { to: '/beranda', label: 'Beranda', key: 'beranda' },
  { to: '/lapangan', label: 'Lapangan', key: 'lapangan' },
  { to: '/riwayat', label: 'Riwayat', key: 'riwayat' },
]

export default function UserNavbar({ active }) {
  return (
    <header className="bg-white border-b border-[#e5e7eb] px-[120px] w-full">
      <div className="h-[80px] max-w-[1200px] mx-auto flex items-center justify-between px-6">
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
        <Link to="/login" className="flex gap-3 items-center">
          <div className="size-[40px] rounded-full border border-[#e5e7eb] overflow-hidden relative">
            <img src={avatar} alt="Udin Serudin" className="absolute -left-[3.25px] -top-[5px] size-[47px] max-w-none object-cover" />
          </div>
          <div className="flex flex-col">
            <span className="font-semibold text-[16px] leading-5 text-[#111827]">Udin Serudin</span>
            <span className="font-medium text-[14px] leading-[17.5px] text-[#6b7280]">Pelanggan</span>
          </div>
        </Link>
      </div>
    </header>
  )
}
