import { useEffect, useRef, useState } from 'react'
import AdminSidebar from '../components/AdminSidebar'
import ToastSimpan from '../components/ToastSimpan'
import iconChevron from '../assets/KelolaBooking/chevron.svg'
import iconSearch from '../assets/KelolaBooking/search.svg'
import iconClose from '../assets/KelolaBooking/close.svg'
import {
  applyCancellations,
  cancelById,
  loadCancelledIds,
  saveCancelledId,
} from '../lib/bookingStore'

const INITIAL_BOOKINGS = [
  {
    id: 'BK-20261204-001',
    pelanggan: 'Udin Serudin',
    phone: '0812-3456-7890',
    lapangan: 'Futsal A1',
    sport: 'Futsal',
    tanggal: '04 Des 2026',
    isoDate: '2026-12-04',
    jam: '19.00–21.00',
    duration: '2 jam',
    total: 'Rp240.000',
    status: 'Terkonfirmasi',
    method: 'QRIS (GoPay)',
    payStatus: 'Paid',
    refCode: 'PAY-QRIS-992841',
    paidAt: '02 Des 2026, 14:22 WIB',
  },
  {
    id: 'BK-20261204-004',
    pelanggan: 'Rina Marlina',
    phone: '0813-9988-7766',
    lapangan: 'Padel D1',
    sport: 'Padel',
    tanggal: '04 Des 2026',
    isoDate: '2026-12-04',
    jam: '17.00–18.00',
    duration: '1 jam',
    total: 'Rp180.000',
    status: 'Menunggu',
    method: 'Transfer Bank (BCA VA)',
    payStatus: 'Pending',
    refCode: 'PAY-VA-441209',
    paidAt: 'Menunggu pembayaran',
  },
  {
    id: 'BK-20261205-002',
    pelanggan: 'Budi Santoso',
    phone: '0856-1122-3344',
    lapangan: 'Badminton B1',
    sport: 'Badminton',
    tanggal: '05 Des 2026',
    isoDate: '2026-12-05',
    jam: '09.00–11.00',
    duration: '2 jam',
    total: 'Rp120.000',
    status: 'Menunggu',
    method: 'E-Wallet (DANA)',
    payStatus: 'Pending',
    refCode: 'PAY-DANA-883102',
    paidAt: 'Menunggu pembayaran',
  },
  {
    id: 'BK-20261202-009',
    pelanggan: 'Dimas Pratama',
    phone: '0821-7766-5544',
    lapangan: 'Basket E1',
    sport: 'Basket',
    tanggal: '02 Des 2026',
    isoDate: '2026-12-02',
    jam: '20.00–22.00',
    duration: '2 jam',
    total: 'Rp300.000',
    status: 'Selesai',
    method: 'QRIS (OVO)',
    payStatus: 'Paid',
    refCode: 'PAY-QRIS-771204',
    paidAt: '01 Des 2026, 18:10 WIB',
  },
  {
    id: 'BK-20261201-012',
    pelanggan: 'Siti Rahma',
    phone: '0819-4455-6677',
    lapangan: 'Tenis C1',
    sport: 'Tenis Lapangan',
    tanggal: '01 Des 2026',
    isoDate: '2026-12-01',
    jam: '08.00–09.00',
    duration: '1 jam',
    total: 'Rp100.000',
    status: 'Dibatalkan',
    method: 'Tunai (Loket)',
    payStatus: 'Cancelled',
    refCode: 'PAY-CASH-110924',
    paidAt: '-',
  },
]

const STATUS_BADGE = {
  Terkonfirmasi: 'bg-[#dcfce7] text-[#166534]',
  Menunggu: 'bg-[#fef3c7] text-[#92400e]',
  Selesai: 'bg-[#dbeafe] text-[#1e40af]',
  Dibatalkan: 'bg-[#fee2e2] text-[#991b1b]',
}

const COURTS = ['Semua Lapangan', 'Futsal A1', 'Padel D1', 'Badminton B1', 'Basket E1', 'Tenis C1']
const STATUSES = ['Semua Status', 'Terkonfirmasi', 'Menunggu', 'Selesai', 'Dibatalkan']

