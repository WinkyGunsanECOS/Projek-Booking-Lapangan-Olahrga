import { useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import UserNavbar from '../components/UserNavbar'
import PelangganFooter from '../components/PelangganFooter'
import iconSearch from '../assets/DaftarLapangan/search.svg'
import iconCheck from '../assets/DaftarLapangan/check.svg'
import imgFutsalA1 from '../assets/DaftarLapangan/futsal-a1.png'
import imgBadmintonB1 from '../assets/DaftarLapangan/badminton-b1.png'
import imgTenisC1 from '../assets/DaftarLapangan/tenis-c1.png'
import imgPadelD1 from '../assets/DaftarLapangan/padel-d1.png'
import imgBasketE1 from '../assets/DaftarLapangan/basket-e1.png'
import imgFutsalA2 from '../assets/DaftarLapangan/futsal-a2.png'
import imgBadmintonB2 from '../assets/DaftarLapangan/badminton-b2.png'
import imgPadelD2 from '../assets/DaftarLapangan/padel-d2.png'
import imgTenisC2 from '../assets/DaftarLapangan/tenis-c2.png'

const SPORT_OPTIONS = [
  { key: 'Semua', label: 'Semua', count: 17 },
  { key: 'Futsal', label: 'Futsal', count: 3 },
  { key: 'Badminton', label: 'Badminton', count: 4 },
  { key: 'Tenis Lapangan', label: 'Tenis Lapangan', count: 3 },
  { key: 'Padel', label: 'Padel', count: 4 },
  { key: 'Basket', label: 'Basket', count: 3 },
]

const COURTS = [
  { id: 1, name: 'Futsal A1', sport: 'Futsal', price: 120000, image: imgFutsalA1 },
  { id: 2, name: 'Badminton B1', sport: 'Badminton', price: 60000, image: imgBadmintonB1 },
  { id: 3, name: 'Tenis C1', sport: 'Tenis Lapangan', price: 100000, image: imgTenisC1 },
  { id: 4, name: 'Padel D1', sport: 'Padel', price: 180000, image: imgPadelD1 },
  { id: 5, name: 'Basket E1', sport: 'Basket', price: 150000, image: imgBasketE1 },
  { id: 6, name: 'Futsal A2', sport: 'Futsal', price: 120000, image: imgFutsalA2 },
  { id: 7, name: 'Badminton B2', sport: 'Badminton', price: 60000, image: imgBadmintonB2 },
  { id: 8, name: 'Padel D2', sport: 'Padel', price: 180000, image: imgPadelD2 },
  { id: 9, name: 'Tenis C2', sport: 'Tenis Lapangan', price: 100000, image: imgTenisC2 },
]

const formatRupiah = (n) => 'Rp' + n.toLocaleString('id-ID')

export default function DaftarLapangan() {
  const [searchParams] = useSearchParams()
  const initialSport = SPORT_OPTIONS.some((s) => s.key === searchParams.get('olahraga'))
    ? searchParams.get('olahraga')
    : 'Semua'

  const [query, setQuery] = useState('')
  const [selectedSport, setSelectedSport] = useState(initialSport)
  const [maxPrice, setMaxPrice] = useState(180000)

  const handleReset = () => {
    setQuery('')
    setSelectedSport('Semua')
    setMaxPrice(180000)
  }

  const filtered = COURTS.filter((court) => {
    const matchSport = selectedSport === 'Semua' || court.sport === selectedSport
    const matchPrice = court.price <= maxPrice
    const q = query.trim().toLowerCase()
    const matchQuery =
      !q ||
      court.name.toLowerCase().includes(q) ||
      court.sport.toLowerCase().includes(q)
    return matchSport && matchPrice && matchQuery
  })

  const sliderPercent = ((maxPrice - 60000) / (180000 - 60000)) * 100

  return (
    <div className="min-h-screen bg-[#fafaf9] flex flex-col justify-between">
      <UserNavbar active="lapangan" />

      <main className="w-full px-[120px] flex-1">
        <div className="max-w-[1200px] mx-auto w-full px-6 py-[48px] flex flex-col gap-8">
          <div className="flex flex-wrap items-end justify-between gap-4 w-full">
            <div className="flex flex-col gap-2">
              <h1 className="font-bold text-[36px] leading-[44px] tracking-[-0.75px] text-[#111827]">
                Pilih Lapangan
              </h1>
              <p className="text-[16px] leading-6 text-[#6b7280]">
                Pesan lapangan olahraga favorit Anda di Jaguar Arena. Buka setiap hari pukul 08.00–22.00 WIB.
              </p>
            </div>
            <div className="flex gap-2 items-center">
              <span className="bg-[#f59e0b] rounded-full size-[10px] shrink-0" />
              <span className="text-[16px] leading-6 text-[#6b7280]">
                Menampilkan {filtered.length} lapangan
              </span>
            </div>
          </div>

          <div className="flex gap-8 items-start w-full">
            <aside className="bg-white border border-[#e5e7eb] shadow-[0px_1px_1.5px_rgba(17,24,39,0.06),0px_1px_1px_rgba(17,24,39,0.04)] flex flex-col gap-6 p-[25px] shrink-0 w-[280px]">
              <div className="border-b border-[#e5e7eb] pb-[13px] flex items-center justify-between w-full">
                <h2 className="font-semibold text-[18px] leading-[26px] tracking-[-0.15px] text-[#111827]">
                  Filter
                </h2>
                <button
                  type="button"
                  onClick={handleReset}
                  className="font-medium text-[14px] leading-5 text-[#6b7280] hover:text-[#111827] cursor-pointer"
                >
                  Reset
                </button>
              </div>

              <label className="flex flex-col gap-2 w-full">
                <span className="font-semibold text-[16px] leading-6 text-[#111827]">
                  Cari Lapangan
                </span>
                <div className="relative w-full">
                  <img
                    src={iconSearch}
                    alt=""
                    className="absolute left-[14px] top-[14px] size-[20px] pointer-events-none"
                  />
                  <input
                    type="text"
                    value={query}
                    onChange={(e) => setQuery(e.target.value)}
                    placeholder="Cari nama lapangan..."
                    className="bg-white border border-[#e5e7eb] h-[48px] w-full pl-[44px] pr-4 text-[16px] text-[#111827] placeholder:text-[#6b7280] focus:outline-none focus:border-[#f59e0b]"
                  />
                </div>
              </label>

              <fieldset className="flex flex-col gap-2 w-full">
                <legend className="font-semibold text-[16px] leading-6 text-[#111827] pb-2">
                  Jenis Olahraga
                </legend>
                <div className="flex flex-col gap-2 w-full">
                  {SPORT_OPTIONS.map((opt) => {
                    const active = selectedSport === opt.key
                    return (
                      <button
                        key={opt.key}
                        type="button"
                        onClick={() => setSelectedSport(opt.key)}
                        className={`flex items-center justify-between px-3 py-[10px] rounded-[8px] w-full cursor-pointer transition-colors ${
                          active ? 'bg-[#fef3c7]' : 'hover:bg-[#fafaf9]'
                        }`}
                      >
                        <span className="flex gap-3 items-center">
                          {active ? (
                            <span className="bg-[#111827] rounded-full size-[18px] flex items-center justify-center shrink-0">
                              <img src={iconCheck} alt="" className="size-[16px]" />
                            </span>
                          ) : (
                            <span className="bg-white border border-[#d1d5db] rounded-full size-[16px] shrink-0" />
                          )}
                          <span
                            className={`text-[16px] leading-6 ${
                              active ? 'font-medium text-[#92400e]' : 'font-normal text-[#111827]'
                            }`}
                          >
                            {opt.label}
                          </span>
                        </span>
                        <span
                          className={`font-semibold text-[12px] leading-4 tracking-[0.25px] ${
                            active ? 'text-[#92400e]' : 'text-[#6b7280]'
                          }`}
                        >
                          {opt.count}
                        </span>
                      </button>
                    )
                  })}
                </div>
              </fieldset>

              <div className="border-t border-[#e5e7eb] pt-4 flex flex-col gap-3 w-full">
                <div className="flex items-center justify-between w-full">
                  <label htmlFor="max-price" className="font-semibold text-[16px] leading-6 text-[#111827]">
                    Maks. Tarif/Jam
                  </label>
                  <span className="font-semibold text-[16px] leading-6 text-[#111827]">
                    {formatRupiah(maxPrice)}
                  </span>
                </div>

                <div className="relative h-5 flex items-center w-full">
                  <div className="bg-[#e5e7eb] h-[6px] rounded-full w-full relative">
                    <div
                      className="bg-[#f59e0b] h-full rounded-full"
                      style={{ width: `${sliderPercent}%` }}
                    />
                  </div>
                  <div
                    className="bg-[#f59e0b] border-2 border-[#111827] rounded-full size-[20px] absolute top-1/2 -translate-y-1/2 -translate-x-1/2 pointer-events-none"
                    style={{ left: `${sliderPercent}%` }}
                  />
                  <input
                    id="max-price"
                    type="range"
                    min={60000}
                    max={180000}
                    step={10000}
                    value={maxPrice}
                    onChange={(e) => setMaxPrice(Number(e.target.value))}
                    className="absolute inset-0 w-full opacity-0 cursor-pointer"
                  />
                </div>

                <div className="flex items-center justify-between font-medium text-[14px] leading-5 text-[#6b7280]">
                  <span>Rp60.000</span>
                  <span>Rp180.000</span>
                </div>
              </div>
            </aside>

            <section className="flex-1 min-w-0">
              {filtered.length === 0 ? (
                <div className="bg-white border border-[#e5e7eb] p-12 text-center flex flex-col items-center gap-3">
                  <p className="font-semibold text-[18px] text-[#111827]">
                    Tidak ada lapangan yang sesuai
                  </p>
                  <p className="text-[16px] text-[#6b7280]">
                    Coba ubah kata kunci pencarian, jenis olahraga, atau batas tarif maksimal.
                  </p>
                  <button
                    type="button"
                    onClick={handleReset}
                    className="mt-2 bg-[#f59e0b] hover:bg-[#d97706] px-5 h-[44px] font-semibold text-[16px] text-[#111827] cursor-pointer"
                  >
                    Reset Filter
                  </button>
                </div>
              ) : (
                <div className="grid grid-cols-3 gap-6 w-full">
                  {filtered.map((court) => (
                    <article
                      key={court.id}
                      className="bg-white border border-[#e5e7eb] shadow-[0px_1px_3px_0px_rgba(17,24,39,0.06),0px_1px_2px_0px_rgba(17,24,39,0.04)] flex flex-col justify-between overflow-hidden"
                    >
                      <div className="flex flex-col">
                        <div className="aspect-[16/10] bg-[#f3f4f6] overflow-hidden w-full">
                          <img
                            src={court.image}
                            alt={`Lapangan ${court.name}`}
                            className="w-full h-full object-cover"
                          />
                        </div>
                        <div className="p-6 flex flex-col gap-2">
                          <div>
                            <span className="inline-flex bg-[#fef3c7] rounded-full px-3 py-1 font-semibold text-[12px] leading-4 tracking-[0.25px] text-[#92400e]">
                              {court.sport}
                            </span>
                          </div>
                          <h3 className="font-semibold text-[18px] leading-[26px] tracking-[-0.15px] text-[#111827]">
                            {court.name}
                          </h3>
                          <p className="pt-1 flex items-baseline gap-1">
                            <span className="font-semibold text-[20px] leading-[28px] tracking-[-0.25px] text-[#111827]">
                              {formatRupiah(court.price)}
                            </span>
                            <span className="text-[16px] leading-6 text-[#6b7280]">/jam</span>
                          </p>
                        </div>
                      </div>

                      <div className="px-6 pb-6">
                        <Link
                          to={`/lapangan/${court.id}`}
                          state={{ court }}
                          className="bg-[#f59e0b] hover:bg-[#d97706] h-[48px] px-6 flex items-center justify-center w-full font-semibold text-[16px] leading-6 text-[#111827] transition-colors"
                        >
                          Lihat Jadwal
                        </Link>
                      </div>
                    </article>
                  ))}
                </div>
              )}
            </section>
          </div>
        </div>
      </main>

      <div className="pt-[48px]">
        <PelangganFooter />
      </div>
    </div>
  )
}
