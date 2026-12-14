import { useState } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import UserNavbar from '../components/UserNavbar'
import PelangganFooter from '../components/PelangganFooter'
import { apiRequest } from '../lib/api'
import iconBack from '../assets/FormBooking/back.svg'
import iconAlert from '../assets/FormBooking/alert.svg'
import iconChevron from '../assets/FormBooking/chevron.svg'
import iconMinus from '../assets/FormBooking/minus.svg'
import iconPlus from '../assets/FormBooking/plus.svg'
import defaultFotoFutsalA1 from '../assets/FormBooking/futsal-a1.png'
import { CLOSE_HOUR, OPEN_HOUR, PAYMENT_TIMEOUT_MINUTES, PENDING_BOOKING_KEY } from '../config/booking'
import {
  MAX_DURATION,
  MIN_DURATION,
  computeExpiresAt,
  isWithinOperatingHours,
} from '../lib/booking'

const START_HOURS = [8, 9, 10, 11, 12, 13, 14, 15, 16, 17, 18, 19, 20, 21]

const padHour = (h) => `${String(h).padStart(2, '0')}.00`
const padApiTime = (h) => `${String(h).padStart(2, '0')}:00`
const formatRupiah = (n) => 'Rp' + (Number(n) || 0).toLocaleString('id-ID')

