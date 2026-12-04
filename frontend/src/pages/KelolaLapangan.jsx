import { useState } from 'react'
import AdminSidebar from '../components/AdminSidebar'
import iconPlus from '../assets/KelolaLapangan/icon-plus.svg'
import iconSearch from '../assets/KelolaLapangan/icon-search.svg'
import imgFutsalA1 from '../assets/DaftarLapangan/futsal-a1.png'
import imgBadmintonB1 from '../assets/DaftarLapangan/badminton-b1.png'
import imgTenisC1 from '../assets/DaftarLapangan/tenis-c1.png'
import imgPadelD1 from '../assets/DaftarLapangan/padel-d1.png'
import imgBasketE1 from '../assets/DaftarLapangan/basket-e1.png'

const TABS = ['Semua', 'Futsal', 'Badminton', 'Tenis Lapangan', 'Padel', 'Basket']

const INITIAL_COURTS = [
  {
    id: 1,
    name: 'Futsal A1',
    sport: 'Futsal',
    price: 120000,
    active: true,
    hasActiveBooking: true,
    image: imgFutsalA1,
  },
  {
    id: 2,
    name: 'Badminton B1',
    sport: 'Badminton',
    price: 60000,
    active: true,
    hasActiveBooking: true,
    image: imgBadmintonB1,
  },
  {
    id: 3,
    name: 'Tenis C1',
    sport: 'Tenis Lapangan',
    price: 100000,
    active: true,
    hasActiveBooking: false,
    image: imgTenisC1,
  },
  {
    id: 4,
    name: 'Padel D1',
    sport: 'Padel',
    price: 180000,
    active: true,
    hasActiveBooking: true,
    image: imgPadelD1,
  },
  {
    id: 5,
    name: 'Basket E1',
    sport: 'Basket',
    price: 150000,
    active: false,
    hasActiveBooking: false,
    image: imgBasketE1,
  },
]

const formatRupiah = (n) => 'Rp' + n.toLocaleString('id-ID')

function SaklarStatusLapangan({ active, onToggle }) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={active}
      onClick={onToggle}
      className="flex gap-2 items-center w-[112px] cursor-pointer"
    >
      <div
        className={`flex h-[24px] items-center p-[2px] rounded-full shrink-0 w-[44px] transition-colors ${
          active ? 'bg-[#f59e0b] justify-end' : 'bg-[#d1d5db] justify-start'
        }`}
      >
        <div className="bg-white rounded-full shadow-[0px_1px_2px_0px_rgba(0,0,0,0.05)] size-[20px]" />
      </div>
      <span
        className={`font-medium text-[14px] leading-5 whitespace-nowrap ${
          active ? 'text-[#111827]' : 'text-[#6b7280]'
        }`}
      >
        {active ? 'Aktif' : 'Nonaktif'}
      </span>
    </button>
  )
}

