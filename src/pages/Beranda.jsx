import { Link, useNavigate } from 'react-router-dom'
import UserNavbar from '../components/UserNavbar'
import PelangganFooter from '../components/PelangganFooter'
import fotoFutsalA1 from '../assets/Beranda/imgFotoLapanganFutsalA1.png'
import iconCalendar from '../assets/Beranda/imgContainer.svg'
import iconClock from '../assets/Beranda/imgContainer1.svg'
import iconPlus from '../assets/Beranda/imgContainer2.svg'
import iconFutsal from '../assets/Beranda/imgContainer3.svg'
import iconBadminton from '../assets/Beranda/imgContainer4.svg'
import iconTenis from '../assets/Beranda/imgContainer5.svg'
import iconPadel from '../assets/Beranda/imgContainer6.svg'
import iconBasket from '../assets/Beranda/imgContainer7.svg'

const SPORTS = [
  { name: 'Futsal', count: '3 lapangan', icon: iconFutsal },
  { name: 'Badminton', count: '4 lapangan', icon: iconBadminton },
  { name: 'Tenis Lapangan', count: '3 lapangan', icon: iconTenis },
  { name: 'Padel', count: '4 lapangan', icon: iconPadel },
  { name: 'Basket', count: '3 lapangan', icon: iconBasket },
]

const RECENT_BOOKINGS = [
  {
    id: 'BK-20261204-001',
    lapangan: 'Futsal A1',
    jadwal: 'Jum, 4 Des 2026 · 19.00–21.00',
    total: 'Rp240.000',
    status: 'Confirmed',
    badgeCls: 'bg-[#dcfce7] text-[#166534]',
    to: '/pembayaran-berhasil',
  },
  {
    id: 'BK-20261204-002',
    lapangan: 'Padel D1',
    jadwal: 'Jum, 4 Des 2026 · 18.00–19.00',
    total: 'Rp180.000',
    status: 'Pending',
    badgeCls: 'bg-[#fef3c7] text-[#92400e]',
    to: '/pembayaran',
  },
  {
    id: 'BK-20261129-014',
    lapangan: 'Badminton B2',
    jadwal: 'Min, 29 Nov 2026 · 09.00–11.00',
    total: 'Rp120.000',
    status: 'Completed',
    badgeCls: 'bg-[#dbeafe] text-[#1e40af]',
    to: '/riwayat',
  },
]

