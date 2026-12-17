import { useEffect, useMemo, useState } from 'react'
import AdminSidebar from '../components/AdminSidebar'
import { apiRequest } from '../lib/api'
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

const PERIODS = ['Hari Ini', '7 Hari', 'Bulan Ini', 'Tahun Ini']
const SPORT_COLORS = ['bg-[#f59e0b]', 'bg-[#111827]', 'bg-[#166534]', 'bg-[#1e40af]', 'bg-[#d1d5db]']
const BAR_SLOTS = [
  { img: bar1, inset: 'inset-[24.4%_75.36%_16%_14.64%]', valTop: '17%', labelLeft: '14.5%', valLeft: '16.5%' },
  { img: bar2, inset: 'inset-[30.4%_58.57%_16%_31.43%]', valTop: '23%', labelLeft: '31.5%', valLeft: '33.5%' },
  { img: bar3, inset: 'inset-[38%_41.79%_16%_48.21%]', valTop: '30.6%', labelLeft: '48.2%', valLeft: '50.5%' },
  { img: bar4, inset: 'inset-[44.8%_25%_16%_65%]', valTop: '37.4%', labelLeft: '65.3%', valLeft: '67.3%' },
  { img: bar5, inset: 'inset-[49.6%_8.21%_16%_81.79%]', valTop: '42.2%', labelLeft: '79.5%', valLeft: '84.2%' },
]

const formatRupiah = (n) => 'Rp' + (Number(n) || 0).toLocaleString('id-ID')
const formatShortJuta = (n) => {
  const num = Number(n) || 0
  if (num >= 1000000) return `Rp${(num / 1000000).toFixed(1).replace('.', ',')} jt`
  if (num >= 1000) return `Rp${Math.round(num / 1000)} rb`
  return `Rp${num}`
}

function toYMD(dateObj) {
  return `${dateObj.getFullYear()}-${String(dateObj.getMonth() + 1).padStart(2, '0')}-${String(
    dateObj.getDate(),
  ).padStart(2, '0')}`
}

function getDateRange(period) {
  const now = new Date()
  const end = toYMD(now)
  const startObj = new Date(now)
  if (period === 'Hari Ini') {
    return { start_date: end, end_date: end }
  }
  if (period === '7 Hari') {
    startObj.setDate(now.getDate() - 6)
    return { start_date: toYMD(startObj), end_date: end }
  }
  if (period === 'Bulan Ini') {
    startObj.setDate(1)
    return { start_date: toYMD(startObj), end_date: end }
  }
  startObj.setMonth(0, 1)
  return { start_date: toYMD(startObj), end_date: end }
}