export default function KelolaLapangan() {
  const [courts, setCourts] = useState(INITIAL_COURTS)
  const [activeTab, setActiveTab] = useState('Semua')
  const [search, setSearch] = useState('')

  const [formModalOpen, setFormModalOpen] = useState(false)
  const [editingId, setEditingId] = useState(null)
  const [formName, setFormName] = useState('')
  const [formSport, setFormSport] = useState('Futsal')
  const [formPrice, setFormPrice] = useState('')

  const [deleteTarget, setDeleteTarget] = useState(null)

  const filtered = courts.filter((c) => {
    const matchTab = activeTab === 'Semua' || c.sport === activeTab
    const q = search.trim().toLowerCase()
    const matchSearch = !q || c.name.toLowerCase().includes(q) || c.sport.toLowerCase().includes(q)
    return matchTab && matchSearch
  })

  const toggleStatus = (id) => {
    setCourts((prev) =>
      prev.map((c) => (c.id === id ? { ...c, active: !c.active } : c)),
    )
  }

  const openAddModal = () => {
    setEditingId(null)
    setFormName('')
    setFormSport('Futsal')
    setFormPrice('')
    setFormModalOpen(true)
  }

  const openEditModal = (court) => {
    setEditingId(court.id)
    setFormName(court.name)
    setFormSport(court.sport)
    setFormPrice(String(court.price))
    setFormModalOpen(true)
  }

  const handleSaveCourt = (e) => {
    e.preventDefault()
    const name = formName.trim()
    const numericPrice = parseInt(String(formPrice).replace(/\D/g, ''), 10) || 100000
    if (!name) return

    if (editingId) {
      setCourts((prev) =>
        prev.map((c) =>
          c.id === editingId
            ? { ...c, name, sport: formSport, price: numericPrice }
            : c,
        ),
      )
    } else {
      setCourts((prev) => [
        ...prev,
        {
          id: Date.now(),
          name,
          sport: formSport,
          price: numericPrice,
          active: true,
          hasActiveBooking: false,
          image: imgFutsalA1,
        },
      ])
    }
    setFormModalOpen(false)
  }

  const handleDeactivateFromModal = () => {
    if (!deleteTarget) return
    setCourts((prev) =>
      prev.map((c) => (c.id === deleteTarget.id ? { ...c, active: false } : c)),
    )
    setDeleteTarget(null)
  }

  return (
    <div className="min-h-screen bg-[#fafaf9] flex w-full">
      <AdminSidebar active="lapangan" />

      <main className="flex-1 min-w-0 p-8 flex flex-col gap-6">
        <div className="flex items-center justify-between gap-4 w-full">
          <div className="flex flex-col gap-1">
            <h1 className="font-bold text-[36px] leading-[44px] tracking-[-0.75px] text-[#111827]">
              Kelola Lapangan
            </h1>
            <p className="text-[16px] leading-6 text-[#6b7280]">
              Atur unit lapangan, tarif per jam, dan status ketersediaan.
            </p>
          </div>
          <button
            type="button"
            onClick={openAddModal}
            className="bg-[#f59e0b] hover:bg-[#d97706] h-[48px] px-5 flex gap-2 items-center justify-center shrink-0 cursor-pointer transition-colors"
          >
            <img src={iconPlus} alt="" className="size-5" />
            <span className="font-semibold text-[16px] leading-6 text-[#111827] whitespace-nowrap">
              Tambah Lapangan
            </span>
          </button>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-4 w-full">
          <div className="flex flex-wrap gap-2 items-center" role="tablist" aria-label="Filter jenis olahraga">
            {TABS.map((tab) => {
              const isActive = activeTab === tab
              return (
                <button
                  key={tab}
                  type="button"
                  role="tab"
                  aria-selected={isActive}
                  onClick={() => setActiveTab(tab)}
                  className={`h-[44px] px-4 font-medium text-[14px] leading-5 cursor-pointer transition-colors ${
                    isActive
                      ? 'bg-[#111827] text-white'
                      : 'bg-white border border-[#e5e7eb] text-[#6b7280] hover:text-[#111827]'
                  }`}
                >
                  {tab}
                </button>
              )
            })}
          </div>

          <label className="relative w-[256px] block">
            <img
              src={iconSearch}
              alt=""
              className="absolute left-[14px] top-[14px] size-5 pointer-events-none"
            />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Cari lapangan..."
              className="bg-white border border-[#e5e7eb] h-[48px] w-full pl-[44px] pr-4 text-[16px] text-[#111827] placeholder:text-[#6b7280] focus:outline-none focus:border-[#f59e0b]"
            />
          </label>
        </div>

        <section className="bg-white border border-[#e5e7eb] shadow-[0px_1px_3px_0px_rgba(17,24,39,0.06)] overflow-x-auto w-full">
          <table className="w-full border-collapse text-left">
            <thead>
              <tr className="bg-[#fafaf9] border-b border-[#e5e7eb]">
                <th className="px-4 py-[14px] font-medium text-[14px] leading-5 text-[#6b7280] w-[126px]">
                  Foto
                </th>
                <th className="px-4 py-[14px] font-medium text-[14px] leading-5 text-[#6b7280] w-[194px]">
                  Nama
                </th>
                <th className="px-4 py-[14px] font-medium text-[14px] leading-5 text-[#6b7280] w-[198px]">
                  Jenis Olahraga
                </th>
                <th className="px-4 py-[14px] font-medium text-[14px] leading-5 text-[#6b7280] w-[156px]">
                  Tarif/Jam
                </th>
                <th className="px-4 py-[14px] font-medium text-[14px] leading-5 text-[#6b7280] w-[185px]">
                  Status
                </th>
                <th className="px-4 py-[14px] font-medium text-[14px] leading-5 text-[#6b7280] text-right">
                  Aksi
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#e5e7eb]">
              {filtered.map((court) => (
                <tr key={court.id} className="bg-white">
                  <td className="px-4 py-[16.5px]">
                    <div className="border border-[#e5e7eb] rounded-[8px] h-[44px] w-[64px] overflow-hidden bg-[#f3f4f6]">
                      <img
                        src={court.image}
                        alt={court.name}
                        className="w-full h-full object-cover"
                      />
                    </div>
                  </td>
                  <td className="px-4 py-[25px] font-semibold text-[18px] leading-[26px] tracking-[-0.15px] text-[#111827] whitespace-nowrap">
                    {court.name}
                  </td>
                  <td className="px-4 py-[25.5px] whitespace-nowrap">
                    <span className="inline-flex bg-[#fef3c7] rounded-full px-3 py-1 font-semibold text-[12px] leading-4 tracking-[0.25px] text-[#92400e]">
                      {court.sport}
                    </span>
                  </td>
                  <td className="px-4 py-[26.5px] font-semibold text-[16px] leading-6 text-[#111827] whitespace-nowrap">
                    {formatRupiah(court.price)}
                  </td>
                  <td className="px-4 py-[24.5px] whitespace-nowrap">
                    <SaklarStatusLapangan
                      active={court.active}
                      onToggle={() => toggleStatus(court.id)}
                    />
                  </td>
                  <td className="px-4 py-[14.5px] text-right whitespace-nowrap">
                    <div className="flex gap-2 items-center justify-end">
                      <button
                        type="button"
                        onClick={() => openEditModal(court)}
                        className="bg-white border border-[#e5e7eb] hover:bg-[#fafaf9] h-[48px] px-4 inline-flex items-center justify-center font-semibold text-[16px] leading-6 text-[#111827] cursor-pointer transition-colors"
                      >
                        Ubah
                      </button>
                      <button
                        type="button"
                        onClick={() => setDeleteTarget(court)}
                        className="bg-[#fee2e2] hover:bg-[#fecaca] h-[48px] px-4 inline-flex items-center justify-center font-semibold text-[16px] leading-6 text-[#991b1b] cursor-pointer transition-colors"
                      >
                        Hapus
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </section>
      </main>

      {formModalOpen && (
        <div
          className="fixed inset-0 z-50 bg-[rgba(17,24,39,0.48)] flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="modal-lapangan-title"
          onClick={() => setFormModalOpen(false)}
        >
          <form
            onSubmit={handleSaveCourt}
            onClick={(e) => e.stopPropagation()}
            className="bg-white rounded-[10px] shadow-[0px_16px_40px_0px_rgba(17,24,39,0.2)] p-[28px] w-[520px] max-w-full flex flex-col gap-6"
          >
            <div className="flex flex-col gap-[6px]">
              <h2
                id="modal-lapangan-title"
                className="font-bold text-[24px] leading-8 text-[#111827]"
              >
                {editingId ? 'Ubah Lapangan' : 'Tambah Lapangan'}
              </h2>
              <p className="text-[16px] leading-6 text-[#4b5563]">
                Atur informasi lapangan agar pelanggan dapat menemukan dan memesan lapangan yang tepat.
              </p>
            </div>

            <div className="flex flex-col gap-4">
              <label className="flex flex-col gap-[6px]">
                <span className="font-semibold text-[14px] leading-5 text-[#111827]">
                  Nama lapangan
                </span>
                <input
                  type="text"
                  required
                  value={formName}
                  onChange={(e) => setFormName(e.target.value)}
                  placeholder="Contoh: Futsal A1"
                  className="bg-white border border-[#e5e7eb] rounded-[4px] px-[14px] py-[12px] text-[16px] leading-6 text-[#111827] placeholder:text-[#4b5563] focus:outline-none focus:border-[#f59e0b]"
                />
              </label>

              <label className="flex flex-col gap-[6px]">
                <span className="font-semibold text-[14px] leading-5 text-[#111827]">
                  Jenis olahraga
                </span>
                <select
                  value={formSport}
                  onChange={(e) => setFormSport(e.target.value)}
                  className="bg-white border border-[#e5e7eb] rounded-[4px] px-[14px] py-[12px] text-[16px] leading-6 text-[#111827] focus:outline-none focus:border-[#f59e0b]"
                >
                  {TABS.filter((t) => t !== 'Semua').map((t) => (
                    <option key={t} value={t}>
                      {t}
                    </option>
                  ))}
                </select>
              </label>

              <label className="flex flex-col gap-[6px]">
                <span className="font-semibold text-[14px] leading-5 text-[#111827]">
                  Tarif per jam
                </span>
                <input
                  type="text"
                  required
                  value={formPrice}
                  onChange={(e) => setFormPrice(e.target.value)}
                  placeholder="Contoh: Rp120.000"
                  className="bg-white border border-[#e5e7eb] rounded-[4px] px-[14px] py-[12px] text-[16px] leading-6 text-[#111827] placeholder:text-[#4b5563] focus:outline-none focus:border-[#f59e0b]"
                />
              </label>
            </div>

            <div className="flex gap-3 items-center justify-end">
              <button
                type="button"
                onClick={() => setFormModalOpen(false)}
                className="bg-white border border-[#e5e7eb] hover:bg-[#fafaf9] rounded-[4px] px-[18px] py-[12px] font-semibold text-[16px] leading-6 text-[#111827] cursor-pointer transition-colors"
              >
                Batal
              </button>
              <button
                type="submit"
                className="bg-[#f59e0b] hover:bg-[#d97706] rounded-[4px] px-[18px] py-[12px] font-semibold text-[16px] leading-6 text-[#111827] cursor-pointer transition-colors"
              >
                Simpan
              </button>
            </div>
          </form>
        </div>
      )}

      {deleteTarget && (
        <div
          className="fixed inset-0 z-50 bg-[rgba(17,24,39,0.48)] flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="modal-hapus-title"
          onClick={() => setDeleteTarget(null)}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="bg-white rounded-[10px] shadow-[0px_16px_40px_0px_rgba(17,24,39,0.2)] p-[28px] w-[520px] max-w-full flex flex-col gap-6"
          >
            <div className="flex flex-col gap-[6px]">
              <h2
                id="modal-hapus-title"
                className="font-bold text-[24px] leading-8 text-[#111827]"
              >
                Hapus lapangan?
              </h2>
              <p className="text-[16px] leading-6 text-[#4b5563]">
                Lapangan dengan booking aktif tidak dapat dihapus.
              </p>
            </div>

            <div className="bg-[#fef3c7] border border-[#fde68a] rounded-[6px] p-4 flex flex-col gap-[6px] text-[#78350f] text-[16px] leading-6">
              <p className="font-semibold">
                {deleteTarget.name} masih memiliki booking aktif.
              </p>
              <p>
                Nonaktifkan lapangan untuk mencegah booking baru tanpa mengganggu booking yang sudah ada.
              </p>
            </div>

            <div className="flex gap-3 items-center justify-end">
              <button
                type="button"
                onClick={() => setDeleteTarget(null)}
                className="bg-white border border-[#e5e7eb] hover:bg-[#fafaf9] rounded-[4px] px-[18px] py-[12px] font-semibold text-[16px] leading-6 text-[#111827] cursor-pointer transition-colors"
              >
                Batal
              </button>
              <button
                type="button"
                onClick={handleDeactivateFromModal}
                className="bg-[#f59e0b] hover:bg-[#d97706] rounded-[4px] px-[18px] py-[12px] font-semibold text-[16px] leading-6 text-[#111827] cursor-pointer transition-colors"
              >
                Nonaktifkan
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
