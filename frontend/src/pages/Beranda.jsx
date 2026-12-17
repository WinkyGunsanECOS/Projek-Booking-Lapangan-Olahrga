import { useEffect, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import UserNavbar from '../components/UserNavbar'
import PelangganFooter from '../components/PelangganFooter'
import { apiRequest } from '../lib/api'
import fotoFutsalA1 from '../assets/Beranda/imgFotoLapanganFutsalA1.png'
import iconCalendar from '../assets/Beranda/imgContainer.svg'
import iconClock from '../assets/Beranda/imgContainer1.svg'
import iconPlus from '../assets/Beranda/imgContainer2.svg'
import iconFutsal from '../assets/Beranda/imgContainer3.svg'
import iconBadminton from '../assets/Beranda/imgContainer4.svg'
import iconTenis from '../assets/Beranda/imgContainer5.svg'
import iconPadel from '../assets/Beranda/imgContainer6.svg'
import iconBasket from '../assets/Beranda/imgContainer7.svg'

const SPORT_ICONS = {
  futsal: iconFutsal,
  badminton: iconBadminton,
  'bulu tangkis': iconBadminton,
  tenis: iconTenis,
  'tenis lapangan': iconTenis,
  padel: iconPadel,
  basket: iconBasket,
}

const DEFAULT_SPORTS = [
  { name: 'Futsal', count: '3 lapangan', icon: iconFutsal },
  { name: 'Badminton', count: '4 lapangan', icon: iconBadminton },
  { name: 'Tenis Lapangan', count: '3 lapangan', icon: iconTenis },
  { name: 'Padel', count: '4 lapangan', icon: iconPadel },
  { name: 'Basket', count: '3 lapangan', icon: iconBasket },
]

function getStatusBadge(status = '') {
  const s = status.toLowerCase()
  if (s === 'confirmed' || s === 'paid') {
    return { label: 'Confirmed', cls: 'bg-[#dcfce7] text-[#166534]' }
  }
  if (s === 'pending' || s === 'unpaid') {
    return { label: 'Pending', cls: 'bg-[#fef3c7] text-[#92400e]' }
  }
  if (s === 'completed' || s === 'done') {
    return { label: 'Completed', cls: 'bg-[#dbeafe] text-[#1e40af]' }
  }
  if (s === 'cancelled' || s === 'canceled') {
    return { label: 'Cancelled', cls: 'bg-[#fee2e2] text-[#991b1b]' }
  }
  return { label: status || 'Pending', cls: 'bg-[#f3f4f6] text-[#374151]' }
}

function formatRupiah(amount) {
  return new Intl.NumberFormat('id-ID', {
    style: 'currency',
    currency: 'IDR',
    minimumFractionDigits: 0,
  })
    .format(Number(amount) || 0)
    .replace(/\s+/g, '')
}

function formatTanggal(dateStr) {
  if (!dateStr) return '-'
  const d = new Date(dateStr)
  if (Number.isNaN(d.getTime())) return dateStr
  return d.toLocaleDateString('id-ID', {
    weekday: 'long',
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  })
}

export default function Beranda() {
  const navigate = useNavigate()
  const [user, setUser] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem('user') || 'null')
    } catch {
      return null
    }
  })
  const [bookings, setBookings] = useState([])
  const [sports, setSports] = useState(DEFAULT_SPORTS)
  const [totalFields, setTotalFields] = useState(17)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const token = localStorage.getItem('token')
    if (!token) {
      navigate('/login')
      return
    }

    async function loadDashboardData() {
      try {
        const [bookingsRes, sportsRes, fieldsRes] = await Promise.allSettled([
          apiRequest('/my-bookings'),
          apiRequest('/sports'),
          apiRequest('/fields'),
        ])

        if (bookingsRes.status === 'fulfilled') {
          const list = Array.isArray(bookingsRes.value)
            ? bookingsRes.value
            : bookingsRes.value?.data || []
          setBookings(list)
        }

        if (fieldsRes.status === 'fulfilled') {
          const fieldList = Array.isArray(fieldsRes.value)
            ? fieldsRes.value
            : fieldsRes.value?.data || []
          if (fieldList.length > 0) setTotalFields(fieldList.length)
        }

        if (sportsRes.status === 'fulfilled') {
          const sportList = Array.isArray(sportsRes.value)
            ? sportsRes.value
            : sportsRes.value?.data || []
          if (sportList.length > 0) {
            setSports(
              sportList.map((sp) => {
                const key = (sp.name || '').toLowerCase()
                const count = sp.fields_count ?? sp.count ?? 0
                return {
                  name: sp.name,
                  count: `${count} lapangan`,
                  icon: SPORT_ICONS[key] || iconFutsal,
                }
              })
            )
          }
        }
      } finally {
        setLoading(false)
      }
    }

    loadDashboardData()
  }, [navigate])

  const firstName = user?.name?.trim().split(/\s+/)[0] || 'Pelanggan'

  const upcomingBooking =
    bookings.find((b) => ['confirmed', 'pending', 'paid'].includes((b.status || '').toLowerCase())) ||
    bookings[0] ||
    null

  const recentBookings = bookings.slice(0, 5)

  return (
    <div className="min-h-screen bg-[#fafaf9] flex flex-col justify-between">
      <UserNavbar active="beranda" />

      <main className="w-full px-6 lg:px-[120px] flex-1">
        <div className="max-w-[1200px] mx-auto w-full py-[48px] flex flex-col gap-8">
          <section className="flex flex-col gap-2 w-full">
            <h1 className="font-bold text-[36px] leading-[44px] tracking-[-0.75px] text-[#111827]">
              Halo, {firstName}
            </h1>
            <p className="text-[16px] leading-6 text-[#6b7280]">
              Siap bertanding hari ini? Pantau jadwal main Anda atau pesan lapangan favorit di Jaguar Space.
            </p>
          </section>

          <section className="grid grid-cols-1 lg:grid-cols-12 gap-6 w-full">
            <div className="lg:col-span-8 bg-white border border-[#e5e7eb] shadow-[0px_1px_1.5px_rgba(17,24,39,0.06),0px_1px_1px_rgba(17,24,39,0.04)] p-[25px] flex flex-col gap-6">
              <div className="flex items-center justify-between w-full">
                <h2 className="font-semibold text-[18px] leading-[26px] tracking-[-0.15px] text-[#111827]">
                  Booking Mendatang
                </h2>
                {upcomingBooking && (
                  <span
                    className={`rounded-full px-3 py-1 font-semibold text-[12px] leading-4 tracking-[0.25px] ${
                      getStatusBadge(upcomingBooking.status).cls
                    }`}
                  >
                    {getStatusBadge(upcomingBooking.status).label}
                  </span>
                )}
              </div>

              {loading ? (
                <p className="text-[15px] text-[#6b7280]">Memuat jadwal booking Anda...</p>
              ) : upcomingBooking ? (
                <div className="flex flex-col sm:flex-row gap-4 sm:gap-6 sm:items-center w-full">
                  <Link
                    to={`/lapangan/${upcomingBooking.field_id || upcomingBooking.field?.id || 1}`}
                    className="border border-[#e5e7eb] rounded-[8px] h-[160px] sm:h-[112px] w-full sm:w-[160px] overflow-hidden relative shrink-0 block"
                  >
                    <img
                      src={upcomingBooking.field?.image_url || fotoFutsalA1}
                      alt={upcomingBooking.field?.name || 'Lapangan'}
                      className="w-full h-full object-cover"
                    />
                  </Link>

                  <div className="flex flex-col gap-2">
                    <div className="flex gap-2 items-center">
                      <span className="bg-[#fef3c7] rounded-full px-[10px] py-[2px] font-semibold text-[12px] leading-4 tracking-[0.25px] text-[#92400e]">
                        {upcomingBooking.field?.sport?.name || 'Olahraga'}
                      </span>
                      <span className="font-medium text-[14px] leading-5 text-[#6b7280]">
                        {upcomingBooking.booking_code || `BK-${upcomingBooking.id}`}
                      </span>
                    </div>

                    <Link
                      to="/riwayat"
                      className="font-semibold text-[20px] leading-[28px] tracking-[-0.25px] text-[#111827] hover:text-[#92400e] transition-colors"
                    >
                      {upcomingBooking.field?.name || 'Lapangan'}
                    </Link>

                    <div className="flex flex-wrap gap-4 items-center text-[16px] leading-6 text-[#6b7280]">
                      <span className="flex gap-[6px] items-center">
                        <img src={iconCalendar} alt="" className="size-[18px]" />
                        {formatTanggal(upcomingBooking.booking_date || upcomingBooking.date)}
                      </span>
                      <span className="flex gap-[6px] items-center">
                        <img src={iconClock} alt="" className="size-[18px]" />
                        {upcomingBooking.start_time && upcomingBooking.end_time
                          ? `${upcomingBooking.start_time.slice(0, 5)}–${upcomingBooking.end_time.slice(0, 5)} WIB`
                          : upcomingBooking.time_slot || '-'}
                      </span>
                    </div>
                  </div>
                </div>
              ) : (
                <div className="flex flex-col gap-2 py-4">
                  <p className="font-medium text-[16px] text-[#111827]">Belum ada jadwal booking aktif.</p>
                  <p className="text-[14px] text-[#6b7280]">
                    Yuk pilih lapangan favoritmu dan mulai pertandingan pertamamu!
                  </p>
                </div>
              )}
            </div>

            <div className="lg:col-span-4 bg-[#111827] shadow-[0px_1px_1.5px_rgba(17,24,39,0.06)] p-6 flex flex-col justify-between gap-6">
              <div className="flex flex-col gap-2">
                <h2 className="font-semibold text-[20px] leading-[28px] tracking-[-0.25px] text-white">
                  Main Hari Ini?
                </h2>
                <p className="text-[16px] leading-6 text-[#e5e7eb]">
                  {totalFields} lapangan tersedia dari pukul 08.00 sampai 22.00 WIB.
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

            <div className="grid grid-cols-2 md:grid-cols-5 gap-4 w-full">
              {sports.map((sport) => (
                <Link
                  key={sport.name}
                  to={`/lapangan?olahraga=${encodeURIComponent(sport.name)}`}
                  className="bg-white border border-[#e5e7eb] hover:border-[#f59e0b] shadow-[0px_1px_1.5px_rgba(17,24,39,0.06)] p-4 sm:p-[25px] flex flex-col gap-3 items-start transition-colors"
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
                    <th className="px-4 py-[14px] font-medium text-[14px] leading-5 text-[#6b7280]">
                      Kode
                    </th>
                    <th className="px-4 py-[14px] font-medium text-[14px] leading-5 text-[#6b7280]">
                      Lapangan
                    </th>
                    <th className="px-4 py-[14px] font-medium text-[14px] leading-5 text-[#6b7280]">
                      Tanggal &amp; Jam
                    </th>
                    <th className="px-4 py-[14px] font-medium text-[14px] leading-5 text-[#6b7280]">
                      Total
                    </th>
                    <th className="px-4 py-[14px] font-medium text-[14px] leading-5 text-[#6b7280] text-right">
                      Status
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#e5e7eb]">
                  {loading ? (
                    <tr>
                      <td colSpan={5} className="px-4 py-6 text-center text-[#6b7280]">
                        Memuat riwayat booking...
                      </td>
                    </tr>
                  ) : recentBookings.length === 0 ? (
                    <tr>
                      <td colSpan={5} className="px-4 py-6 text-center text-[#6b7280]">
                        Belum ada riwayat booking.
                      </td>
                    </tr>
                  ) : (
                    recentBookings.map((row) => {
                      const badge = getStatusBadge(row.status)
                      const kode = row.booking_code || `BK-${row.id}`
                      const lapangan = row.field?.name || row.field_name || '-'
                      const jadwal = `${formatTanggal(row.booking_date || row.date)} · ${
                        row.start_time && row.end_time
                          ? `${row.start_time.slice(0, 5)}–${row.end_time.slice(0, 5)}`
                          : ''
                      }`
                      const total = formatRupiah(row.total_price ?? row.total_amount ?? row.total)
                      const targetRoute =
                        badge.label === 'Pending' ? '/pembayaran' : '/riwayat'

                      return (
                        <tr
                          key={row.id}
                          onClick={() => navigate(targetRoute)}
                          className="bg-white hover:bg-[#fafaf9] cursor-pointer transition-colors"
                        >
                          <td className="px-4 py-[17.5px] font-semibold text-[16px] leading-6 text-[#111827] whitespace-nowrap">
                            {kode}
                          </td>
                          <td className="px-4 py-[17.5px] text-[16px] leading-6 text-[#111827] whitespace-nowrap">
                            {lapangan}
                          </td>
                          <td className="px-4 py-[17.5px] text-[16px] leading-6 text-[#6b7280] whitespace-nowrap">
                            {jadwal}
                          </td>
                          <td className="px-4 py-[17.5px] font-semibold text-[16px] leading-6 text-[#111827] whitespace-nowrap">
                            {total}
                          </td>
                          <td className="px-4 py-[17.5px] text-right whitespace-nowrap">
                            <span
                              className={`inline-flex items-center px-3 py-1 rounded-full font-semibold text-[12px] leading-4 tracking-[0.25px] ${badge.cls}`}
                            >
                              {badge.label}
                            </span>
                          </td>
                        </tr>
                      )
                    })
                  )}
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