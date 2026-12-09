import { useState } from 'react'
import { Link, useLocation, useNavigate, useParams } from 'react-router-dom'
import UserNavbar from '../components/UserNavbar'
import PelangganFooter from '../components/PelangganFooter'
import iconBack from '../assets/DetailLapangan/back.svg'
import iconClock from '../assets/DetailLapangan/clock.svg'
import defaultFotoFutsalA1 from '../assets/DetailLapangan/futsal-a1.png'

const DATES = [
  { key: '2026-12-02', day: 'Rab', num: '2', full: 'Rabu, 2 Des 2026' },
  { key: '2026-12-03', day: 'Kam', num: '3', full: 'Kamis, 3 Des 2026' },
  { key: '2026-12-04', day: 'Jum', num: '4', full: 'Jumat, 4 Des 2026' },
  { key: '2026-12-05', day: 'Sab', num: '5', full: 'Sabtu, 5 Des 2026' },
  { key: '2026-12-06', day: 'Min', num: '6', full: 'Minggu, 6 Des 2026' },
  { key: '2026-12-07', day: 'Sen', num: '7', full: 'Senin, 7 Des 2026' },
  { key: '2026-12-08', day: 'Sel', num: '8', full: 'Selasa, 8 Des 2026' },
]

const ALL_SLOTS = [
  '08.00', '09.00', '10.00', '11.00',
  '12.00', '13.00', '14.00', '15.00',
  '16.00', '17.00', '18.00', '19.00',
  '20.00', '21.00',
]

const BOOKED_SLOTS = new Set(['10.00', '11.00', '15.00', '17.00', '18.00'])

const formatRupiah = (n) => 'Rp' + n.toLocaleString('id-ID')

