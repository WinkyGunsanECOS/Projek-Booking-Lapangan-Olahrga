import { useState } from 'react'
import { Link } from 'react-router-dom'
import UserNavbar from '../components/UserNavbar'
import PelangganFooter from '../components/PelangganFooter'
import iconSearch from '../assets/RiwayatBooking/imgContainer.svg'
import dashAction from '../assets/RiwayatBooking/imgData.svg'
import dashActionLast from '../assets/RiwayatBooking/imgData1.svg'
import {
  applyCancellations,
  cancelById,
  loadCancelledIds,
  saveCancelledId,
} from '../lib/bookingStore'

const INITIAL_BOOKINGS = [
  {
    id: 'BK-20261204-002',
    lapangan: 'Padel D1',
    jadwal: 'Jum, 4 Des 2026 · 18.00–19.00',
    total: 'Rp180.000',
    status: 'pending',
  },
  {
    id: 'BK-20261204-001',
    lapangan: 'Futsal A1',
    jadwal: 'Jum, 4 Des 2026 · 19.00–21.00',
    total: 'Rp240.000',
    status: 'confirmed',
  },
  {
    id: 'BK-20261129-014',
    lapangan: 'Badminton B2',
    jadwal: 'Min, 29 Nov 2026 · 09.00–11.00',
    total: 'Rp120.000',
    status: 'completed',
  },
  {
    id: 'BK-20261125-008',
    lapangan: 'Basket E1',
    jadwal: 'Rab, 25 Nov 2026 · 20.00–21.00',
    total: 'Rp150.000',
    status: 'cancelled',
  },
  {
    id: 'BK-20261120-003',
    lapangan: 'Tenis C1',
    jadwal: 'Jum, 20 Nov 2026 · 16.00–17.00',
    total: 'Rp100.000',
    status: 'expired',
  },
]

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

const canCancel = (b) => b.status === 'pending' || b.status === 'confirmed'
const toCancelled = (b) => ({ ...b, status: 'cancelled' })

// "Fetch" daftar dari sumber data (dasar + pembatalan yang sudah tersimpan).
const fetchBookings = () => applyCancellations(INITIAL_BOOKINGS, loadCancelledIds(), toCancelled)