export default function Beranda() {
  const navigate = useNavigate()

  return (
    <div className="min-h-screen bg-[#fafaf9] flex flex-col justify-between">
      <UserNavbar active="beranda" />

      <main className="w-full px-[120px] flex-1">
        <div className="max-w-[1200px] mx-auto w-full px-6 py-[48px] flex flex-col gap-8">
          <section className="flex flex-col gap-2 w-full">
            <h1 className="font-bold text-[36px] leading-[44px] tracking-[-0.75px] text-[#111827]">
              Halo, Udin
            </h1>
            <p className="text-[16px] leading-6 text-[#6b7280]">
              Siap bertanding hari ini? Pantau jadwal main Anda atau pesan lapangan favorit di Jaguar Arena.
            </p>
          </section>

          <section className="grid grid-cols-12 gap-6 w-full">
            <div className="col-span-8 bg-white border border-[#e5e7eb] shadow-[0px_1px_1.5px_rgba(17,24,39,0.06),0px_1px_1px_rgba(17,24,39,0.04)] p-[25px] flex flex-col gap-6">
              <div className="flex items-center justify-between w-full">
                <h2 className="font-semibold text-[18px] leading-[26px] tracking-[-0.15px] text-[#111827]">
                  Booking Mendatang
                </h2>
                <span className="bg-[#dcfce7] rounded-full px-3 py-1 font-semibold text-[12px] leading-4 tracking-[0.25px] text-[#166534]">
                  Confirmed
                </span>
              </div>

              <div className="flex gap-6 items-center w-full">
                <Link
                  to="/lapangan/1"
                  className="border border-[#e5e7eb] rounded-[8px] h-[112px] w-[160px] overflow-hidden relative shrink-0 block"
                >
                  <img
                    src={fotoFutsalA1}
                    alt="Lapangan Futsal A1"
                    className="absolute -left-px -top-[30px] w-[160px] h-[190.189px] max-w-none object-cover"
                  />
                </Link>

                <div className="flex flex-col gap-2">
                  <div className="flex gap-2 items-center">
                    <span className="bg-[#fef3c7] rounded-full px-[10px] py-[2px] font-semibold text-[12px] leading-4 tracking-[0.25px] text-[#92400e]">
                      Futsal
                    </span>
                    <span className="font-medium text-[14px] leading-5 text-[#6b7280]">
                      BK-20261204-001
                    </span>
                  </div>

                  <Link
                    to="/pembayaran-berhasil"
                    className="font-semibold text-[20px] leading-[28px] tracking-[-0.25px] text-[#111827] hover:text-[#92400e] transition-colors"
                  >
                    Futsal A1
                  </Link>

                  <div className="flex flex-wrap gap-4 items-center text-[16px] leading-6 text-[#6b7280]">
                    <span className="flex gap-[6px] items-center">
                      <img src={iconCalendar} alt="" className="size-[18px]" />
                      Jumat, 4 Des 2026
                    </span>
                    <span className="flex gap-[6px] items-center">
                      <img src={iconClock} alt="" className="size-[18px]" />
                      19.00–21.00 WIB
                    </span>
                  </div>
                </div>
              </div>
            </div>

            <div className="col-span-4 bg-[#111827] shadow-[0px_1px_1.5px_rgba(17,24,39,0.06)] p-6 flex flex-col justify-between gap-6">
              <div className="flex flex-col gap-2">
                <h2 className="font-semibold text-[20px] leading-[28px] tracking-[-0.25px] text-white">
                  Main Hari Ini?
                </h2>
                <p className="text-[16px] leading-6 text-[#e5e7eb]">
                  17 lapangan tersedia dari pukul 08.00 sampai 22.00 WIB.
                </p>
              </div>

              <Link
                to="/lapangan"
                className="bg-[#f59e0b] hover:bg-[#d97706] h-[56px] px-6 flex gap-2 items-center justify-center w-full transition-colors"
              >
                <img src={iconPlus} alt="" className="size-[22px]" />
                <span className="font-semibold text-[16px] leading-6 text-[#111827]">
                  Pesan Lapangan
                </span>
              </Link>
            </div>
          </section>

          <section className="flex flex-col gap-4 w-full">
            <h2 className="font-semibold text-[20px] leading-[28px] tracking-[-0.25px] text-[#111827]">
              Cabang Olahraga
            </h2>

            <div className="grid grid-cols-5 gap-4 w-full">
              {SPORTS.map((sport) => (
                <Link
                  key={sport.name}
                  to={`/lapangan?olahraga=${encodeURIComponent(sport.name)}`}
                  className="bg-white border border-[#e5e7eb] hover:border-[#f59e0b] shadow-[0px_1px_1.5px_rgba(17,24,39,0.06)] p-[25px] flex flex-col gap-3 items-start transition-colors"
                >
                  <div className="bg-[#fef3c7] rounded-[8px] size-[44px] flex items-center justify-center shrink-0">
                    <img src={sport.icon} alt="" className="size-6" />
                  </div>
                  <div className="flex flex-col gap-[2px]">
                    <span className="font-semibold text-[18px] leading-[26px] tracking-[-0.15px] text-[#111827]">
                      {sport.name}
                    </span>
                    <span className="font-medium text-[14px] leading-5 text-[#6b7280]">
                      {sport.count}
                    </span>
                  </div>
                </Link>
              ))}
            </div>
          </section>

          <section className="flex flex-col gap-4 w-full">
            <div className="flex items-center justify-between w-full">
              <h2 className="font-semibold text-[20px] leading-[28px] tracking-[-0.25px] text-[#111827]">
                Booking Terakhir
              </h2>
              <Link
                to="/riwayat"
                className="font-semibold text-[16px] leading-6 text-[#6b7280] hover:text-[#111827] transition-colors"
              >
                Lihat Semua
              </Link>
            </div>

            <div className="bg-white border border-[#e5e7eb] shadow-[0px_1px_3px_0px_rgba(17,24,39,0.06),0px_1px_2px_0px_rgba(17,24,39,0.04)] overflow-x-auto w-full">
              <table className="w-full border-collapse text-left">
                <thead>
                  <tr className="bg-[#fafaf9] border-b border-[#e5e7eb]">
                    <th className="px-4 py-[14px] font-medium text-[14px] leading-5 text-[#6b7280] w-[254px]">
                      Kode
                    </th>
                    <th className="px-4 py-[14px] font-medium text-[14px] leading-5 text-[#6b7280] w-[187px]">
                      Lapangan
                    </th>
                    <th className="px-4 py-[14px] font-medium text-[14px] leading-5 text-[#6b7280] w-[383px]">
                      Tanggal &amp; Jam
                    </th>
                    <th className="px-4 py-[14px] font-medium text-[14px] leading-5 text-[#6b7280] w-[161px]">
                      Total
                    </th>
                    <th className="px-4 py-[14px] font-medium text-[14px] leading-5 text-[#6b7280] text-right w-[165px]">
                      Status
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#e5e7eb]">
                  {RECENT_BOOKINGS.map((row) => (
                    <tr
                      key={row.id}
                      onClick={() => navigate(row.to)}
                      className="bg-white hover:bg-[#fafaf9] cursor-pointer transition-colors"
                    >
                      <td className="px-4 py-[17.5px] font-semibold text-[16px] leading-6 text-[#111827] whitespace-nowrap">
                        {row.id}
                      </td>
                      <td className="px-4 py-[17.5px] text-[16px] leading-6 text-[#111827] whitespace-nowrap">
                        {row.lapangan}
                      </td>
                      <td className="px-4 py-[17.5px] text-[16px] leading-6 text-[#6b7280] whitespace-nowrap">
                        {row.jadwal}
                      </td>
                      <td className="px-4 py-[17.5px] font-semibold text-[16px] leading-6 text-[#111827] whitespace-nowrap">
                        {row.total}
                      </td>
                      <td className="px-4 py-[17.5px] text-right whitespace-nowrap">
                        <span className={`inline-flex items-center px-3 py-1 rounded-full font-semibold text-[12px] leading-4 tracking-[0.25px] ${row.badgeCls}`}>
                          {row.status}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>
        </div>
      </main>

      <div className="pt-[48px]">
        <PelangganFooter />
      </div>
    </div>
  )
}
