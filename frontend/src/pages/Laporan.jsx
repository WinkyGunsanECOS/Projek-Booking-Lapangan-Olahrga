import { useState } from 'react'
import AdminSidebar from '../components/AdminSidebar'
import iconAvg from '../assets/Laporan/icon-avg.svg'
import gridLine from '../assets/Laporan/grid-line.svg'
import axisLine from '../assets/Laporan/axis-line.svg'
import bar1 from '../assets/Laporan/bar-1.svg'
import bar2 from '../assets/Laporan/bar-2.svg'
import bar3 from '../assets/Laporan/bar-3.svg'
import bar4 from '../assets/Laporan/bar-4.svg'
import bar5 from '../assets/Laporan/bar-5.svg'
import donutSvg from '../assets/Laporan/donut.svg'
import iconExport from '../assets/Laporan/icon-export.svg'

const PERIOD_DATA = {
  'Hari Ini': {
    revenue: 'Rp2.880.000',
    revDelta: '+6%',
    bookings: '24',
    bookDelta: '+4%',
    avg: 'Rp120.000',
    donutTotal: 'Rp2,9 jt',
  },
  '7 Hari': {
    revenue: 'Rp12.480.000',
    revDelta: '+9%',
    bookings: '72',
    bookDelta: '+5%',
    avg: 'Rp173.333',
    donutTotal: 'Rp12,5 jt',
  },
  'Bulan Ini': {
    revenue: 'Rp48.600.000',
    revDelta: '+12%',
    bookings: '248',
    bookDelta: '+8%',
    avg: 'Rp195.968',
    donutTotal: 'Rp48,6 jt',
  },
  Kustom: {
    revenue: 'Rp94.200.000',
    revDelta: '+15%',
    bookings: '482',
    bookDelta: '+11%',
    avg: 'Rp195.436',
    donutTotal: 'Rp94,2 jt',
  },
}

const DONUT_LEGEND = [
  { name: 'Futsal', pct: '34%', color: 'bg-[#f59e0b]' },
  { name: 'Padel', pct: '24%', color: 'bg-[#111827]' },
  { name: 'Basket', pct: '18%', color: 'bg-[#166534]' },
  { name: 'Tenis Lapangan', pct: '14%', color: 'bg-[#1e40af]' },
  { name: 'Badminton', pct: '10%', color: 'bg-[#d1d5db]' },
]

const REVENUE_ROWS = [
  {
    court: 'Futsal A1',
    sport: 'Futsal',
    bookings: 62,
    hours: '104 jam',
    total: 'Rp12.480.000',
    share: '25,7%',
  },
  {
    court: 'Padel D1',
    sport: 'Padel',
    bookings: 48,
    hours: '62 jam',
    total: 'Rp11.160.000',
    share: '23,0%',
  },
  {
    court: 'Basket E1',
    sport: 'Basket',
    bookings: 40,
    hours: '64 jam',
    total: 'Rp9.600.000',
    share: '19,8%',
  },
  {
    court: 'Tenis C1',
    sport: 'Tenis Lapangan',
    bookings: 46,
    hours: '82 jam',
    total: 'Rp8.200.000',
    share: '16,9%',
  },
  {
    court: 'Badminton B1',
    sport: 'Badminton',
    bookings: 52,
    hours: '119 jam',
    total: 'Rp7.160.000',
    share: '14,6%',
  },
]

const BAR_ITEMS = [
  { label: 'Futsal A1', val: '12,4 jt', img: bar1, inset: 'inset-[24.4%_75.36%_16%_14.64%]', valTop: '17%', labelLeft: '14.5%', valLeft: '16.5%' },
  { label: 'Padel D1', val: '11,2 jt', img: bar2, inset: 'inset-[30.4%_58.57%_16%_31.43%]', valTop: '23%', labelLeft: '31.5%', valLeft: '33.5%' },
  { label: 'Basket E1', val: '9,6 jt', img: bar3, inset: 'inset-[38%_41.79%_16%_48.21%]', valTop: '30.6%', labelLeft: '48.2%', valLeft: '50.5%' },
  { label: 'Tenis C1', val: '8,2 jt', img: bar4, inset: 'inset-[44.8%_25%_16%_65%]', valTop: '37.4%', labelLeft: '65.3%', valLeft: '67.3%' },
  { label: 'Badminton B1', val: '7,2 jt', img: bar5, inset: 'inset-[49.6%_8.21%_16%_81.79%]', valTop: '42.2%', labelLeft: '79.5%', valLeft: '84.2%' },
]

