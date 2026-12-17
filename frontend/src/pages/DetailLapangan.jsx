import { useEffect, useMemo, useState } from 'react'
import { Link, useLocation, useNavigate, useParams } from 'react-router-dom'
import UserNavbar from '../components/UserNavbar'
import PelangganFooter from '../components/PelangganFooter'
import { apiRequest } from '../lib/api'
import iconBack from '../assets/DetailLapangan/back.svg'
import iconClock from '../assets/DetailLapangan/clock.svg'
import defaultFotoFutsalA1 from '../assets/DetailLapangan/futsal-a1.png'

const DAY_NAMES = ['Min', 'Sen', 'Sel', 'Rab', 'Kam', 'Jum', 'Sab']

function buildNext7Days() {
  const days = []
  const now = new Date()
  for (let i = 0; i < 7; i += 1) {
    const d = new Date(now)
    d.setDate(now.getDate() + i)
    const yyyy = d.getFullYear()
    const mm = String(d.getMonth() + 1).padStart(2, '0')
    const dd = String(d.getDate()).padStart(2, '0')
    days.push({
      key: `${yyyy}-${mm}-${dd}`,
      day: DAY_NAMES[d.getDay()],
      num: String(d.getDate()),
      full: d.toLocaleDateString('id-ID', {
        weekday: 'long',
        day: 'numeric',
        month: 'short',
        year: 'numeric',
      }),
      isToday: i === 0,
      isoDay: d.getDay() === 0 ? 7 : d.getDay(),
    })
  }
  return days
}

const formatRupiah = (n) => 'Rp' + (Number(n) || 0).toLocaleString('id-ID')
const padHour = (h) => `${String(h).padStart(2, '0')}.00`