function getTodayYMD() {
  const d = new Date()
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`
}

export default function FormBooking() {
  const location = useLocation()
  const navigate = useNavigate()

  const court = location.state?.court || {
    id: 1,
    name: 'Futsal A1',
    sport: 'Futsal',
    price: 120000,
    image: defaultFotoFutsalA1,
  }
  const dateKey = location.state?.dateKey || getTodayYMD()
  const dateLabel = location.state?.date || dateKey
  const openHour = location.state?.openHour ?? OPEN_HOUR
  const closeHour = location.state?.closeHour ?? CLOSE_HOUR

  const [startHour, setStartHour] = useState(location.state?.startHour ?? 16)
  const [duration, setDuration] = useState(location.state?.duration ?? 1)
  const [apiError, setApiError] = useState('')
  const [submitting, setSubmitting] = useState(false)

  const outOfHours = !isWithinOperatingHours(startHour, duration, openHour, closeHour)
  const endHour = startHour + duration
  const total = court.price * duration

  const handleDecrease = () => {
    setApiError('')
    setDuration((d) => Math.max(MIN_DURATION, d - 1))
  }

  const handleIncrease = () => {
    setApiError('')
    setDuration((d) => Math.min(MAX_DURATION, d + 1))
  }

  const handleContinue = async () => {
    if (outOfHours || submitting) return
    setApiError('')
    setSubmitting(true)

    try {
      const res = await apiRequest('/bookings', {
        method: 'POST',
        body: {
          field_id: Number(court.id),
          booking_date: dateKey,
          start_time: padApiTime(startHour),
          duration_hours: duration,
        },
      })

      const created = res.data || res
      const createdAt = Date.now()
      const expiresAt = created.expires_at
        ? new Date(created.expires_at).getTime()
        : computeExpiresAt(createdAt, PAYMENT_TIMEOUT_MINUTES)

      const bookingPayload = {
        id: created.id,
        booking_code: created.booking_code,
        court,
        date: dateLabel,
        dateKey,
        timeRange: `${padHour(startHour)}–${padHour(endHour)} WIB`,
        duration,
        total: Number(created.total_price ?? total),
        status: 'Pending',
        createdAt,
        expiresAt,
      }

      sessionStorage.setItem(PENDING_BOOKING_KEY, JSON.stringify(bookingPayload))
      navigate('/pembayaran', { state: { booking: bookingPayload } })
    } catch (err) {
      setApiError(err.message || 'Gagal membuat booking. Silakan pilih waktu lain.')
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <div className="min-h-screen bg-[#fafaf9] flex flex-col justify-between">
      <UserNavbar active="lapangan" />

      <main className="w-full px-6 lg:px-[120px] flex-1">
        <div className="max-w-[1200px] mx-auto w-full pt-8 pb-[187px] flex flex-col gap-8">
          <div className="flex flex-col gap-4 w-full">
            <div className="pb-1">
              <Link
                to={`/lapangan/${court.id}`}
                state={{ court }}
                className="inline-flex gap-2 items-center font-semibold text-[16px] leading-6 text-[#6b7280] hover:text-[#111827] transition-colors"
              >
                <img src={iconBack} alt="" className="size-5" />
                <span>Kembali ke Detail Lapangan</span>
              </Link>
            </div>
            <h1 className="font-bold text-[36px] leading-[44px] tracking-[-0.75px] text-[#111827]">
              Konfirmasi Booking
            </h1>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start w-full">
            <section className="lg:col-span-7 flex flex-col gap-6">
              {apiError && (
                <div
                  role="alert"
                  className="bg-[#fee2e2] border border-[#e5e7eb] p-[17px] flex gap-3 items-start w-full"
                >
                  <div className="pt-[2px] shrink-0">
                    <img src={iconAlert} alt="" className="size-[22px]" />
                  </div>
                  <div className="flex flex-col gap-[2px]">
                    <p className="font-semibold text-[16px] leading-6 text-[#991b1b]">
                      Booking tidak dapat diproses
                    </p>
                    <p className="text-[16px] leading-6 text-[#991b1b]">{apiError}</p>
                  </div>
                </div>
              )}

              {!apiError && outOfHours && (
                <div
                  role="alert"
                  className="bg-[#fee2e2] border border-[#e5e7eb] p-[17px] flex gap-3 items-start w-full"
                >
                  <div className="pt-[2px] shrink-0">
                    <img src={iconAlert} alt="" className="size-[22px]" />
                  </div>
                  <div className="flex flex-col gap-[2px]">
                    <p className="font-semibold text-[16px] leading-6 text-[#991b1b]">
                      Di luar jam operasional
                    </p>
                    <p className="text-[16px] leading-6 text-[#991b1b]">
                      Lapangan buka pukul {padHour(openHour)}–{padHour(closeHour)} WIB. Kurangi durasi atau pilih jam mulai lebih awal.
                    </p>
                  </div>
                </div>
              )}

              <div className="bg-white border border-[#e5e7eb] shadow-[0px_1px_1.5px_rgba(17,24,39,0.06),0px_1px_1px_rgba(17,24,39,0.04)] p-[25px] flex flex-col gap-6 w-full">
                <div className="border-b border-[#e5e7eb] pb-[17px] flex flex-col gap-1 w-full">
                  <h2 className="font-semibold text-[18px] leading-[26px] tracking-[-0.15px] text-[#111827]">
                    Atur Waktu Bermain
                  </h2>
                  <p className="text-[16px] leading-6 text-[#6b7280]">
                    Sesuaikan jam mulai dan lama sewa lapangan (maksimal 4 jam).
                  </p>
                </div>

                <div className="flex flex-col gap-2 w-full">
                  <label htmlFor="jam-mulai" className="font-semibold text-[16px] leading-6 text-[#111827]">
                    Jam Mulai
                  </label>
                  <div className="relative w-full">
                    <select
                      id="jam-mulai"
                      value={startHour}
                      onChange={(e) => {
                        setApiError('')
                        setStartHour(Number(e.target.value))
                      }}
                      className="appearance-none bg-white border border-[#e5e7eb] h-[48px] w-full px-4 pr-11 text-[16px] leading-6 text-[#111827] focus:outline-none focus:border-[#f59e0b] cursor-pointer"
                    >
                      {START_HOURS.map((h) => (
                        <option key={h} value={h}>
                          {padHour(h)} WIB
                        </option>
                      ))}
                    </select>
                    <img
                      src={iconChevron}
                      alt=""
                      className="size-6 absolute right-4 top-1/2 -translate-y-1/2 pointer-events-none"
                    />
                  </div>
                </div>

                <div className="flex flex-col gap-2 w-full">
                  <span className="font-semibold text-[16px] leading-6 text-[#111827]">
                    Durasi Sewa
                  </span>
                  <div className="bg-[#fafaf9] border border-[#e5e7eb] p-[9px] flex items-center justify-between w-full">
                    <button
                      type="button"
                      onClick={handleDecrease}
                      disabled={duration <= 1}
                      aria-label="Kurangi durasi"
                      className="bg-white border border-[#e5e7eb] hover:bg-[#f3f4f6] disabled:opacity-50 rounded-[8px] size-[48px] flex items-center justify-center cursor-pointer transition-colors"
                    >
                      <img src={iconMinus} alt="" className="size-5" />
                    </button>
                    <span className="font-semibold text-[20px] leading-[28px] tracking-[-0.25px] text-[#111827]">
                      {duration} jam
                    </span>
                    <button
                      type="button"
                      onClick={handleIncrease}
                      disabled={duration >= 4}
                      aria-label="Tambah durasi"
                      className="bg-white border border-[#e5e7eb] hover:bg-[#f3f4f6] disabled:opacity-50 rounded-[8px] size-[48px] flex items-center justify-center cursor-pointer transition-colors"
                    >
                      <img src={iconPlus} alt="" className="size-5" />
                    </button>
                  </div>
                  <p className="font-medium text-[14px] leading-5 text-[#6b7280]">
                    Pilih durasi antara 1 hingga 4 jam.
                  </p>
                </div>
              </div>
            </section>

            <aside className="lg:col-span-5 bg-white border border-[#e5e7eb] shadow-[0px_1px_1.5px_rgba(17,24,39,0.06),0px_1px_1px_rgba(17,24,39,0.04)] p-[25px] flex flex-col gap-6">
              <div className="flex gap-4 items-center w-full">
                <div className="border border-[#e5e7eb] rounded-[8px] h-[64px] w-[80px] overflow-hidden shrink-0">
                  <img
                    src={court.image || defaultFotoFutsalA1}
                    alt={`Lapangan ${court.name}`}
                    className="w-full h-full object-cover"
                  />
                </div>
                <div className="flex flex-col gap-1">
                  <div>
                    <span className="inline-flex bg-[#fef3c7] rounded-full px-[10px] py-[2px] font-semibold text-[12px] leading-4 tracking-[0.25px] text-[#92400e]">
                      {court.sport}
                    </span>
                  </div>
                  <h2 className="font-semibold text-[18px] leading-[26px] tracking-[-0.15px] text-[#111827]">
                    {court.name}
                  </h2>
                </div>
              </div>

              <div className="border-t border-[#e5e7eb] pt-[17px] flex flex-col gap-3 w-full">
                <div className="flex items-center justify-between w-full">
                  <span className="text-[16px] leading-6 text-[#6b7280]">Tanggal</span>
                  <span className="font-semibold text-[16px] leading-6 text-[#111827]">
                    {dateLabel}
                  </span>
                </div>
                <div className="flex items-center justify-between w-full">
                  <span className="text-[16px] leading-6 text-[#6b7280]">Jam</span>
                  <span className="font-semibold text-[16px] leading-6 text-[#111827]">
                    {padHour(startHour)}–{padHour(endHour)} WIB
                  </span>
                </div>
                <div className="flex items-center justify-between w-full">
                  <span className="text-[16px] leading-6 text-[#6b7280]">Tarif per jam</span>
                  <span className="font-semibold text-[16px] leading-6 text-[#111827]">
                    {formatRupiah(court.price)}
                  </span>
                </div>
                <div className="flex items-center justify-between w-full">
                  <span className="text-[16px] leading-6 text-[#6b7280]">Durasi</span>
                  <span className="font-semibold text-[16px] leading-6 text-[#111827]">
                    {duration} jam
                  </span>
                </div>
              </div>

              <div className="border-t border-[#e5e7eb] pt-[17px] flex flex-col gap-1 w-full">
                <div className="flex items-baseline justify-between w-full">
                  <span className="text-[16px] leading-6 text-[#6b7280]">Estimasi Total</span>
                  <span className="font-bold text-[28px] leading-[36px] tracking-[-0.5px] text-[#111827]">
                    {formatRupiah(total)}
                  </span>
                </div>
                <p className="font-medium text-[14px] leading-5 text-[#6b7280] text-right">
                  Harga final dihitung sistem
                </p>
              </div>

              <button
                type="button"
                onClick={handleContinue}
                disabled={outOfHours || submitting}
                className="bg-[#f59e0b] hover:bg-[#d97706] h-[48px] px-6 flex items-center justify-center w-full font-semibold text-[16px] leading-6 text-[#111827] cursor-pointer transition-colors disabled:bg-[#e5e7eb] disabled:text-[#9ca3af] disabled:cursor-not-allowed"
              >
                {submitting ? 'Membuat Booking...' : 'Lanjut ke Pembayaran'}
              </button>
            </aside>
          </div>
        </div>
      </main>

      <div className="pt-[48px]">
        <PelangganFooter />
      </div>
    </div>
  )
}