export default function RiwayatBooking() {
  const [bookings, setBookings] = useState(fetchBookings)
  const [activeTab, setActiveTab] = useState('all')
  const [search, setSearch] = useState('')
  const [cancelTargetId, setCancelTargetId] = useState(null)
  // Selalu diturunkan dari daftar terbaru berdasarkan ID, bukan menyimpan salinan baris lama.
  const cancelTarget = bookings.find((b) => b.id === cancelTargetId) || null

  const filtered = bookings.filter((b) => {
    const matchTab = activeTab === 'all' || b.status === activeTab
    const q = search.trim().toLowerCase()
    const matchQuery =
      !q || b.id.toLowerCase().includes(q) || b.lapangan.toLowerCase().includes(q)
    return matchTab && matchQuery
  })

  const handleConfirmCancel = () => {
    const id = cancelTargetId
    setCancelTargetId(null) // reset modal baik sukses maupun tidak
    if (!id) return
    const { changed } = cancelById(bookings, id, canCancel, toCancelled)
    if (!changed) return
    saveCancelledId(id) // simpan agar tidak hilang saat halaman dibuka ulang
    setBookings(fetchBookings()) // refetch dari sumber data
  }

  return (
    <div className="min-h-screen bg-[#fafaf9] flex flex-col justify-between">
      <UserNavbar active="riwayat" />

      <main className="w-full px-[120px] flex-1">
        <div className="max-w-[1200px] mx-auto w-full px-6 pt-[48px] pb-[201px] flex flex-col gap-6">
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

            <label className="relative w-[288px] block">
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
                  <th className="p-4 font-medium text-[14px] leading-5 text-[#6b7280] w-[198px]">
                    Kode
                  </th>
                  <th className="p-4 font-medium text-[14px] leading-5 text-[#6b7280] w-[145px]">
                    Lapangan
                  </th>
                  <th className="p-4 font-medium text-[14px] leading-5 text-[#6b7280] w-[304px]">
                    Tanggal &amp; Jam
                  </th>
                  <th className="p-4 font-medium text-[14px] leading-5 text-[#6b7280] w-[126px]">
                    Total
                  </th>
                  <th className="p-4 font-medium text-[14px] leading-5 text-[#6b7280] w-[148px]">
                    Status
                  </th>
                  <th className="p-4 font-medium text-[14px] leading-5 text-[#6b7280] text-right w-[230px]">
                    Aksi
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#e5e7eb]">
                {filtered.length === 0 ? (
                  <tr>
                    <td colSpan={6} className="px-4 py-10 text-center text-[16px] text-[#6b7280]">
                      Tidak ada riwayat booking yang cocok dengan filter Anda.
                    </td>
                  </tr>
                ) : (
                  filtered.map((row, idx) => {
                    const badge = STATUS_BADGE[row.status]
                    const hasButtons = row.status === 'pending' || row.status === 'confirmed'
                    const isLast = idx === filtered.length - 1
                    return (
                      <tr key={row.id} className="bg-white">
                        <td className={`px-4 ${hasButtons ? 'py-[28.5px]' : 'py-[17.5px]'} font-semibold text-[16px] leading-6 text-[#111827] whitespace-nowrap`}>
                          {row.id}
                        </td>
                        <td className={`px-4 ${hasButtons ? 'py-[28.5px]' : 'py-[17.5px]'} text-[16px] leading-6 text-[#111827] whitespace-nowrap`}>
                          {row.lapangan}
                        </td>
                        <td className={`px-4 ${hasButtons ? 'py-[28.5px]' : 'py-[17.5px]'} text-[16px] leading-6 text-[#6b7280] whitespace-nowrap`}>
                          {row.jadwal}
                        </td>
                        <td className={`px-4 ${hasButtons ? 'py-[28.5px]' : 'py-[17.5px]'} font-semibold text-[16px] leading-6 text-[#111827] whitespace-nowrap`}>
                          {row.total}
                        </td>
                        <td className={`px-4 ${hasButtons ? 'py-[28.5px]' : 'py-[17.5px]'} whitespace-nowrap`}>
                          <span className={`inline-flex items-center px-3 py-1 rounded-full font-semibold text-[12px] leading-4 tracking-[0.25px] ${badge.cls}`}>
                            {badge.label}
                          </span>
                        </td>
                        <td className={`px-4 ${hasButtons ? 'py-[16.5px]' : 'py-0'} text-right whitespace-nowrap`}>
                          {row.status === 'pending' ? (
                            <div className="flex gap-2 items-center justify-end">
                              <Link
                                to="/pembayaran"
                                className="bg-[#f59e0b] hover:bg-[#d97706] h-[48px] px-4 inline-flex items-center justify-center font-semibold text-[16px] leading-6 text-[#111827] transition-colors"
                              >
                                Bayar
                              </Link>
                              <button
                                type="button"
                                onClick={() => setCancelTargetId(row.id)}
                                className="bg-white border border-[#e5e7eb] hover:bg-[#fafaf9] h-[48px] px-4 inline-flex items-center justify-center font-semibold text-[16px] leading-6 text-[#111827] cursor-pointer transition-colors"
                              >
                                Batalkan
                              </button>
                            </div>
                          ) : row.status === 'confirmed' ? (
                            <div className="flex justify-end">
                              <Link
                                to="/pembayaran-berhasil"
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
                Apakah Anda yakin ingin membatalkan booking ini? Tindakan ini tidak dapat diurungkan.
              </p>
            </div>
            <div className="flex gap-3 items-center justify-end">
              <button
                type="button"
                onClick={() => setCancelTargetId(null)}
                className="bg-white border border-[#e5e7eb] hover:bg-[#fafaf9] rounded-[6px] px-[18px] py-[12px] font-semibold text-[16px] leading-6 text-[#111827] cursor-pointer transition-colors"
              >
                Batal
              </button>
              <button
                type="button"
                onClick={handleConfirmCancel}
                className="bg-[#b91c1c] hover:bg-[#991b1b] rounded-[6px] px-[18px] py-[12px] font-semibold text-[16px] leading-6 text-white cursor-pointer transition-colors"
              >
                Ya, Batalkan
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