const canCancelBooking = (b) => b.status === 'Menunggu' || b.status === 'Terkonfirmasi'
const toCancelled = (b) => ({ ...b, status: 'Dibatalkan', payStatus: 'Cancelled' })

// "Fetch" daftar dari sumber data (dasar + pembatalan yang sudah tersimpan).
const fetchBookings = () => applyCancellations(INITIAL_BOOKINGS, loadCancelledIds(), toCancelled)

export default function KelolaBooking() {
  const [bookings, setBookings] = useState(fetchBookings)
  const [startDate, setStartDate] = useState('2026-12-01')
  const [endDate, setEndDate] = useState('2026-12-10')
  const [courtFilter, setCourtFilter] = useState('Semua Lapangan')
  const [statusFilter, setStatusFilter] = useState('Semua Status')
  const [search, setSearch] = useState('')
  const [selectedId, setSelectedId] = useState(null)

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

  const handleConfirm = (id) => {
    // Hanya booking Menunggu yang bisa dikonfirmasi (Dibatalkan tidak bisa "hidup" lagi).
    setBookings((prev) =>
      prev.map((b) =>
        b.id === id && b.status === 'Menunggu'
          ? { ...b, status: 'Terkonfirmasi', payStatus: 'Paid', paidAt: '03 Des 2026, 23:25 WIB' }
          : b,
      ),
    )
    showToast('Perubahan tersimpan')
  }

  const handleCancel = (id) => {
    const { changed } = cancelById(bookings, id, canCancelBooking, toCancelled)
    setSelectedId(null) // reset panel detail setelah aksi selesai
    if (!changed) return
    saveCancelledId(id) // simpan agar tidak hilang saat halaman dibuka ulang
    setBookings(fetchBookings()) // refetch dari sumber data
    showToast('Perubahan tersimpan')
  }

  const filtered = bookings.filter((b) => {
    if (startDate && b.isoDate < startDate) return false
    if (endDate && b.isoDate > endDate) return false
    if (courtFilter !== 'Semua Lapangan' && b.lapangan !== courtFilter) return false
    if (statusFilter !== 'Semua Status' && b.status !== statusFilter) return false
    const q = search.trim().toLowerCase()
    if (q && !b.id.toLowerCase().includes(q) && !b.pelanggan.toLowerCase().includes(q)) {
      return false
    }
    return true
  })

  const selectedBooking = bookings.find((b) => b.id === selectedId) || null

  return (
    <div className="min-h-screen bg-[#fafaf9] flex w-full">
      <AdminSidebar active="booking" />

      <main className="flex-1 min-w-0 p-8 flex flex-col gap-6">
        <div className="flex flex-col gap-1 w-full">
          <h1 className="font-bold text-[36px] leading-[44px] tracking-[-0.75px] text-[#111827]">
            Kelola Booking
          </h1>
          <p className="text-[16px] leading-6 text-[#6b7280]">
            Pantau transaksi booking lapangan, konfirmasi pembayaran, dan periksa rincian pesanan.
          </p>
        </div>

        <section className="bg-white border border-[#e5e7eb] shadow-[0px_1px_1.5px_rgba(17,24,39,0.06)] p-[17px] w-full">
          <div className="grid grid-cols-5 gap-3 items-end w-full">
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
                  {COURTS.map((c) => (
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
              {filtered.length === 0 ? (
                <tr>
                  <td colSpan={8} className="px-4 py-10 text-center text-[16px] text-[#6b7280]">
                    Tidak ada booking yang sesuai dengan filter.
                  </td>
                </tr>
              ) : (
                filtered.map((row) => {
                  const canConfirm = row.status === 'Menunggu'
                  const canCancel = canCancelBooking(row)
                  const isCancelled = row.status === 'Dibatalkan'

                  return (
                    <tr
                      key={row.id}
                      onClick={() => setSelectedId(row.id)}
                      className={`cursor-pointer transition-colors ${
                        selectedId === row.id ? 'bg-[#fffbeb]' : 'bg-white hover:bg-[#fafaf9]'
                      }`}
                    >
                      <td className="px-3 py-[22.5px] font-semibold text-[16px] leading-6 text-[#111827] whitespace-nowrap">
                        {row.id}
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
                          className={`inline-flex items-center px-3 py-1 rounded-full font-semibold text-[12px] leading-4 tracking-[0.25px] ${
                            STATUS_BADGE[row.status]
                          }`}
                        >
                          {row.status}
                        </span>
                      </td>
                      <td
                        className="px-3 py-[14.5px] text-right whitespace-nowrap"
                        onClick={(e) => e.stopPropagation()}
                      >
                        {!isCancelled && (
                        <div className="flex gap-2 items-center justify-end">
                          <button
                            type="button"
                            disabled={!canConfirm}
                            onClick={() => handleConfirm(row.id)}
                            className={`h-[40px] px-3 font-medium text-[14px] leading-5 transition-colors ${
                              canConfirm
                                ? 'bg-[#f59e0b] hover:bg-[#d97706] text-[#111827] cursor-pointer'
                                : 'bg-[#f3f4f6] text-[#4b5563] cursor-not-allowed'
                            }`}
                          >
                            Konfirmasi
                          </button>
                          <button
                            type="button"
                            disabled={!canCancel}
                            onClick={() => handleCancel(row.id)}
                            className={`h-[40px] px-3 font-medium text-[14px] leading-5 transition-colors ${
                              canCancel
                                ? 'bg-[#fee2e2] hover:bg-[#fecaca] text-[#991b1b] cursor-pointer'
                                : 'bg-[#f3f4f6] text-[#4b5563] cursor-not-allowed'
                            }`}
                          >
                            Batalkan
                          </button>
                        </div>
                        )}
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
                    {selectedBooking.id}
                  </h2>
                  <span
                    className={`inline-flex items-center px-3 py-1 rounded-full font-semibold text-[12px] leading-4 tracking-[0.25px] ${
                      STATUS_BADGE[selectedBooking.status]
                    }`}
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
                    <span className="text-[16px] text-[#6b7280]">No. Telepon</span>
                    <span className="text-[16px] text-[#111827]">{selectedBooking.phone}</span>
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
                      className={`inline-flex items-center px-3 py-1 rounded-full font-semibold text-[12px] leading-4 tracking-[0.25px] ${
                        selectedBooking.payStatus === 'Paid'
                          ? 'bg-[#dcfce7] text-[#166534]'
                          : selectedBooking.payStatus === 'Cancelled'
                            ? 'bg-[#fee2e2] text-[#991b1b]'
                            : 'bg-[#fef3c7] text-[#92400e]'
                      }`}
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

            {selectedBooking.status !== 'Dibatalkan' && (
            <div className="border-t border-[#e5e7eb] px-6 py-4 flex gap-3">
              <button
                type="button"
                disabled={
                  selectedBooking.status !== 'Menunggu' &&
                  selectedBooking.status !== 'Terkonfirmasi'
                }
                onClick={() => handleCancel(selectedBooking.id)}
                className={`flex-1 h-[48px] px-4 font-semibold text-[16px] transition-colors ${
                  selectedBooking.status === 'Menunggu' ||
                  selectedBooking.status === 'Terkonfirmasi'
                    ? 'bg-[#fee2e2] hover:bg-[#fecaca] text-[#991b1b] cursor-pointer'
                    : 'bg-[#f3f4f6] text-[#4b5563] cursor-not-allowed'
                }`}
              >
                Batalkan
              </button>
              <button
                type="button"
                disabled={selectedBooking.status !== 'Menunggu'}
                onClick={() => handleConfirm(selectedBooking.id)}
                className={`flex-1 h-[48px] px-4 font-semibold text-[16px] transition-colors ${
                  selectedBooking.status === 'Menunggu'
                    ? 'bg-[#f59e0b] hover:bg-[#d97706] text-[#111827] cursor-pointer'
                    : 'bg-[#f3f4f6] text-[#4b5563] cursor-not-allowed'
                }`}
              >
                Konfirmasi
              </button>
            </div>
            )}
          </aside>
        </div>
      )}

      <ToastSimpan visible={toastVisible} message={toastMsg} />
    </div>
  )
}
