import { useEffect, useRef, useState } from 'react'
import AdminSidebar from '../components/AdminSidebar'
import ToastSimpan from '../components/ToastSimpan'
import { apiRequest } from '../lib/api'
import iconChevron from '../assets/KelolaBooking/chevron.svg'
import iconSearch from '../assets/KelolaBooking/search.svg'
import iconClose from '../assets/KelolaBooking/close.svg'

const STATUS_MAP = {
  confirmed: { label: 'Terkonfirmasi', cls: 'bg-[#dcfce7] text-[#166534]' },
  pending: { label: 'Menunggu', cls: 'bg-[#fef3c7] text-[#92400e]' },
  completed: { label: 'Selesai', cls: 'bg-[#dbeafe] text-[#1e40af]' },
  cancelled: { label: 'Dibatalkan', cls: 'bg-[#fee2e2] text-[#991b1b]' },
  expired: { label: 'Kedaluwarsa', cls: 'bg-[#f3f4f6] text-[#4b5563]' },
}

const PAY_STATUS_MAP = {
  success: { label: 'Paid', cls: 'bg-[#dcfce7] text-[#166534]' },
  pending: { label: 'Pending', cls: 'bg-[#fef3c7] text-[#92400e]' },
  failed: { label: 'Failed', cls: 'bg-[#fee2e2] text-[#991b1b]' },
}

const STATUSES = ['Semua Status', 'Terkonfirmasi', 'Menunggu', 'Selesai', 'Dibatalkan', 'Kedaluwarsa']

const formatRupiah = (n) => 'Rp' + (Number(n) || 0).toLocaleString('id-ID')
const padTime = (t) => (t ? String(t).slice(0, 5).replace(':', '.') : '00.00')

function formatDisplayDate(iso) {
  if (!iso) return '-'
  const clean = String(iso).slice(0, 10)
  const d = new Date(`${clean}T00:00:00`)
  if (Number.isNaN(d.getTime())) return clean
  return d.toLocaleDateString('id-ID', { day: '2-digit', month: 'short', year: 'numeric' })
}

function formatDateTime(ts) {
  if (!ts) return '-'
  const d = new Date(ts)
  if (Number.isNaN(d.getTime())) return String(ts)
  return (
    d.toLocaleDateString('id-ID', { day: '2-digit', month: 'short', year: 'numeric' }) +
    ', ' +
    d.toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' }).replace(':', '.') +
    ' WIB'
  )
}

function hasBookingEnded(isoDate, endTime) {
  if (!isoDate || !endTime) return false
  const cleanDate = String(isoDate).slice(0, 10)
  const cleanTime = String(endTime).slice(0, 5)
  const end = new Date(`${cleanDate}T${cleanTime}:00`)
  return !Number.isNaN(end.getTime()) && end.getTime() <= Date.now()
}

function normalizeBooking(b) {
  const statusInfo = STATUS_MAP[b.status] || {
    label: b.status,
    cls: 'bg-[#f3f4f6] text-[#4b5563]',
  }
  const payRaw = b.payment?.status || (b.status === 'cancelled' ? 'failed' : 'pending')
  const payInfo = PAY_STATUS_MAP[payRaw] || {
    label: payRaw,
    cls: 'bg-[#f3f4f6] text-[#4b5563]',
  }
  const isoDate = String(b.booking_date || '').slice(0, 10)

  return {
    id: b.id,
    code: b.booking_code,
    rawStatus: b.status,
    status: statusInfo.label,
    statusCls: statusInfo.cls,
    pelanggan: b.user?.name || '-',
    email: b.user?.email || '-',
    lapangan: b.field?.name || '-',
    sport: b.field?.sport?.name || '-',
    tanggal: formatDisplayDate(isoDate),
    isoDate,
    jam: `${padTime(b.start_time)}–${padTime(b.end_time)}`,
    endTime: b.end_time,
    duration: `${b.duration_hours || 1} jam`,
    total: formatRupiah(b.total_price),
    method: b.payment?.payment_method || '-',
    payStatus: payInfo.label,
    payStatusCls: payInfo.cls,
    refCode: b.payment?.reference_code || '-',
    paidAt: b.payment?.paid_at ? formatDateTime(b.payment.paid_at) : 'Belum dibayar',
  }
}