export default function DetailLapangan() {
  const { id } = useParams()
  const location = useLocation()
  const navigate = useNavigate()

  const court = location.state?.court || {
    id: id || 1,
    name: 'Futsal A1',
    sport: 'Futsal',
    price: 120000,
    image: defaultFotoFutsalA1,
  }

  const [selectedDate, setSelectedDate] = useState(DATES[0])
  const [selectedSlots, setSelectedSlots] = useState(['19.00'])

  const toggleSlot = (slot) => {
    if (BOOKED_SLOTS.has(slot)) return
    setSelectedSlots((prev) => {
      if (prev.includes(slot)) {
        return prev.length > 1 ? prev.filter((s) => s !== slot) : prev
      }
      if (prev.length >= 4) return prev
      return [...prev, slot].sort()
    })
  }

  const total = selectedSlots.length * court.price

  const handleBookNow = () => {
    const startHour = parseInt(selectedSlots[0].split('.')[0], 10)
    navigate('/booking', {
      state: {
        court,
        date: selectedDate.full,
        startHour,
        duration: selectedSlots.length,
      },
    })
  }

  return (
    <div className="min-h-screen bg-[#fafaf9] flex flex-col justify-between">
      <UserNavbar active="lapangan" />

      <main className="w-full px-[120px] flex-1">
        <div className="max-w-[1200px] mx-auto w-full px-6 pt-8 pb-[34px] flex flex-col gap-6">
          <div className="pb-1">
            <Link
              to="/lapangan"
              className="inline-flex gap-2 items-center font-semibold text-[16px] leading-6 text-[#6b7280] hover:text-[#111827] transition-colors"
            >
              <img src={iconBack} alt="" className="size-5" />
              <span>Kembali ke Daftar Lapangan</span>
            </Link>
          </div>

          <div className="grid grid-cols-12 gap-8 items-start w-full">
            <section className="col-span-7 flex flex-col gap-6">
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
                  Lapangan futsal indoor berstandar turnamen dengan rumput sintetis empuk dan daya
                  cengkeram optimal. Dilengkapi pencahayaan LED merata tanpa silau, jaring pengaman
                  penuh, serta sirkulasi udara yang nyaman untuk permainan intens.
                </p>

                <div className="bg-white border border-[#e5e7eb] p-[17px] flex gap-4 items-center w-full">
                  <div className="bg-[#fef3c7] rounded-[8px] size-[40px] flex items-center justify-center shrink-0">
                    <img src={iconClock} alt="" className="size-[22px]" />
                  </div>
                  <div className="flex flex-col">
                    <span className="font-medium text-[14px] leading-5 text-[#6b7280]">
                      Jam Operasional
                    </span>
                    <span className="font-semibold text-[18px] leading-[26px] tracking-[-0.15px] text-[#111827]">
                      Setiap Hari, 08.00–22.00 WIB
                    </span>
                  </div>
                </div>
              </div>
            </section>

            <aside className="col-span-5 bg-white border border-[#e5e7eb] shadow-[0px_1px_1.5px_rgba(17,24,39,0.06),0px_1px_1px_rgba(17,24,39,0.04)] p-[25px] flex flex-col gap-6">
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
                  {DATES.map((d) => {
                    const active = selectedDate.key === d.key
                    return (
                      <button
                        key={d.key}
                        type="button"
                        role="radio"
                        aria-checked={active}
                        onClick={() => setSelectedDate(d)}
                        className={`flex flex-col items-center justify-center py-[11px] rounded-[8px] border cursor-pointer transition-colors ${
                          active
                            ? 'bg-[#f59e0b] border-[#f59e0b]'
                            : 'bg-white border-[#e5e7eb] hover:border-[#f59e0b]'
                        }`}
                      >
                        <span
                          className={`font-semibold text-[12px] leading-4 tracking-[0.25px] ${
                            active ? 'text-[#111827]' : 'text-[#6b7280]'
                          }`}
                        >
                          {d.day}
                        </span>
                        <span className="font-semibold text-[16px] leading-6 text-[#111827]">
                          {d.num}
                        </span>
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
                    Durasi 1 jam/slot
                  </span>
                </div>

                <div className="bg-[#fafaf9] border border-[#e5e7eb] rounded-[8px] px-[13px] py-[9px] flex flex-wrap gap-4 items-center w-full">
                  <div className="flex gap-2 items-center">
                    <span className="bg-white border-2 border-[#f59e0b] rounded-full size-[14px]" />
                    <span className="font-medium text-[14px] leading-5 text-[#6b7280]">Tersedia</span>
                  </div>
                  <div className="flex gap-2 items-center">
                    <span className="bg-[#f3f4f6] border border-[#d1d5db] rounded-full size-[14px]" />
                    <span className="font-medium text-[14px] leading-5 text-[#6b7280]">Terisi</span>
                  </div>
                  <div className="flex gap-2 items-center">
                    <span className="bg-[#f59e0b] border border-[#f59e0b] rounded-full size-[14px]" />
                    <span className="font-medium text-[14px] leading-5 text-[#6b7280]">Terpilih</span>
                  </div>
                </div>

                <div className="grid grid-cols-4 gap-[10px] w-full">
                  {ALL_SLOTS.map((slot) => {
                    const isBooked = BOOKED_SLOTS.has(slot)
                    const isSelected = selectedSlots.includes(slot)
                    if (isBooked) {
                      return (
                        <div
                          key={slot}
                          className="bg-[#f3f4f6] border border-[#e5e7eb] rounded-[8px] h-[44px] flex items-center justify-center font-semibold text-[16px] leading-6 text-[#4b5563] line-through select-none"
                        >
                          {slot}
                        </div>
                      )
                    }
                    return (
                      <button
                        key={slot}
                        type="button"
                        onClick={() => toggleSlot(slot)}
                        className={`h-[44px] rounded-[8px] border-2 border-[#f59e0b] flex items-center justify-center font-semibold text-[16px] leading-6 text-[#111827] cursor-pointer transition-colors ${
                          isSelected ? 'bg-[#f59e0b]' : 'bg-white hover:bg-[#fef3c7]'
                        }`}
                      >
                        {slot}
                      </button>
                    )
                  })}
                </div>
              </div>

              <div className="border-t border-[#e5e7eb] pt-[17px] flex flex-col gap-4 w-full">
                <div className="flex items-center justify-between w-full">
                  <span className="text-[16px] leading-6 text-[#6b7280]">
                    {selectedSlots.length} slot ({selectedSlots.join(', ')})
                  </span>
                  <span className="font-semibold text-[20px] leading-[28px] tracking-[-0.25px] text-[#111827]">
                    {formatRupiah(total)}
                  </span>
                </div>

                <button
                  type="button"
                  onClick={handleBookNow}
                  className="bg-[#f59e0b] hover:bg-[#d97706] h-[48px] px-6 flex items-center justify-center w-full font-semibold text-[16px] leading-6 text-[#111827] cursor-pointer transition-colors"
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