export default function DetailLapangan() {
  const { id } = useParams()
  const location = useLocation()
  const navigate = useNavigate()

  const dates = useMemo(() => buildNext7Days(), [])
  const [court, setCourt] = useState(
    location.state?.court || {
      id: Number(id) || 1,
      name: 'Memuat...',
      sport: 'Olahraga',
      price: 120000,
      description: '',
      image: defaultFotoFutsalA1,
    }
  )
  const [operatingHours, setOperatingHours] = useState([])
  const [selectedDate, setSelectedDate] = useState(dates[0])
  const [selectedSlots, setSelectedSlots] = useState([])

  useEffect(() => {
    async function loadDetail() {
      try {
        const [fieldsRes, hoursRes] = await Promise.allSettled([
          apiRequest('/fields'),
          apiRequest('/operating-hours'),
        ])

        if (fieldsRes.status === 'fulfilled') {
          const list = Array.isArray(fieldsRes.value)
            ? fieldsRes.value
            : fieldsRes.value?.data || []
          const found = list.find((f) => String(f.id) === String(id))
          if (found) {
            setCourt((prev) => ({
              ...prev,
              id: found.id,
              name: found.name,
              sport: found.sport?.name || prev.sport,
              price: Number(found.price_per_hour ?? prev.price),
              description: found.description || prev.description,
              image: found.image_url || prev.image || defaultFotoFutsalA1,
            }))
          }
        }

        if (hoursRes.status === 'fulfilled') {
          const list = Array.isArray(hoursRes.value)
            ? hoursRes.value
            : hoursRes.value?.data || []
          const fieldHours = list.filter((h) => String(h.field_id) === String(id))
          setOperatingHours(fieldHours)

          const firstOpenDate = dates.find((d) => {
            const match = fieldHours.find((h) => Number(h.day_of_week) === d.isoDay)
            return !Boolean(match?.is_closed)
          })
          if (firstOpenDate) {
            setSelectedDate(firstOpenDate)
          }
        }
      } catch {
        // Gunakan state fallback
      }
    }

    loadDetail()
  }, [id, dates])

  const closedIsoDays = useMemo(() => {
    const set = new Set()
    operatingHours.forEach((h) => {
      if (Boolean(h.is_closed)) {
        set.add(Number(h.day_of_week))
      }
    })
    return set
  }, [operatingHours])

  const daySchedule = useMemo(() => {
    const match = operatingHours.find((h) => Number(h.day_of_week) === selectedDate.isoDay)
    if (!match) return { open: 8, close: 22, isClosed: false }
    if (Boolean(match.is_closed)) return { open: 8, close: 22, isClosed: true }
    const open = parseInt((match.open_time || '08:00').slice(0, 2), 10)
    const close = parseInt((match.close_time || '22:00').slice(0, 2), 10)
    return { open, close, isClosed: false }
  }, [operatingHours, selectedDate])

  const availableSlots = useMemo(() => {
    if (daySchedule.isClosed) return []
    const currentHour = new Date().getHours()
    const slots = []
    for (let h = daySchedule.open; h < daySchedule.close; h += 1) {
      const isPast = selectedDate.isToday && h <= currentHour
      slots.push({
        hour: h,
        label: padHour(h),
        disabled: isPast,
      })
    }
    return slots
  }, [daySchedule, selectedDate])

  useEffect(() => {
    const firstAvailable = availableSlots.find((s) => !s.disabled)
    setSelectedSlots(firstAvailable ? [firstAvailable.hour] : [])
  }, [selectedDate, availableSlots])

  const toggleSlot = (slot) => {
    if (slot.disabled) return
    setSelectedSlots((prev) => {
      if (prev.includes(slot.hour)) {
        return prev.length > 1 ? prev.filter((h) => h !== slot.hour) : prev
      }
      if (prev.length >= 4) return prev
      return [...prev, slot.hour].sort((a, b) => a - b)
    })
  }

  const total = selectedSlots.length * court.price

  const handleBookNow = () => {
    if (selectedSlots.length === 0 || daySchedule.isClosed) return
    const startHour = selectedSlots[0]
    const spanDuration = selectedSlots[selectedSlots.length - 1] - startHour + 1
    navigate('/booking', {
      state: {
        court,
        dateKey: selectedDate.key,
        date: selectedDate.full,
        startHour,
        duration: Math.min(4, Math.max(1, spanDuration)),
        openHour: daySchedule.open,
        closeHour: daySchedule.close,
      },
    })
  }

  return (
    <div className="min-h-screen bg-[#fafaf9] flex flex-col justify-between">
      <UserNavbar active="lapangan" />

      <main className="w-full px-6 lg:px-[120px] flex-1">
        <div className="max-w-[1200px] mx-auto w-full pt-8 pb-[34px] flex flex-col gap-6">
          <div className="pb-1">
            <Link
              to="/lapangan"
              className="inline-flex gap-2 items-center font-semibold text-[16px] leading-6 text-[#6b7280] hover:text-[#111827] transition-colors"
            >
              <img src={iconBack} alt="" className="size-5" />
              <span>Kembali ke Daftar Lapangan</span>
            </Link>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start w-full">
            <section className="lg:col-span-7 flex flex-col gap-6">
              <div className="aspect-[16/10] bg-[#f3f4f6] border border-[#e5e7eb] shadow-[0px_1px_3px_0px_rgba(17,24,39,0.06),0px_1px_2px_0px_rgba(17,24,39,0.04)] overflow-hidden w-full">
                <img
                  src={court.image || defaultFotoFutsalA1}
                  alt={`Lapangan ${court.name} Jaguar Space`}
                  className="w-full h-full object-cover"
                />
              </div>

              <div className="flex flex-col gap-4">
                <div>
                  <span className="inline-flex bg-[#fef3c7] rounded-full px-3 py-1 font-semibold text-[12px] leading-4 tracking-[0.25px] text-[#92400e]">
                    {court.sport}
                  </span>
                </div>

                <h1 className="font-bold text-[36px] leading-[44px] tracking-[-0.75px] text-[#111827]">
                  {court.name}
                </h1>

                <p className="text-[16px] leading-6 text-[#6b7280] max-w-[656px]">
                  {court.description ||
                    'Lapangan olahraga standar turnamen di Jaguar Space dengan pencahayaan LED merata, permukaan berkualitas tinggi, serta sirkulasi udara nyaman untuk permainan intens.'}
                </p>

                <div className="bg-white border border-[#e5e7eb] p-[17px] flex gap-4 items-center w-full">
                  <div className="bg-[#fef3c7] rounded-[8px] size-[40px] flex items-center justify-center shrink-0">
                    <img src={iconClock} alt="" className="size-[22px]" />
                  </div>
                  <div className="flex flex-col">
                    <span className="font-medium text-[14px] leading-5 text-[#6b7280]">
                      Jam Operasional Hari Ini
                    </span>
                    <span className="font-semibold text-[18px] leading-[26px] tracking-[-0.15px] text-[#111827]">
                      {daySchedule.isClosed
                        ? 'Tutup pada hari ini'
                        : `${padHour(daySchedule.open)}–${padHour(daySchedule.close)} WIB`}
                    </span>
                  </div>
                </div>
              </div>
            </section>

            <aside className="lg:col-span-5 bg-white border border-[#e5e7eb] shadow-[0px_1px_1.5px_rgba(17,24,39,0.06),0px_1px_1px_rgba(17,24,39,0.04)] p-4 sm:p-[25px] flex flex-col gap-6">
              <div className="border-b border-[#e5e7eb] pb-4 flex items-baseline justify-between w-full">
                <span className="text-[16px] leading-6 text-[#6b7280]">Tarif Sewa</span>
                <p className="flex items-baseline gap-1">
                  <span className="font-bold text-[28px] leading-[36px] tracking-[-0.5px] text-[#111827]">
                    {formatRupiah(court.price)}
                  </span>
                  <span className="text-[16px] leading-6 text-[#6b7280]">/jam</span>
                </p>
              </div>

              <div className="flex flex-col gap-3 w-full">
                <div className="flex items-center justify-between w-full">
                  <h2 className="font-semibold text-[18px] leading-[26px] tracking-[-0.15px] text-[#111827]">
                    Pilih Tanggal
                  </h2>
                  <span className="font-medium text-[14px] leading-5 text-[#6b7280]">
                    {selectedDate.full}
                  </span>
                </div>

                <div className="grid grid-cols-7 gap-[6px] w-full" role="radiogroup" aria-label="Pilih tanggal main">
                  {dates.map((d) => {
                    const isDayClosed = closedIsoDays.has(d.isoDay)
                    const active = !isDayClosed && selectedDate.key === d.key
                    return (
                      <button
                        key={d.key}
                        type="button"
                        role="radio"
                        aria-checked={active}
                        disabled={isDayClosed}
                        onClick={() => {
                          if (!isDayClosed) setSelectedDate(d)
                        }}
                        className={`flex flex-col items-center justify-center py-[11px] rounded-[8px] border transition-colors ${
                          isDayClosed
                            ? 'bg-[#f3f4f6] border-[#e5e7eb] text-[#9ca3af] cursor-not-allowed opacity-70'
                            : active
                              ? 'bg-[#f59e0b] border-[#f59e0b] cursor-pointer'
                              : 'bg-white border-[#e5e7eb] hover:border-[#f59e0b] cursor-pointer'
                        }`}
                      >
                        <span
                          className={`font-semibold text-[12px] leading-4 tracking-[0.25px] ${
                            isDayClosed
                              ? 'text-[#9ca3af]'
                              : active
                                ? 'text-[#111827]'
                                : 'text-[#6b7280]'
                          }`}
                        >
                          {d.day}
                        </span>
                        <span
                          className={`font-semibold text-[16px] leading-6 ${
                            isDayClosed ? 'text-[#9ca3af] line-through' : 'text-[#111827]'
                          }`}
                        >
                          {d.num}
                        </span>
                        {isDayClosed && (
                          <span className="text-[10px] leading-3 font-medium text-[#9ca3af]">
                            Libur
                          </span>
                        )}
                      </button>
                    )
                  })}
                </div>
              </div>

              <div className="flex flex-col gap-3 w-full">
                <div className="flex items-center justify-between w-full">
                  <h2 className="font-semibold text-[18px] leading-[26px] tracking-[-0.15px] text-[#111827]">
                    Pilih Jam Main
                  </h2>
                  <span className="font-medium text-[14px] leading-5 text-[#6b7280]">
                    Maks. 4 jam
                  </span>
                </div>

                <div className="bg-[#fafaf9] border border-[#e5e7eb] rounded-[8px] px-[13px] py-[9px] flex flex-wrap gap-4 items-center w-full">
                  <div className="flex gap-2 items-center">
                    <span className="bg-white border-2 border-[#f59e0b] rounded-full size-[14px]" />
                    <span className="font-medium text-[14px] leading-5 text-[#6b7280]">Tersedia</span>
                  </div>
                  <div className="flex gap-2 items-center">
                    <span className="bg-[#f3f4f6] border border-[#d1d5db] rounded-full size-[14px]" />
                    <span className="font-medium text-[14px] leading-5 text-[#6b7280]">Lewat / Tutup</span>
                  </div>
                  <div className="flex gap-2 items-center">
                    <span className="bg-[#f59e0b] border border-[#f59e0b] rounded-full size-[14px]" />
                    <span className="font-medium text-[14px] leading-5 text-[#6b7280]">Terpilih</span>
                  </div>
                </div>

                {daySchedule.isClosed ? (
                  <p className="text-[14px] text-[#991b1b] bg-[#fee2e2] p-3">
                    Lapangan tutup pada tanggal ini. Silakan pilih tanggal lain.
                  </p>
                ) : (
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-[10px] w-full">
                    {availableSlots.map((slot) => {
                      const isSelected = selectedSlots.includes(slot.hour)
                      if (slot.disabled) {
                        return (
                          <div
                            key={slot.hour}
                            className="bg-[#f3f4f6] border border-[#e5e7eb] rounded-[8px] h-[44px] flex items-center justify-center font-semibold text-[16px] leading-6 text-[#9ca3af] line-through select-none"
                          >
                            {slot.label}
                          </div>
                        )
                      }
                      return (
                        <button
                          key={slot.hour}
                          type="button"
                          onClick={() => toggleSlot(slot)}
                          className={`h-[44px] rounded-[8px] border-2 border-[#f59e0b] flex items-center justify-center font-semibold text-[16px] leading-6 text-[#111827] cursor-pointer transition-colors ${
                            isSelected ? 'bg-[#f59e0b]' : 'bg-white hover:bg-[#fef3c7]'
                          }`}
                        >
                          {slot.label}
                        </button>
                      )
                    })}
                  </div>
                )}
              </div>

              <div className="border-t border-[#e5e7eb] pt-[17px] flex flex-col gap-4 w-full">
                <div className="flex items-center justify-between w-full">
                  <span className="text-[16px] leading-6 text-[#6b7280]">
                    {selectedSlots.length} slot ({selectedSlots.map(padHour).join(', ')})
                  </span>
                  <span className="font-semibold text-[20px] leading-[28px] tracking-[-0.25px] text-[#111827]">
                    {formatRupiah(total)}
                  </span>
                </div>

                <button
                  type="button"
                  onClick={handleBookNow}
                  disabled={selectedSlots.length === 0 || daySchedule.isClosed}
                  className="bg-[#f59e0b] hover:bg-[#d97706] disabled:bg-[#e5e7eb] disabled:text-[#9ca3af] h-[48px] px-6 flex items-center justify-center w-full font-semibold text-[16px] leading-6 text-[#111827] cursor-pointer transition-colors"
                >
                  Pesan Sekarang
                </button>
              </div>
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