export default function KelolaBooking() {
  const [bookings, setBookings] = useState([])
  const [courts, setCourts] = useState(['Semua Lapangan'])
  const [startDate, setStartDate] = useState('')
  const [endDate, setEndDate] = useState('')
  const [courtFilter, setCourtFilter] = useState('Semua Lapangan')
  const [statusFilter, setStatusFilter] = useState('Semua Status')
  const [search, setSearch] = useState('')
  const [selectedId, setSelectedId] = useState(null)
  const [loading, setLoading] = useState(true)
  const [updating, setUpdating] = useState(false)

  const [toastVisible, setToastVisible] = useState(false)
  const [toastMsg, setToastMsg] = useState('Perubahan tersimpan')
  const timerRef = useRef(null)

  useEffect(() => {
    return () => {
      if (timerRef.current) clearTimeout(timerRef.current)
    }
  }, [])

  const showToast = (msg) => {
    setToastMsg(msg)
    setToastVisible(true)
    if (timerRef.current) clearTimeout(timerRef.current)
    timerRef.current = setTimeout(() => setToastVisible(false), 2500)
  }

  async function loadData() {
    setLoading(true)
    try {
      const [bookingsRes, fieldsRes] = await Promise.all([
        apiRequest('/admin/bookings?per_page=100'),
        apiRequest('/admin/fields'),
      ])
      const payload = bookingsRes?.data || bookingsRes
      const rows = Array.isArray(payload) ? payload : payload?.data || []
      setBookings(rows.map(normalizeBooking))

      const fieldList = Array.isArray(fieldsRes) ? fieldsRes : fieldsRes?.data || []
      setCourts(['Semua Lapangan', ...fieldList.map((f) => f.name)])
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    loadData()
  }, [])

  const handleUpdateStatus = async (bookingId, targetStatus) => {
    if (updating) return
    setUpdating(true)
    try {
      const res = await apiRequest(`/admin/bookings/${bookingId}/status`, {
        method: 'PATCH',
        body: { status: targetStatus },
      })
      const updated = normalizeBooking(res.data || res)
      setBookings((prev) => prev.map((b) => (b.id === bookingId ? updated : b)))
      showToast(
        targetStatus === 'completed'
          ? 'Booking ditandai selesai'
          : 'Booking berhasil dibatalkan',
      )
    } catch (err) {
      showToast(err.message || 'Transisi status tidak diperbolehkan')
    } finally {
      setUpdating(false)
    }
  }

  const filtered = bookings.filter((b) => {
    if (startDate && b.isoDate < startDate) return false
    if (endDate && b.isoDate > endDate) return false
    if (courtFilter !== 'Semua Lapangan' && b.lapangan !== courtFilter) return false
    if (statusFilter !== 'Semua Status' && b.status !== statusFilter) return false
    const q = search.trim().toLowerCase()
    if (q && !b.code.toLowerCase().includes(q) && !b.pelanggan.toLowerCase().includes(q)) {
      return false
    }
    return true
  })

  const selectedBooking = bookings.find((b) => b.id === selectedId) || null

  return (
    <div className="min-h-screen bg-[#fafaf9] flex flex-col lg:flex-row w-full">
      <AdminSidebar active="booking" />

      <main className="flex-1 min-w-0 p-4 sm:p-6 lg:p-8 flex flex-col gap-6">
        <div className="flex flex-col gap-1 w-full">
          <h1 className="font-bold text-[36px] leading-[44px] tracking-[-0.75px] text-[#111827]">
            Kelola Booking
          </h1>
          <p className="text-[16px] leading-6 text-[#6b7280]">
            Pantau transaksi booking lapangan, selesaikan jadwal, dan periksa rincian pesanan.
          </p>
        </div>

        <section className="bg-white border border-[#e5e7eb] shadow-[0px_1px_1.5px_rgba(17,24,39,0.06)] p-[17px] w-full">
          <div className="grid grid-cols-1 md:grid-cols-5 gap-3 items-end w-full">
            <label className="flex flex-col gap-[6px]">
              <span className="font-semibold text-[12px] leading-4 tracking-[0.25px] text-[#6b7280]">
                Dari Tanggal
              </span>
              <input
                type="date"
                value={startDate}
                onChange={(e) => setStartDate(e.target.value)}
                className="bg-white border border-[#e5e7eb] h-[48px] px-[13px] text-[16px] text-[#111827] focus:outline-none focus:border-[#f59e0b]"
              />
            </label>

            <label className="flex flex-col gap-[6px]">
              <span className="font-semibold text-[12px] leading-4 tracking-[0.25px] text-[#6b7280]">
                Sampai Tanggal
              </span>
              <input
                type="date"
                value={endDate}
                onChange={(e) => setEndDate(e.target.value)}
                className="bg-white border border-[#e5e7eb] h-[48px] px-[13px] text-[16px] text-[#111827] focus:outline-none focus:border-[#f59e0b]"
              />
            </label>

            <label className="flex flex-col gap-[6px]">
              <span className="font-semibold text-[12px] leading-4 tracking-[0.25px] text-[#6b7280]">
                Lapangan
              </span>
              <div className="relative w-full">
                <select
                  value={courtFilter}
                  onChange={(e) => setCourtFilter(e.target.value)}
                  className="appearance-none bg-white border border-[#e5e7eb] h-[48px] w-full pl-[13px] pr-10 text-[16px] text-[#111827] focus:outline-none focus:border-[#f59e0b] cursor-pointer"
                >
                  {courts.map((c) => (
                    <option key={c} value={c}>
                      {c}
                    </option>
                  ))}
                </select>
                <img
                  src={iconChevron}
                  alt=""
                  className="size-6 absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none"
                />
              </div>
            </label>

            <label className="flex flex-col gap-[6px]">
              <span className="font-semibold text-[12px] leading-4 tracking-[0.25px] text-[#6b7280]">
                Status
              </span>
              <div className="relative w-full">
                <select
                  value={statusFilter}
                  onChange={(e) => setStatusFilter(e.target.value)}
                  className="appearance-none bg-white border border-[#e5e7eb] h-[48px] w-full pl-[13px] pr-10 text-[16px] text-[#111827] focus:outline-none focus:border-[#f59e0b] cursor-pointer"
                >
                  {STATUSES.map((s) => (
                    <option key={s} value={s}>
                      {s}
                    </option>
                  ))}
                </select>
                <img
                  src={iconChevron}
                  alt=""
                  className="size-6 absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none"
                />
              </div>
            </label>

            <label className="flex flex-col gap-[6px]">
              <span className="font-semibold text-[12px] leading-4 tracking-[0.25px] text-[#6b7280]">
                Cari
              </span>
              <div className="relative w-full">
                <img
                  src={iconSearch}
                  alt=""
                  className="size-5 absolute left-3 top-[14px] pointer-events-none"
                />
                <input
                  type="text"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="Kode atau nama..."
                  className="bg-white border border-[#e5e7eb] h-[48px] w-full pl-[40px] pr-3 text-[16px] text-[#111827] placeholder:text-[#6b7280] focus:outline-none focus:border-[#f59e0b]"
                />
              </div>
            </label>
          </div>
        </section>

        <section className="bg-white border border-[#e5e7eb] shadow-[0px_1px_3px_0px_rgba(17,24,39,0.06)] overflow-x-auto w-full">
          <table className="w-full border-collapse text-left">
            <thead>
              <tr className="bg-[#fafaf9] border-b border-[#e5e7eb]">
                <th className="px-3 py-[14px] font-medium text-[14px] leading-5 text-[#6b7280]">Kode Booking</th>
                <th className="px-3 py-[14px] font-medium text-[14px] leading-5 text-[#6b7280]">Pelanggan</th>
                <th className="px-3 py-[14px] font-medium text-[14px] leading-5 text-[#6b7280]">Lapangan</th>
                <th className="px-3 py-[14px] font-medium text-[14px] leading-5 text-[#6b7280]">Tanggal</th>
                <th className="px-3 py-[14px] font-medium text-[14px] leading-5 text-[#6b7280]">Jam</th>
                <th className="px-3 py-[14px] font-medium text-[14px] leading-5 text-[#6b7280]">Total</th>
                <th className="px-3 py-[14px] font-medium text-[14px] leading-5 text-[#6b7280]">Status</th>
                <th className="px-3 py-[14px] font-medium text-[14px] leading-5 text-[#6b7280] text-right">Aksi</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#e5e7eb]">
              {loading ? (
                <tr>
                  <td colSpan={8} className="px-4 py-10 text-center text-[16px] text-[#6b7280]">
                    Memuat data booking...
                  </td>
                </tr>
              ) : filtered.length === 0 ? (
                <tr>
                  <td colSpan={8} className="px-4 py-10 text-center text-[16px] text-[#6b7280]">
                    Tidak ada booking yang sesuai dengan filter.
                  </td>
                </tr>
              ) : (
                filtered.map((row) => {
                  const canComplete =
                    row.rawStatus === 'confirmed' && hasBookingEnded(row.isoDate, row.endTime)
                  const canCancel = row.rawStatus === 'pending'

                  return (
                    <tr
                      key={row.id}
                      onClick={() => setSelectedId(row.id)}
                      className={`cursor-pointer transition-colors ${
                        selectedId === row.id ? 'bg-[#fffbeb]' : 'bg-white hover:bg-[#fafaf9]'
                      }`}
                    >
                      <td className="px-3 py-[22.5px] font-semibold text-[16px] leading-6 text-[#111827] whitespace-nowrap">
                        {row.code}
                      </td>
                      <td className="px-3 py-[22.5px] text-[16px] leading-6 text-[#111827] whitespace-nowrap">
                        {row.pelanggan}
                      </td>
                      <td className="px-3 py-[22.5px] text-[16px] leading-6 text-[#111827] whitespace-nowrap">
                        {row.lapangan}
                      </td>
                      <td className="px-3 py-[22.5px] text-[16px] leading-6 text-[#6b7280] whitespace-nowrap">
                        {row.tanggal}
                      </td>
                      <td className="px-3 py-[22.5px] text-[16px] leading-6 text-[#6b7280] whitespace-nowrap">
                        {row.jam}
                      </td>
                      <td className="px-3 py-[22.5px] font-semibold text-[16px] leading-6 text-[#111827] whitespace-nowrap">
                        {row.total}
                      </td>
                      <td className="px-3 py-[21.5px] whitespace-nowrap">
                        <span
                          className={`inline-flex items-center px-3 py-1 rounded-full font-semibold text-[12px] leading-4 tracking-[0.25px] ${row.statusCls}`}
                        >
                          {row.status}
                        </span>
                      </td>
                      <td
                        className="px-3 py-[14.5px] text-right whitespace-nowrap"
                        onClick={(e) => e.stopPropagation()}
                      >
                        <div className="flex gap-2 items-center justify-end">
                          <button
                            type="button"
                            disabled={!canComplete || updating}
                            onClick={() => handleUpdateStatus(row.id, 'completed')}
                            className={`h-[40px] px-3 font-medium text-[14px] leading-5 transition-colors ${
                              canComplete
                                ? 'bg-[#f59e0b] hover:bg-[#d97706] text-[#111827] cursor-pointer'
                                : 'bg-[#f3f4f6] text-[#9ca3af] cursor-not-allowed'
                            }`}
                          >
                            Selesaikan
                          </button>
                          <button
                            type="button"
                            disabled={!canCancel || updating}
                            onClick={() => handleUpdateStatus(row.id, 'cancelled')}
                            className={`h-[40px] px-3 font-medium text-[14px] leading-5 transition-colors ${
                              canCancel
                                ? 'bg-[#fee2e2] hover:bg-[#fecaca] text-[#991b1b] cursor-pointer'
                                : 'bg-[#f3f4f6] text-[#9ca3af] cursor-not-allowed'
                            }`}
                          >
                            Batalkan
                          </button>
                        </div>
                      </td>
                    </tr>
                  )
                })
              )}
            </tbody>
          </table>
        </section>
      </main>

      {selectedBooking && (
        <div
          className="fixed inset-0 z-40 flex justify-end bg-[rgba(17,24,39,0.25)]"
          role="dialog"
          aria-modal="true"
          aria-labelledby="drawer-detail-title"
          onClick={() => setSelectedId(null)}
        >
          <aside
            onClick={(e) => e.stopPropagation()}
            className="bg-white border-l border-[#e5e7eb] w-[448px] max-w-full h-full flex flex-col shadow-[0px_20px_25px_-5px_rgba(0,0,0,0.1),0px_8px_10px_-6px_rgba(0,0,0,0.1)]"
          >
            <div className="border-b border-[#e5e7eb] px-6 py-4 flex items-center justify-between">
              <div className="flex flex-col gap-1">
                <span className="font-semibold text-[12px] leading-4 tracking-[0.25px] text-[#6b7280]">
                  Detail Booking
                </span>
                <div className="flex gap-[10px] items-center">
                  <h2
                    id="drawer-detail-title"
                    className="font-semibold text-[18px] leading-[26px] tracking-[-0.15px] text-[#111827]"
                  >
                    {selectedBooking.code}
                  </h2>
                  <span
                    className={`inline-flex items-center px-3 py-1 rounded-full font-semibold text-[12px] leading-4 tracking-[0.25px] ${selectedBooking.statusCls}`}
                  >
                    {selectedBooking.status}
                  </span>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setSelectedId(null)}
                aria-label="Tutup panel detail"
                className="bg-[#fafaf9] border border-[#e5e7eb] hover:bg-[#f3f4f6] size-[40px] flex items-center justify-center cursor-pointer"
              >
                <img src={iconClose} alt="" className="size-5" />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto p-6 flex flex-col gap-6">
              <section className="flex flex-col gap-3">
                <h3 className="font-semibold text-[18px] leading-[26px] tracking-[-0.15px] text-[#111827]">
                  Rincian Booking
                </h3>
                <div className="bg-[#fafaf9] border border-[#e5e7eb] p-[17px] flex flex-col gap-3">
                  <div className="flex items-center justify-between">
                    <span className="text-[16px] text-[#6b7280]">Pelanggan</span>
                    <span className="font-semibold text-[16px] text-[#111827]">
                      {selectedBooking.pelanggan}
                    </span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-[16px] text-[#6b7280]">Email</span>
                    <span className="text-[16px] text-[#111827]">{selectedBooking.email}</span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-[16px] text-[#6b7280]">Lapangan</span>
                    <span className="font-semibold text-[16px] text-[#111827]">
                      {selectedBooking.lapangan} — {selectedBooking.sport}
                    </span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-[16px] text-[#6b7280]">Tanggal</span>
                    <span className="text-[16px] text-[#111827]">{selectedBooking.tanggal}</span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-[16px] text-[#6b7280]">Jam Main</span>
                    <span className="text-[16px] text-[#111827]">
                      {selectedBooking.jam} ({selectedBooking.duration})
                    </span>
                  </div>
                  <div className="border-t border-[#e5e7eb] pt-[13px] flex items-center justify-between">
                    <span className="font-semibold text-[18px] leading-[26px] text-[#111827]">
                      Total
                    </span>
                    <span className="font-bold text-[28px] leading-[36px] tracking-[-0.5px] text-[#111827]">
                      {selectedBooking.total}
                    </span>
                  </div>
                </div>
              </section>

              <section className="flex flex-col gap-3">
                <h3 className="font-semibold text-[18px] leading-[26px] tracking-[-0.15px] text-[#111827]">
                  Data Pembayaran
                </h3>
                <div className="bg-[#fafaf9] border border-[#e5e7eb] p-[17px] flex flex-col gap-3">
                  <div className="flex items-center justify-between">
                    <span className="text-[16px] text-[#6b7280]">Metode</span>
                    <span className="font-semibold text-[16px] text-[#111827]">
                      {selectedBooking.method}
                    </span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-[16px] text-[#6b7280]">Jumlah</span>
                    <span className="font-semibold text-[16px] text-[#111827]">
                      {selectedBooking.total}
                    </span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-[16px] text-[#6b7280]">Status</span>
                    <span
                      className={`inline-flex items-center px-3 py-1 rounded-full font-semibold text-[12px] leading-4 tracking-[0.25px] ${selectedBooking.payStatusCls}`}
                    >
                      {selectedBooking.payStatus}
                    </span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-[16px] text-[#6b7280]">Kode Referensi</span>
                    <span className="font-medium text-[14px] text-[#111827]">
                      {selectedBooking.refCode}
                    </span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-[16px] text-[#6b7280]">Waktu Bayar</span>
                    <span className="text-[16px] text-[#111827]">{selectedBooking.paidAt}</span>
                  </div>
                </div>
              </section>
            </div>

            <div className="border-t border-[#e5e7eb] px-6 py-4 flex gap-3">
              <button
                type="button"
                disabled={selectedBooking.rawStatus !== 'pending' || updating}
                onClick={() => handleUpdateStatus(selectedBooking.id, 'cancelled')}
                className={`flex-1 h-[48px] px-4 font-semibold text-[16px] transition-colors ${
                  selectedBooking.rawStatus === 'pending'
                    ? 'bg-[#fee2e2] hover:bg-[#fecaca] text-[#991b1b] cursor-pointer'
                    : 'bg-[#f3f4f6] text-[#9ca3af] cursor-not-allowed'
                }`}
              >
                Batalkan
              </button>
              <button
                type="button"
                disabled={
                  !(
                    selectedBooking.rawStatus === 'confirmed' &&
                    hasBookingEnded(selectedBooking.isoDate, selectedBooking.endTime)
                  ) || updating
                }
                onClick={() => handleUpdateStatus(selectedBooking.id, 'completed')}
                className={`flex-1 h-[48px] px-4 font-semibold text-[16px] transition-colors ${
                  selectedBooking.rawStatus === 'confirmed' &&
                  hasBookingEnded(selectedBooking.isoDate, selectedBooking.endTime)
                    ? 'bg-[#f59e0b] hover:bg-[#d97706] text-[#111827] cursor-pointer'
                    : 'bg-[#f3f4f6] text-[#9ca3af] cursor-not-allowed'
                }`}
              >
                Selesaikan
              </button>
            </div>
          </aside>
        </div>
      )}

      <ToastSimpan visible={toastVisible} message={toastMsg} />
    </div>
  )
}