export default function Laporan() {
  const [period, setPeriod] = useState('Bulan Ini')
  const summary = PERIOD_DATA[period]

  const handleExportCsv = () => {
    const headers = ['Lapangan', 'Jenis Olahraga', 'Jumlah Booking', 'Jam Terpakai', 'Total Pendapatan', 'Kontribusi']
    const lines = [
      headers.join(','),
      ...REVENUE_ROWS.map((r) =>
        [r.court, r.sport, r.bookings, r.hours, `"${r.total}"`, `"${r.share}"`].join(','),
      ),
    ]
    const blob = new Blob([lines.join('\n')], { type: 'text/csv;charset=utf-8;' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `laporan-jaguar-arena-${period.toLowerCase().replace(/\s+/g, '-')}.csv`
    a.click()
    URL.revokeObjectURL(url)
  }

  return (
    <div className="min-h-screen bg-[#fafaf9] flex w-full">
      <AdminSidebar active="laporan" />

      <main className="flex-1 min-w-0 p-8 flex flex-col gap-6">
        <div className="flex flex-wrap items-center justify-between gap-4 w-full">
          <div className="flex flex-col gap-1">
            <h1 className="font-bold text-[36px] leading-[44px] tracking-[-0.75px] text-[#111827]">
              Laporan
            </h1>
            <p className="text-[16px] leading-6 text-[#6b7280]">
              Ringkasan pendapatan, performa lapangan, dan statistik booking.
            </p>
          </div>

          <div
            className="bg-white border border-[#e5e7eb] flex flex-wrap gap-[6px] items-center p-[5px]"
            role="tablist"
            aria-label="Pilih periode laporan"
          >
            {Object.keys(PERIOD_DATA).map((tab) => {
              const active = period === tab
              return (
                <button
                  key={tab}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => setPeriod(tab)}
                  className={`h-[40px] px-4 rounded-[8px] font-medium text-[14px] leading-5 cursor-pointer transition-colors ${
                    active ? 'bg-[#111827] text-white' : 'text-[#6b7280] hover:text-[#111827]'
                  }`}
                >
                  {tab}
                </button>
              )
            })}
          </div>
        </div>

        <section className="grid grid-cols-3 gap-4 w-full">
          <article className="bg-white border border-[#e5e7eb] shadow-[0px_1px_1.5px_rgba(17,24,39,0.06)] p-[25px] flex flex-col gap-3">
            <div className="flex items-center justify-between w-full">
              <span className="font-medium text-[14px] leading-5 text-[#6b7280]">
                Total Pendapatan
              </span>
              <span className="bg-[#dcfce7] rounded-full px-[10px] py-1 font-semibold text-[12px] leading-4 tracking-[0.25px] text-[#166534]">
                {summary.revDelta}
              </span>
            </div>
            <p className="font-bold text-[28px] leading-[36px] tracking-[-0.5px] text-[#111827]">
              {summary.revenue}
            </p>
            <p className="text-[16px] leading-6 text-[#6b7280]">
              Dibanding periode sebelumnya
            </p>
          </article>

          <article className="bg-white border border-[#e5e7eb] shadow-[0px_1px_1.5px_rgba(17,24,39,0.06)] p-[25px] flex flex-col gap-3">
            <div className="flex items-center justify-between w-full">
              <span className="font-medium text-[14px] leading-5 text-[#6b7280]">
                Jumlah Booking
              </span>
              <span className="bg-[#fef3c7] rounded-full px-[10px] py-1 font-semibold text-[12px] leading-4 tracking-[0.25px] text-[#92400e]">
                {summary.bookDelta}
              </span>
            </div>
            <p className="font-bold text-[28px] leading-[36px] tracking-[-0.5px] text-[#111827]">
              {summary.bookings}
            </p>
            <p className="text-[16px] leading-6 text-[#6b7280]">
              Total transaksi terkonfirmasi
            </p>
          </article>

          <article className="bg-white border border-[#e5e7eb] shadow-[0px_1px_1.5px_rgba(17,24,39,0.06)] p-[25px] flex flex-col gap-[14px]">
            <div className="flex items-center justify-between w-full">
              <span className="font-medium text-[14px] leading-5 text-[#6b7280]">
                Rata-Rata per Booking
              </span>
              <img src={iconAvg} alt="" className="size-5" />
            </div>
            <p className="font-bold text-[28px] leading-[36px] tracking-[-0.5px] text-[#111827]">
              {summary.avg}
            </p>
            <p className="text-[16px] leading-6 text-[#6b7280]">
              Nilai transaksi rata-rata
            </p>
          </article>
        </section>

        <section className="grid grid-cols-12 gap-6 w-full">
          <article className="col-span-7 bg-white border border-[#e5e7eb] shadow-[0px_1px_1.5px_rgba(17,24,39,0.06)] p-[25px] flex flex-col gap-4">
            <div className="flex flex-col gap-[2px]">
              <h2 className="font-semibold text-[18px] leading-[26px] tracking-[-0.15px] text-[#111827]">
                Pendapatan per Lapangan
              </h2>
              <p className="text-[16px] leading-6 text-[#6b7280]">
                5 lapangan dengan pendapatan tertinggi
              </p>
            </div>

            <div className="h-[265px] relative w-full" aria-label="Grafik batang pendapatan per lapangan">
              <div className="absolute inset-[12%_3.57%_88%_10%]">
                <img alt="" className="block max-w-none size-full" src={gridLine} />
              </div>
              <div className="absolute inset-[30%_3.57%_70%_10%]">
                <img alt="" className="block max-w-none size-full" src={gridLine} />
              </div>
              <div className="absolute inset-[48%_3.57%_52%_10%]">
                <img alt="" className="block max-w-none size-full" src={gridLine} />
              </div>
              <div className="absolute inset-[66%_3.57%_34%_10%]">
                <img alt="" className="block max-w-none size-full" src={gridLine} />
              </div>
              <div className="absolute inset-[84%_3.57%_16%_10%]">
                <img alt="" className="block max-w-none size-full" src={axisLine} />
              </div>

              <span className="absolute left-[4.5%] top-[9.4%] text-[12px] text-[#6b7280]">15 jt</span>
              <span className="absolute left-[4.8%] top-[27.4%] text-[12px] text-[#6b7280]">11 jt</span>
              <span className="absolute left-[3.8%] top-[45.4%] text-[12px] text-[#6b7280]">7,5 jt</span>
              <span className="absolute left-[3.5%] top-[63.4%] text-[12px] text-[#6b7280]">3,8 jt</span>
              <span className="absolute left-[6.8%] top-[81.4%] text-[12px] text-[#6b7280]">0</span>

              {BAR_ITEMS.map((item) => (
                <div key={item.label}>
                  <div className={`absolute ${item.inset}`}>
                    <img alt="" className="block max-w-none size-full" src={item.img} />
                  </div>
                  <span
                    style={{ top: item.valTop, left: item.valLeft }}
                    className="absolute font-semibold text-[12px] text-[#111827] whitespace-nowrap"
                  >
                    {item.val}
                  </span>
                  <span
                    style={{ left: item.labelLeft }}
                    className="absolute top-[88.3%] font-medium text-[12px] text-[#111827] whitespace-nowrap"
                  >
                    {item.label}
                  </span>
                </div>
              ))}
            </div>
          </article>

          <article className="col-span-5 bg-white border border-[#e5e7eb] shadow-[0px_1px_1.5px_rgba(17,24,39,0.06)] p-[25px] flex flex-col justify-between gap-6">
            <div className="flex flex-col gap-[2px]">
              <h2 className="font-semibold text-[18px] leading-[26px] tracking-[-0.15px] text-[#111827]">
                Pendapatan per Jenis Olahraga
              </h2>
              <p className="text-[16px] leading-6 text-[#6b7280]">
                Distribusi kontribusi kategori
              </p>
            </div>

            <div className="flex gap-6 items-center w-full">
              <div className="relative size-[160px] shrink-0 flex items-center justify-center">
                <div className="-rotate-90 size-[160px]">
                  <img
                    alt="Grafik donat pendapatan per jenis olahraga"
                    className="block max-w-none size-full"
                    src={donutSvg}
                  />
                </div>
                <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
                  <span className="font-semibold text-[12px] leading-4 tracking-[0.25px] text-[#6b7280]">
                    Total
                  </span>
                  <span className="font-semibold text-[18px] leading-[26px] tracking-[-0.15px] text-[#111827]">
                    {summary.donutTotal}
                  </span>
                </div>
              </div>

              <div className="flex-1 flex flex-col gap-[10px]">
                {DONUT_LEGEND.map((item) => (
                  <div key={item.name} className="flex items-center justify-between w-full">
                    <div className="flex gap-2 items-center">
                      <span className={`${item.color} rounded-full size-3 shrink-0`} />
                      <span className="text-[16px] leading-6 text-[#111827]">
                        {item.name}
                      </span>
                    </div>
                    <span className="font-medium text-[14px] leading-5 text-[#111827]">
                      {item.pct}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </article>
        </section>

        <section className="bg-white border border-[#e5e7eb] shadow-[0px_1px_1.5px_rgba(17,24,39,0.06)] w-full">
          <div className="border-b border-[#e5e7eb] px-6 py-6 flex items-center justify-between">
            <h2 className="font-semibold text-[18px] leading-[26px] tracking-[-0.15px] text-[#111827]">
              Rincian Pendapatan
            </h2>
            <button
              type="button"
              onClick={handleExportCsv}
              className="bg-[#f59e0b] hover:bg-[#d97706] h-[48px] px-5 flex gap-2 items-center justify-center cursor-pointer transition-colors"
            >
              <img src={iconExport} alt="" className="size-5" />
              <span className="font-semibold text-[16px] leading-6 text-[#111827]">
                Ekspor
              </span>
            </button>
          </div>

          <div className="overflow-x-auto w-full">
            <table className="w-full border-collapse text-left">
              <thead>
                <tr className="bg-[#fafaf9] border-b border-[#e5e7eb]">
                  <th className="px-4 py-[14px] font-medium text-[14px] leading-5 text-[#6b7280]">Lapangan</th>
                  <th className="px-4 py-[14px] font-medium text-[14px] leading-5 text-[#6b7280]">Jenis Olahraga</th>
                  <th className="px-4 py-[14px] font-medium text-[14px] leading-5 text-[#6b7280]">Jumlah Booking</th>
                  <th className="px-4 py-[14px] font-medium text-[14px] leading-5 text-[#6b7280]">Jam Terpakai</th>
                  <th className="px-4 py-[14px] font-medium text-[14px] leading-5 text-[#6b7280]">Total Pendapatan</th>
                  <th className="px-4 py-[14px] font-medium text-[14px] leading-5 text-[#6b7280] text-right">Kontribusi</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#e5e7eb]">
                {REVENUE_ROWS.map((row) => (
                  <tr key={row.court} className="bg-white">
                    <td className="px-4 py-[14.5px] font-semibold text-[18px] leading-[26px] tracking-[-0.15px] text-[#111827] whitespace-nowrap">
                      {row.court}
                    </td>
                    <td className="px-4 py-[15.5px] whitespace-nowrap">
                      <span className="inline-flex bg-[#fef3c7] rounded-full px-3 py-1 font-semibold text-[12px] leading-4 tracking-[0.25px] text-[#92400e]">
                        {row.sport}
                      </span>
                    </td>
                    <td className="px-4 py-[15.5px] text-[16px] leading-6 text-[#111827] whitespace-nowrap">
                      {row.bookings}
                    </td>
                    <td className="px-4 py-[15.5px] text-[16px] leading-6 text-[#6b7280] whitespace-nowrap">
                      {row.hours}
                    </td>
                    <td className="px-4 py-[15.5px] font-semibold text-[16px] leading-6 text-[#111827] whitespace-nowrap">
                      {row.total}
                    </td>
                    <td className="px-4 py-[17.5px] font-medium text-[14px] leading-5 text-[#111827] text-right whitespace-nowrap">
                      {row.share}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      </main>
    </div>
  )
}
