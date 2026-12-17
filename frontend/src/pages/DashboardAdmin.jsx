import { useEffect, useMemo, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import AdminSidebar from '../components/AdminSidebar'
import { apiRequest } from '../lib/api'
import iconBooking from '../assets/DashboardAdmin/icon-booking.svg'
import iconRevenue from '../assets/DashboardAdmin/icon-revenue.svg'
import iconPopular from '../assets/DashboardAdmin/icon-popular.svg'
import iconPending from '../assets/DashboardAdmin/icon-pending.svg'

const formatRupiah = (n) => 'Rp' + (Number(n) || 0).toLocaleString('id-ID')
const padTime = (t) => (t ? String(t).slice(0, 5).replace(':', '.') : '00.00')

function toYMD(dateObj) {
  const yyyy = dateObj.getFullYear()
  const mm = String(dateObj.getMonth() + 1).padStart(2, '0')
  const dd = String(dateObj.getDate()).padStart(2, '0')
  return `${yyyy}-${mm}-${dd}`
}

function formatShortDate(iso) {
  if (!iso) return '-'
  const clean = String(iso).slice(0, 10)
  const d = new Date(`${clean}T00:00:00`)
  if (Number.isNaN(d.getTime())) return clean
  return d.toLocaleDateString('id-ID', { weekday: 'short', day: 'numeric', month: 'short' })
}

function formatAxisLabel(val) {
  if (val >= 1000000) {
    const jt = val / 1000000
    return `Rp${Number.isInteger(jt) ? jt : jt.toFixed(1).replace('.', ',')}jt`
  }
  if (val >= 1000) {
    return `Rp${Math.round(val / 1000)}rb`
  }
  return `Rp${val}`
}

const STATUS_STYLE = {
  confirmed: { label: 'Confirmed', cls: 'bg-[#dcfce7] text-[#166534]' },
  pending: { label: 'Pending', cls: 'bg-[#fef3c7] text-[#92400e]' },
  completed: { label: 'Completed', cls: 'bg-[#dbeafe] text-[#1e40af]' },
  cancelled: { label: 'Cancelled', cls: 'bg-[#fee2e2] text-[#991b1b]' },
  expired: { label: 'Expired', cls: 'bg-[#f3f4f6] text-[#4b5563]' },
}

export default function DashboardAdmin() {
  const navigate = useNavigate()
  const [summary, setSummary] = useState({
    total_bookings: 0,
    pending_bookings: 0,
    confirmed_bookings: 0,
    completed_bookings: 0,
    total_revenue: 0,
  })
  const [bookings, setBookings] = useState([])
  const [payments, setPayments] = useState([])
  const [revenue7Days, setRevenue7Days] = useState(0)

  const todayLabel = useMemo(
    () =>
      new Date().toLocaleDateString('id-ID', {
        weekday: 'long',
        day: 'numeric',
        month: 'short',
        year: 'numeric',
      }),
    [],
  )

  const last7Days = useMemo(() => {
    const list = []
    const now = new Date()
    for (let i = 6; i >= 0; i -= 1) {
      const d = new Date(now)
      d.setDate(now.getDate() - i)
      list.push({
        ymd: toYMD(d),
        label: d.toLocaleDateString('id-ID', { day: 'numeric', month: 'short' }),
        bold: i === 0,
      })
    }
    return list
  }, [])

  useEffect(() => {
    async function loadDashboard() {
      const start7 = last7Days[0]?.ymd
      const end7 = last7Days[last7Days.length - 1]?.ymd

      const [dashRes, bookingsRes, revRes, payRes] = await Promise.allSettled([
        apiRequest('/admin/dashboard'),
        apiRequest('/admin/bookings?per_page=100'),
        start7 && end7
          ? apiRequest(`/admin/reports/revenue?start_date=${start7}&end_date=${end7}`)
          : Promise.resolve(null),
        apiRequest('/admin/reports/payments?status=success&per_page=100'),
      ])

      if (dashRes.status === 'fulfilled') {
        const d = dashRes.value?.data || dashRes.value || {}
        setSummary((prev) => ({ ...prev, ...d }))
      }

      if (bookingsRes.status === 'fulfilled') {
        const payload = bookingsRes.value?.data || bookingsRes.value
        const rows = Array.isArray(payload) ? payload : payload?.data || []
        setBookings(rows)
      }

      if (revRes.status === 'fulfilled' && revRes.value) {
        const r = revRes.value?.data || revRes.value || {}
        setRevenue7Days(Number(r.total_revenue || 0))
      }

      if (payRes.status === 'fulfilled') {
        const payload = payRes.value?.data || payRes.value
        const rows = Array.isArray(payload) ? payload : payload?.data || []
        setPayments(rows)
      }
    }

    loadDashboard()
  }, [last7Days])

  const todayYmd = useMemo(() => toYMD(new Date()), [])

  const todayBookingsCount = useMemo(
    () => bookings.filter((b) => String(b.booking_date || '').slice(0, 10) === todayYmd).length,
    [bookings, todayYmd],
  )

  const popularField = useMemo(() => {
    const counts = {}
    bookings.forEach((b) => {
      if (b.status === 'cancelled' || b.status === 'expired') return
      const name = b.field?.name
      if (name) counts[name] = (counts[name] || 0) + 1
    })
    const sorted = Object.entries(counts).sort((a, b) => b[1] - a[1])
    return sorted[0]?.[0] || '-'
  }, [bookings])

  // Hitung pendapatan harian 7 hari terakhir berdasarkan tanggal booking yang terkonfirmasi/selesai
  const chartModel = useMemo(() => {
    const dailyTotals = last7Days.map((day) => {
      const totalFromBookings = bookings
        .filter((b) => {
          const isPaidOrConfirmed =
            b.status === 'confirmed' ||
            b.status === 'completed' ||
            b.payment?.status === 'success'
          const bDate = String(b.booking_date || '').slice(0, 10)
          return isPaidOrConfirmed && bDate === day.ymd
        })
        .reduce((acc, b) => acc + Number(b.total_price || 0), 0)

      return { ...day, amount: totalFromBookings }
    })

    const rawMax = Math.max(...dailyTotals.map((d) => d.amount), 0)
    let maxVal = 300000
    if (rawMax > 0) {
      const step = Math.ceil(rawMax / 3 / 100000) * 100000
      maxVal = Math.max(step * 3, 300000)
    }

    const chartLeft = 80
    const chartRight = 760
    const chartTop = 24
    const chartBottom = 176
    const chartWidth = chartRight - chartLeft
    const chartHeight = chartBottom - chartTop

    const points = dailyTotals.map((item, idx) => {
      const x = chartLeft + (chartWidth / (dailyTotals.length - 1)) * idx
      const ratio = maxVal > 0 ? item.amount / maxVal : 0
      const y = chartBottom - ratio * chartHeight
      return { ...item, x, y }
    })

    const linePath = points.map((p, idx) => `${idx === 0 ? 'M' : 'L'} ${p.x} ${p.y}`).join(' ')
    const areaPath =
      points.length > 0
        ? `${linePath} L ${points[points.length - 1].x} ${chartBottom} L ${points[0].x} ${chartBottom} Z`
        : ''

    const yTicks = [3, 2, 1, 0].map((stepIdx) => {
      const val = (maxVal / 3) * stepIdx
      const y = chartBottom - (stepIdx / 3) * chartHeight
      return { val, y, label: formatAxisLabel(val) }
    })

    return { points, linePath, areaPath, yTicks, chartLeft, chartRight, chartBottom }
  }, [last7Days, bookings])

  const metrics = [
    {
      label: 'Booking Hari Ini',
      value: String(todayBookingsCount),
      icon: iconBooking,
      iconBg: 'bg-[#fef3c7]',
    },
    {
      label: 'Total Pendapatan',
      value: formatRupiah(summary.total_revenue),
      icon: iconRevenue,
      iconBg: 'bg-[#dcfce7]',
    },
    {
      label: 'Lapangan Terpopuler',
      value: popularField,
      icon: iconPopular,
      iconBg: 'bg-[#fef3c7]',
    },
    {
      label: 'Menunggu Pembayaran',
      value: String(summary.pending_bookings || 0),
      icon: iconPending,
      iconBg: 'bg-[#fef3c7]',
    },
  ]

  const recentBookings = bookings.slice(0, 5)

  return (
    <div className="min-h-screen bg-[#fafaf9] flex flex-col lg:flex-row w-full">
      <AdminSidebar active="dashboard" />

      <main className="flex-1 min-w-0 p-4 sm:p-6 lg:p-8 flex flex-col gap-6 lg:gap-8">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2 sm:gap-4 w-full">
          <div className="flex flex-col gap-1">
            <h1 className="font-bold text-[36px] leading-[44px] tracking-[-0.75px] text-[#111827]">
              Dashboard Pengelola
            </h1>
            <p className="text-[16px] leading-6 text-[#6b7280]">
              Ringkasan operasional dan pendapatan Jaguar Space.
            </p>
          </div>
          <span className="font-semibold text-[16px] leading-6 text-[#6b7280] whitespace-nowrap">
            {todayLabel}
          </span>
        </div>

        <section className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 w-full">
          {metrics.map((m) => (
            <article
              key={m.label}
              className="bg-white border border-[#e5e7eb] shadow-[0px_1px_1.5px_rgba(17,24,39,0.06)] p-[17px] flex flex-col gap-3"
            >
              <div className="flex items-center justify-between w-full">
                <span className="font-semibold text-[12px] leading-4 tracking-[0.25px] text-[#6b7280]">
                  {m.label}
                </span>
                <div className={`${m.iconBg} rounded-[8px] size-[32px] flex items-center justify-center shrink-0`}>
                  <img src={m.icon} alt="" className="size-[18px]" />
                </div>
              </div>
              <p className="font-bold text-[28px] leading-[36px] tracking-[-0.5px] text-[#111827]">
                {m.value}
              </p>
            </article>
          ))}
        </section>

        <section className="bg-white border border-[#e5e7eb] shadow-[0px_1px_1.5px_rgba(17,24,39,0.06)] p-[25px] flex flex-col gap-4 w-full">
          <div className="flex items-center justify-between gap-4 w-full">
            <div className="flex flex-col">
              <h2 className="font-semibold text-[18px] leading-[26px] tracking-[-0.15px] text-[#111827]">
                Pendapatan 7 Hari Terakhir
              </h2>
              <span className="font-medium text-[14px] leading-5 text-[#6b7280]">
                {last7Days[0]?.label} – {last7Days[6]?.label} {new Date().getFullYear()}
              </span>
            </div>
            <div className="flex gap-2 items-baseline whitespace-nowrap">
              <span className="font-medium text-[14px] leading-5 text-[#6b7280]">
                Total 7 Hari:
              </span>
              <span className="font-semibold text-[20px] leading-[28px] tracking-[-0.25px] text-[#111827]">
                {formatRupiah(revenue7Days)}
              </span>
            </div>
          </div>

          <div className="w-full overflow-x-auto" aria-label="Grafik garis pendapatan 7 hari terakhir">
            <svg viewBox="0 0 820 220" className="w-full h-[224px] min-w-[600px]">
              <defs>
                <linearGradient id="jaguarRevenueFill" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#f59e0b" stopOpacity="0.24" />
                  <stop offset="100%" stopColor="#f59e0b" stopOpacity="0.02" />
                </linearGradient>
              </defs>

              {chartModel.yTicks.map((tick) => (
                <g key={tick.label}>
                  <line
                    x1={chartModel.chartLeft}
                    y1={tick.y}
                    x2={chartModel.chartRight}
                    y2={tick.y}
                    stroke="#e5e7eb"
                    strokeDasharray={tick.val === 0 ? undefined : '4 4'}
                  />
                  <text
                    x={chartModel.chartLeft - 12}
                    y={tick.y + 4}
                    textAnchor="end"
                    fill="#6b7280"
                    fontSize="12"
                  >
                    {tick.label}
                  </text>
                </g>
              ))}

              {chartModel.areaPath && (
                <path d={chartModel.areaPath} fill="url(#jaguarRevenueFill)" />
              )}

              {chartModel.linePath && (
                <path
                  d={chartModel.linePath}
                  fill="none"
                  stroke="#f59e0b"
                  strokeWidth="3"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              )}

              {chartModel.points.map((pt) => (
                <g key={pt.ymd}>
                  <circle
                    cx={pt.x}
                    cy={pt.y}
                    r="5"
                    fill="#f59e0b"
                    stroke="#ffffff"
                    strokeWidth="2"
                  >
                    <title>{`${pt.label}: ${formatRupiah(pt.amount)}`}</title>
                  </circle>
                  <text
                    x={pt.x}
                    y={chartModel.chartBottom + 24}
                    textAnchor="middle"
                    fill={pt.bold ? '#111827' : '#6b7280'}
                    fontWeight={pt.bold ? '600' : '400'}
                    fontSize="12"
                  >
                    {pt.label}
                  </text>
                </g>
              ))}
            </svg>
          </div>
        </section>

        <section className="flex flex-col gap-4 w-full">
          <div className="flex items-center justify-between w-full">
            <h2 className="font-semibold text-[20px] leading-[28px] tracking-[-0.25px] text-[#111827]">
              Booking Terbaru
            </h2>
            <Link
              to="/admin/booking"
              className="font-semibold text-[16px] leading-6 text-[#6b7280] hover:text-[#111827] transition-colors"
            >
              Lihat Semua
            </Link>
          </div>

          <div className="bg-white border border-[#e5e7eb] shadow-[0px_1px_3px_0px_rgba(17,24,39,0.06)] overflow-x-auto w-full">
            <table className="w-full border-collapse text-left">
              <thead>
                <tr className="bg-[#fafaf9] border-b border-[#e5e7eb]">
                  <th className="px-4 py-[14px] font-medium text-[14px] leading-5 text-[#6b7280]">Kode</th>
                  <th className="px-4 py-[14px] font-medium text-[14px] leading-5 text-[#6b7280]">Pelanggan</th>
                  <th className="px-4 py-[14px] font-medium text-[14px] leading-5 text-[#6b7280]">Lapangan</th>
                  <th className="px-4 py-[14px] font-medium text-[14px] leading-5 text-[#6b7280]">Tanggal &amp; Jam</th>
                  <th className="px-4 py-[14px] font-medium text-[14px] leading-5 text-[#6b7280]">Total</th>
                  <th className="px-4 py-[14px] font-medium text-[14px] leading-5 text-[#6b7280] text-right">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#e5e7eb]">
                {recentBookings.length === 0 ? (
                  <tr>
                    <td colSpan={6} className="px-4 py-8 text-center text-[16px] text-[#6b7280]">
                      Belum ada transaksi booking.
                    </td>
                  </tr>
                ) : (
                  recentBookings.map((row) => {
                    const st = STATUS_STYLE[row.status] || {
                      label: row.status,
                      cls: 'bg-[#f3f4f6] text-[#4b5563]',
                    }
                    return (
                      <tr
                        key={row.id}
                        onClick={() => navigate('/admin/booking')}
                        className="bg-white hover:bg-[#fafaf9] cursor-pointer transition-colors"
                      >
                        <td className="px-4 py-[17.5px] font-semibold text-[16px] leading-6 text-[#111827] whitespace-nowrap">
                          {row.booking_code}
                        </td>
                        <td className="px-4 py-[17.5px] text-[16px] leading-6 text-[#111827] whitespace-nowrap">
                          {row.user?.name || '-'}
                        </td>
                        <td className="px-4 py-[17.5px] text-[16px] leading-6 text-[#111827] whitespace-nowrap">
                          {row.field?.name || '-'}
                        </td>
                        <td className="px-4 py-[17.5px] text-[16px] leading-6 text-[#6b7280] whitespace-nowrap">
                          {formatShortDate(row.booking_date)} · {padTime(row.start_time)}–{padTime(row.end_time)}
                        </td>
                        <td className="px-4 py-[17.5px] font-semibold text-[16px] leading-6 text-[#111827] whitespace-nowrap">
                          {formatRupiah(row.total_price)}
                        </td>
                        <td className="px-4 py-[17.5px] text-right whitespace-nowrap">
                          <span className={`inline-flex items-center px-3 py-1 rounded-full font-semibold text-[12px] leading-4 tracking-[0.25px] ${st.cls}`}>
                            {st.label}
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
      </main>
    </div>
  )
}