export default function Laporan() {
  const [period, setPeriod] = useState('Bulan Ini')
  const [report, setReport] = useState({
    successful_transactions: 0,
    total_revenue: 0,
    revenue_by_field: [],
    revenue_by_sport: [],
  })
  const [fieldsMeta, setFieldsMeta] = useState({})
  const [bookingsMeta, setBookingsMeta] = useState([])

  useEffect(() => {
    async function loadReport() {
      const range = getDateRange(period)
      const [revRes, fieldsRes, bookingsRes] = await Promise.allSettled([
        apiRequest(`/admin/reports/revenue?start_date=${range.start_date}&end_date=${range.end_date}`),
        apiRequest('/admin/fields'),
        apiRequest('/admin/bookings?per_page=100'),
      ])

      if (revRes.status === 'fulfilled') {
        const data = revRes.value?.data || revRes.value || {}
        setReport({
          successful_transactions: Number(data.successful_transactions || 0),
          total_revenue: Number(data.total_revenue || 0),
          revenue_by_field: data.revenue_by_field || [],
          revenue_by_sport: data.revenue_by_sport || [],
        })
      }

      if (fieldsRes.status === 'fulfilled') {
        const list = Array.isArray(fieldsRes.value) ? fieldsRes.value : fieldsRes.value?.data || []
        const map = {}
        list.forEach((f) => {
          map[f.id] = f.sport?.name || '-'
        })
        setFieldsMeta(map)
      }

      if (bookingsRes.status === 'fulfilled') {
        const payload = bookingsRes.value?.data || bookingsRes.value
        setBookingsMeta(Array.isArray(payload) ? payload : payload?.data || [])
      }
    }

    loadReport()
  }, [period])

  const avgPerBooking = useMemo(() => {
    if (!report.successful_transactions) return 0
    return Math.round(report.total_revenue / report.successful_transactions)
  }, [report])

  const revenueRows = useMemo(() => {
    const totalRev = report.total_revenue || 0
    return [...report.revenue_by_field]
      .sort((a, b) => b.revenue - a.revenue)
      .map((row) => {
        const relatedBookings = bookingsMeta.filter(
          (b) => Number(b.field_id) === Number(row.field_id) && b.payment?.status === 'success',
        )
        const totalHours = relatedBookings.reduce(
          (acc, b) => acc + Number(b.duration_hours || 0),
          0,
        )
        const sharePct = totalRev > 0 ? ((row.revenue / totalRev) * 100).toFixed(1).replace('.', ',') : '0,0'
        return {
          court: row.field_name,
          sport: fieldsMeta[row.field_id] || '-',
          bookings: row.successful_transactions,
          hours: `${totalHours} jam`,
          total: formatRupiah(row.revenue),
          rawRevenue: row.revenue,
          share: `${sharePct}%`,
        }
      })
  }, [report, fieldsMeta, bookingsMeta])

  const donutLegend = useMemo(() => {
    const totalRev = report.total_revenue || 0
    return report.revenue_by_sport.map((item, idx) => {
      const pct = totalRev > 0 ? Math.round((item.revenue / totalRev) * 100) : 0
      return {
        name: item.sport_name,
        pct: `${pct}%`,
        color: SPORT_COLORS[idx % SPORT_COLORS.length],
      }
    })
  }, [report])

  const barItems = useMemo(() => {
    return revenueRows.slice(0, 5).map((row, idx) => ({
      ...BAR_SLOTS[idx],
      label: row.court,
      val: formatShortJuta(row.rawRevenue).replace('Rp', ''),
    }))
  }, [revenueRows])

  const handleExportCsv = () => {
    const headers = ['Lapangan', 'Jenis Olahraga', 'Jumlah Booking', 'Jam Terpakai', 'Total Pendapatan', 'Kontribusi']
    const lines = [
      headers.join(','),
      ...revenueRows.map((r) =>
        [r.court, r.sport, r.bookings, r.hours, `"${r.total}"`, `"${r.share}"`].join(','),
      ),
    ]
    const blob = new Blob([lines.join('\n')], { type: 'text/csv;charset=utf-8;' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `laporan-jaguar-space-${period.toLowerCase().replace(/\s+/g, '-')}.csv`
    a.click()
    URL.revokeObjectURL(url)
  }

  return (
    <div className="min-h-screen bg-[#fafaf9] flex flex-col lg:flex-row w-full">
      <AdminSidebar active="laporan" />

      <main className="flex-1 min-w-0 p-4 sm:p-6 lg:p-8 flex flex-col gap-6">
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
            {PERIODS.map((tab) => {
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

        <section className="grid grid-cols-1 md:grid-cols-3 gap-4 w-full">
          <article className="bg-white border border-[#e5e7eb] shadow-[0px_1px_1.5px_rgba(17,24,39,0.06)] p-[25px] flex flex-col gap-3">
            <div className="flex items-center justify-between w-full">
              <span className="font-medium text-[14px] leading-5 text-[#6b7280]">
                Total Pendapatan
              </span>
              <span className="bg-[#dcfce7] rounded-full px-[10px] py-1 font-semibold text-[12px] leading-4 tracking-[0.25px] text-[#166534]">
                {period}
              </span>
            </div>
            <p className="font-bold text-[28px] leading-[36px] tracking-[-0.5px] text-[#111827]">
              {formatRupiah(report.total_revenue)}
            </p>
            <p className="text-[16px] leading-6 text-[#6b7280]">
              Akumulasi pembayaran sukses
            </p>
          </article>

          <article className="bg-white border border-[#e5e7eb] shadow-[0px_1px_1.5px_rgba(17,24,39,0.06)] p-[25px] flex flex-col gap-3">
            <div className="flex items-center justify-between w-full">
              <span className="font-medium text-[14px] leading-5 text-[#6b7280]">
                Jumlah Booking
              </span>
              <span className="bg-[#fef3c7] rounded-full px-[10px] py-1 font-semibold text-[12px] leading-4 tracking-[0.25px] text-[#92400e]">
                Paid
              </span>
            </div>
            <p className="font-bold text-[28px] leading-[36px] tracking-[-0.5px] text-[#111827]">
              {report.successful_transactions}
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
              {formatRupiah(avgPerBooking)}
            </p>
            <p className="text-[16px] leading-6 text-[#6b7280]">
              Nilai transaksi rata-rata
            </p>
          </article>
        </section>

        <section className="grid grid-cols-1 lg:grid-cols-12 gap-6 w-full">
          <article className="lg:col-span-7 bg-white border border-[#e5e7eb] shadow-[0px_1px_1.5px_rgba(17,24,39,0.06)] p-[25px] flex flex-col gap-4">
            <div className="flex flex-col gap-[2px]">
              <h2 className="font-semibold text-[18px] leading-[26px] tracking-[-0.15px] text-[#111827]">
                Pendapatan per Lapangan
              </h2>
              <p className="text-[16px] leading-6 text-[#6b7280]">
                Lapangan dengan pendapatan tertinggi pada periode ini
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

              {barItems.length === 0 ? (
                <div className="absolute inset-0 flex items-center justify-center text-[14px] text-[#6b7280]">
                  Belum ada transaksi lunas pada periode ini.
                </div>
              ) : (
                barItems.map((item) => (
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
                ))
              )}
            </div>
          </article>

          <article className="lg:col-span-5 bg-white border border-[#e5e7eb] shadow-[0px_1px_1.5px_rgba(17,24,39,0.06)] p-[25px] flex flex-col justify-between gap-6">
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
                    {formatShortJuta(report.total_revenue)}
                  </span>
                </div>
              </div>

              <div className="flex-1 flex flex-col gap-[10px]">
                {donutLegend.length === 0 ? (
                  <span className="text-[14px] text-[#6b7280]">Belum ada data kategori.</span>
                ) : (
                  donutLegend.map((item) => (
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
                  ))
                )}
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
                {revenueRows.length === 0 ? (
                  <tr>
                    <td colSpan={6} className="px-4 py-8 text-center text-[16px] text-[#6b7280]">
                      Belum ada rincian pendapatan pada periode ini.
                    </td>
                  </tr>
                ) : (
                  revenueRows.map((row) => (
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
                  ))
                )}
              </tbody>
            </table>
          </div>
        </section>
      </main>
    </div>
  )
}