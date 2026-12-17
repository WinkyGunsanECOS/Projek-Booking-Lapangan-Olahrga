import { useEffect, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import UserNavbar from '../components/UserNavbar'
import PelangganFooter from '../components/PelangganFooter'
import { apiRequest } from '../lib/api'
import iconSearch from '../assets/RiwayatBooking/imgContainer.svg'
import dashAction from '../assets/RiwayatBooking/imgData.svg'
import dashActionLast from '../assets/RiwayatBooking/imgData1.svg'

const STATUS_TABS = [
  { key: 'all', label: 'Semua' },
  { key: 'pending', label: 'Menunggu' },
  { key: 'confirmed', label: 'Terkonfirmasi' },
  { key: 'completed', label: 'Selesai' },
  { key: 'cancelled', label: 'Batal' },
]

const STATUS_BADGE = {
  pending: { label: 'Menunggu', cls: 'bg-[#fef3c7] text-[#92400e]' },
  confirmed: { label: 'Terkonfirmasi', cls: 'bg-[#dcfce7] text-[#166534]' },
  completed: { label: 'Selesai', cls: 'bg-[#dbeafe] text-[#1e40af]' },
  cancelled: { label: 'Dibatalkan', cls: 'bg-[#fee2e2] text-[#991b1b]' },
  expired: { label: 'Kedaluwarsa', cls: 'bg-[#f3f4f6] text-[#4b5563]' },
}

const formatRupiah = (n) => 'Rp' + (Number(n) || 0).toLocaleString('id-ID')

function formatTanggal(dateStr) {
  if (!dateStr) return '-'
  const d = new Date(dateStr)
  if (Number.isNaN(d.getTime())) return dateStr
  return d.toLocaleDateString('id-ID', {
    weekday: 'short',
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  })
}

export default function RiwayatBooking() {
  const navigate = useNavigate()
  const [bookings, setBookings] = useState([])
  const [loading, setLoading] = useState(true)
  const [activeTab, setActiveTab] = useState('all')
  const [search, setSearch] = useState('')
  const [cancelTargetId, setCancelTargetId] = useState(null)
  const [cancelling, setCancelling] = useState(false)

  const loadBookings = async () => {
    try {
      const res = await apiRequest('/my-bookings')
      const list = Array.isArray(res) ? res : res?.data || []
      setBookings(list)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    loadBookings()
  }, [])

  const cancelTarget = bookings.find((b) => b.id === cancelTargetId) || null

  const filtered = bookings.filter((b) => {
    const status = (b.status || '').toLowerCase()
    const matchTab = activeTab === 'all' || status === activeTab
    const q = search.trim().toLowerCase()
    const kode = (b.booking_code || `BK-${b.id}`).toLowerCase()
    const lapangan = (b.field?.name || '').toLowerCase()
    const matchQuery = !q || kode.includes(q) || lapangan.includes(q)
    return matchTab && matchQuery
  })

  const handleConfirmCancel = async () => {
    const id = cancelTargetId
    if (!id || cancelling) return
    setCancelling(true)

    try {
      await apiRequest(`/bookings/${id}/cancel`, { method: 'POST' })
      setCancelTargetId(null)
      await loadBookings()
    } catch (err) {
      alert(err.message || 'Gagal membatalkan booking.')
      setCancelTargetId(null)
    } finally {
      setCancelling(false)
    }
  }

  const handleResumePay = (row) => {
    const start = (row.start_time || '08:00').slice(0, 5).replace(':', '.')
    const end = (row.end_time || '09:00').slice(0, 5).replace(':', '.')
    const bookingPayload = {
      id: row.id,
      booking_code: row.booking_code,
      court: {
        id: row.field_id,
        name: row.field?.name || 'Lapangan',
        sport: row.field?.sport?.name || 'Olahraga',
      },
      date: formatTanggal(row.booking_date),
      timeRange: `${start}–${end} WIB`,
      duration: row.duration_hours || 1,
      total: Number(row.total_price || 0),
      status: 'Pending',
      expiresAt: row.expires_at ? new Date(row.expires_at).getTime() : Date.now() + 15 * 60 * 1000,
    }
    navigate('/pembayaran', { state: { booking: bookingPayload } })
  }

  return (
    <div className="min-h-screen bg-[#fafaf9] flex flex-col justify-between">
      <UserNavbar active="riwayat" />

      <main className="w-full px-6 lg:px-[120px] flex-1">
        <div className="max-w-[1200px] mx-auto w-full pt-8 lg:pt-[48px] pb-12 lg:pb-[201px] flex flex-col gap-6">
          <div className="flex flex-col gap-2 w-full">
            <h1 className="font-bold text-[36px] leading-[44px] tracking-[-0.75px] text-[#111827]">
              Riwayat Booking
            </h1>
            <p className="text-[16px] leading-6 text-[#6b7280]">
              Pantau status pembayaran dan kelola seluruh pemesanan lapangan Anda di Jaguar Space.
            </p>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-4 pt-2 w-full">
            <div className="flex flex-wrap gap-2 items-center" role="tablist" aria-label="Filter status booking">
              {STATUS_TABS.map((tab) => {
                const isActive = activeTab === tab.key
                return (
                  <button
                    key={tab.key}
                    type="button"
                    role="tab"
                    aria-selected={isActive}
                    onClick={() => setActiveTab(tab.key)}
                    className={`h-[44px] px-4 font-semibold text-[16px] leading-6 cursor-pointer transition-colors ${
                      isActive
                        ? 'bg-[#111827] text-white'
                        : 'bg-white border border-[#e5e7eb] text-[#6b7280] hover:text-[#111827]'
                    }`}
                  >
                    {tab.label}
                  </button>
                )
              })}
            </div>

            <label className="relative w-full sm:w-[288px] block">
              <img
                src={iconSearch}
                alt=""
                className="absolute left-[14px] top-[14px] size-[20px] pointer-events-none"
              />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Cari kode atau lapangan..."
                className="bg-white border border-[#e5e7eb] h-[48px] w-full pl-[44px] pr-4 text-[16px] text-[#111827] placeholder:text-[#6b7280] focus:outline-none focus:border-[#f59e0b]"
              />
            </label>
          </div>

          <div className="bg-white border border-[#e5e7eb] shadow-[0px_1px_3px_0px_rgba(17,24,39,0.06),0px_1px_2px_0px_rgba(17,24,39,0.04)] overflow-x-auto w-full">
            <table className="w-full border-collapse text-left">
              <thead>
                <tr className="bg-[#fafaf9] border-b border-[#e5e7eb]">
                  <th className="p-4 font-medium text-[14px] leading-5 text-[#6b7280]">Kode</th>
                  <th className="p-4 font-medium text-[14px] leading-5 text-[#6b7280]">Lapangan</th>
                  <th className="p-4 font-medium text-[14px] leading-5 text-[#6b7280]">Tanggal &amp; Jam</th>
                  <th className="p-4 font-medium text-[14px] leading-5 text-[#6b7280]">Total</th>
                  <th className="p-4 font-medium text-[14px] leading-5 text-[#6b7280]">Status</th>
                  <th className="p-4 font-medium text-[14px] leading-5 text-[#6b7280] text-right">Aksi</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#e5e7eb]">
                {loading ? (
                  <tr>
                    <td colSpan={6} className="px-4 py-10 text-center text-[16px] text-[#6b7280]">
                      Memuat riwayat booking...
                    </td>
                  </tr>
                ) : filtered.length === 0 ? (
                  <tr>
                    <td colSpan={6} className="px-4 py-10 text-center text-[16px] text-[#6b7280]">
                      Tidak ada riwayat booking yang cocok dengan filter Anda.
                    </td>
                  </tr>
                ) : (
                  filtered.map((row, idx) => {
                    const status = (row.status || 'pending').toLowerCase()
                    const badge = STATUS_BADGE[status] || STATUS_BADGE.pending
                    const kode = row.booking_code || `BK-${row.id}`
                    const lapangan = row.field?.name || '-'
                    const start = (row.start_time || '').slice(0, 5).replace(':', '.')
                    const end = (row.end_time || '').slice(0, 5).replace(':', '.')
                    const jadwal = `${formatTanggal(row.booking_date)} · ${start}–${end}`
                    const total = formatRupiah(row.total_price)
                    const hasButtons = status === 'pending' || status === 'confirmed'
                    const isLast = idx === filtered.length - 1

                    return (
                      <tr key={row.id} className="bg-white">
                        <td className={`px-4 ${hasButtons ? 'py-[28.5px]' : 'py-[17.5px]'} font-semibold text-[16px] leading-6 text-[#111827] whitespace-nowrap`}>
                          {kode}
                        </td>
                        <td className={`px-4 ${hasButtons ? 'py-[28.5px]' : 'py-[17.5px]'} text-[16px] leading-6 text-[#111827] whitespace-nowrap`}>
                          {lapangan}
                        </td>
                        <td className={`px-4 ${hasButtons ? 'py-[28.5px]' : 'py-[17.5px]'} text-[16px] leading-6 text-[#6b7280] whitespace-nowrap`}>
                          {jadwal}
                        </td>
                        <td className={`px-4 ${hasButtons ? 'py-[28.5px]' : 'py-[17.5px]'} font-semibold text-[16px] leading-6 text-[#111827] whitespace-nowrap`}>
                          {total}
                        </td>
                        <td className={`px-4 ${hasButtons ? 'py-[28.5px]' : 'py-[17.5px]'} whitespace-nowrap`}>
                          <span className={`inline-flex items-center px-3 py-1 rounded-full font-semibold text-[12px] leading-4 tracking-[0.25px] ${badge.cls}`}>
                            {badge.label}
                          </span>
                        </td>
                        <td className={`px-4 ${hasButtons ? 'py-[16.5px]' : 'py-0'} text-right whitespace-nowrap`}>
                          {status === 'pending' ? (
                            <div className="flex gap-2 items-center justify-end">
                              <button
                                type="button"
                                onClick={() => handleResumePay(row)}
                                className="bg-[#f59e0b] hover:bg-[#d97706] h-[48px] px-4 inline-flex items-center justify-center font-semibold text-[16px] leading-6 text-[#111827] cursor-pointer transition-colors"
                              >
                                Bayar
                              </button>
                              <button
                                type="button"
                                onClick={() => setCancelTargetId(row.id)}
                                className="bg-white border border-[#e5e7eb] hover:bg-[#fafaf9] h-[48px] px-4 inline-flex items-center justify-center font-semibold text-[16px] leading-6 text-[#111827] cursor-pointer transition-colors"
                              >
                                Batalkan
                              </button>
                            </div>
                          ) : status === 'confirmed' ? (
                            <div className="flex justify-end">
                              <Link
                                to="/pembayaran-berhasil"
                                state={{
                                  receipt: {
                                    bookingCode: kode,
                                    referenceCode: row.payment?.reference_code,
                                    courtName: lapangan,
                                    date: formatTanggal(row.booking_date),
                                    timeRange: `${start}–${end} WIB`,
                                    total: row.total_price,
                                    status: 'Confirmed',
                                  },
                                }}
                                className="bg-white border border-[#e5e7eb] hover:bg-[#fafaf9] h-[48px] px-4 inline-flex items-center justify-center font-semibold text-[16px] leading-6 text-[#111827] transition-colors"
                              >
                                Lihat Detail
                              </Link>
                            </div>
                          ) : (
                            <div className="h-[59px] flex items-center justify-end">
                              <img
                                src={isLast ? dashActionLast : dashAction}
                                alt=""
                                className="h-[59px] w-[229.77px] max-w-none object-contain"
                              />
                            </div>
                          )}
                        </td>
                      </tr>
                    )
                  })
                )}
              </tbody>
            </table>
          </div>
        </div>
      </main>

      <div className="pt-[48px]">
        <PelangganFooter />
      </div>

      {cancelTarget && (
        <div
          className="fixed inset-0 z-50 bg-[rgba(17,24,39,0.48)] flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="modal-batalkan-title"
          onClick={() => setCancelTargetId(null)}
        >
          <div
            className="bg-white border border-[#e5e7eb] rounded-[12px] shadow-[0px_16px_40px_0px_rgba(17,24,39,0.2)] p-[28px] w-[464px] max-w-full flex flex-col gap-6"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex flex-col gap-2">
              <h2
                id="modal-batalkan-title"
                className="font-bold text-[24px] leading-8 text-[#111827]"
              >
                Batalkan booking?
              </h2>
              <p className="text-[16px] leading-6 text-[#4b5563]">
                Apakah Anda yakin ingin membatalkan booking <strong>{cancelTarget.booking_code}</strong>? Tindakan ini tidak dapat diurungkan.
              </p>
            </div>
            <div className="flex gap-3 items-center justify-end">
              <button
                type="button"
                onClick={() => setCancelTargetId(null)}
                disabled={cancelling}
                className="bg-white border border-[#e5e7eb] hover:bg-[#fafaf9] rounded-[6px] px-[18px] py-[12px] font-semibold text-[16px] leading-6 text-[#111827] cursor-pointer transition-colors"
              >
                Batal
              </button>
              <button
                type="button"
                onClick={handleConfirmCancel}
                disabled={cancelling}
                className="bg-[#b91c1c] hover:bg-[#991b1b] rounded-[6px] px-[18px] py-[12px] font-semibold text-[16px] leading-6 text-white cursor-pointer transition-colors disabled:opacity-50"
              >
                {cancelling ? 'Membatalkan...' : 'Ya, Batalkan'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}