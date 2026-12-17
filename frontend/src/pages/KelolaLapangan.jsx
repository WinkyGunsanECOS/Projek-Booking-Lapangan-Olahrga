import { useEffect, useState } from 'react'
import AdminSidebar from '../components/AdminSidebar'
import { apiRequest } from '../lib/api'
import iconPlus from '../assets/KelolaLapangan/icon-plus.svg'
import iconSearch from '../assets/KelolaLapangan/icon-search.svg'
import imgFutsalA1 from '../assets/DaftarLapangan/futsal-a1.png'
import imgBadmintonB1 from '../assets/DaftarLapangan/badminton-b1.png'
import imgTenisC1 from '../assets/DaftarLapangan/tenis-c1.png'
import imgPadelD1 from '../assets/DaftarLapangan/padel-d1.png'
import imgBasketE1 from '../assets/DaftarLapangan/basket-e1.png'

const SPORT_FALLBACK_IMG = {
  Futsal: imgFutsalA1,
  Badminton: imgBadmintonB1,
  'Tenis Lapangan': imgTenisC1,
  Padel: imgPadelD1,
  Basket: imgBasketE1,
}

function buildGenericSportPlaceholder(sportName) {
  const label = encodeURIComponent(sportName || 'Lapangan')
  return `data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" width="128" height="88" viewBox="0 0 128 88"><rect width="128" height="88" fill="%23fef3c7"/><text x="64" y="48" font-family="Inter,sans-serif" font-size="12" font-weight="600" fill="%2392400e" text-anchor="middle">${label}</text></svg>`
}

const formatRupiah = (n) => 'Rp' + (Number(n) || 0).toLocaleString('id-ID')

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
  const [courts, setCourts] = useState([])
  const [sports, setSports] = useState([])
  const [activeTab, setActiveTab] = useState('Semua')
  const [search, setSearch] = useState('')
  const [loading, setLoading] = useState(true)

  const [formModalOpen, setFormModalOpen] = useState(false)
  const [editingId, setEditingId] = useState(null)
  const [formName, setFormName] = useState('')
  const [formSportId, setFormSportId] = useState('')
  const [formPrice, setFormPrice] = useState('')
  const [formImageUrl, setFormImageUrl] = useState('')
  const [formError, setFormError] = useState('')
  const [saving, setSaving] = useState(false)

  const [deleteTarget, setDeleteTarget] = useState(null)

  const resolveFallbackImage = (sportName) =>
    SPORT_FALLBACK_IMG[sportName] || buildGenericSportPlaceholder(sportName)

  const normalizeField = (f) => {
    const sportName = f.sport?.name || 'Olahraga'
    return {
      id: f.id,
      sport_id: f.sport_id,
      name: f.name,
      sport: sportName,
      price: Number(f.price_per_hour || 0),
      active: Boolean(f.is_active),
      rawImageUrl: f.image_url || '',
      image: f.image_url || resolveFallbackImage(sportName),
    }
  }

  async function loadAll() {
    setLoading(true)
    try {
      const [fieldsRes, sportsRes] = await Promise.all([
        apiRequest('/admin/fields'),
        apiRequest('/admin/sports'),
      ])
      const fieldList = Array.isArray(fieldsRes) ? fieldsRes : fieldsRes?.data || []
      const sportList = Array.isArray(sportsRes) ? sportsRes : sportsRes?.data || []
      setCourts(fieldList.map(normalizeField))
      setSports(sportList)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    loadAll()
  }, [])

  const tabs = ['Semua', ...sports.map((s) => s.name)]

  const filtered = courts.filter((c) => {
    const matchTab = activeTab === 'Semua' || c.sport === activeTab
    const q = search.trim().toLowerCase()
    const matchSearch = !q || c.name.toLowerCase().includes(q) || c.sport.toLowerCase().includes(q)
    return matchTab && matchSearch
  })

  const toggleStatus = async (court) => {
    const nextActive = !court.active
    setCourts((prev) =>
      prev.map((c) => (c.id === court.id ? { ...c, active: nextActive } : c)),
    )
    try {
      await apiRequest(`/admin/fields/${court.id}`, {
        method: 'PUT',
        body: { is_active: nextActive },
      })
    } catch {
      setCourts((prev) =>
        prev.map((c) => (c.id === court.id ? { ...c, active: court.active } : c)),
      )
    }
  }

  const openAddModal = () => {
    setEditingId(null)
    setFormName('')
    setFormSportId(sports[0]?.id ? String(sports[0].id) : '')
    setFormPrice('')
    setFormImageUrl('')
    setFormError('')
    setFormModalOpen(true)
  }

  const openEditModal = (court) => {
    setEditingId(court.id)
    setFormName(court.name)
    setFormSportId(String(court.sport_id || sports[0]?.id || ''))
    setFormPrice(String(court.price))
    setFormImageUrl(court.rawImageUrl || '')
    setFormError('')
    setFormModalOpen(true)
  }

  const handleSaveCourt = async (e) => {
    e.preventDefault()
    const name = formName.trim()
    const numericPrice = parseInt(String(formPrice).replace(/\D/g, ''), 10) || 0
    const cleanImageUrl = formImageUrl.trim() || null
    if (!name || !formSportId) return

    setSaving(true)
    setFormError('')
    try {
      const payload = {
        name,
        sport_id: Number(formSportId),
        price_per_hour: numericPrice,
        image_url: cleanImageUrl,
      }

      if (editingId) {
        const res = await apiRequest(`/admin/fields/${editingId}`, {
          method: 'PUT',
          body: payload,
        })
        const updated = normalizeField(res.data || res)
        setCourts((prev) => prev.map((c) => (c.id === editingId ? updated : c)))
      } else {
        const res = await apiRequest('/admin/fields', {
          method: 'POST',
          body: payload,
        })
        const created = normalizeField(res.data || res)
        setCourts((prev) => [...prev, created])
      }
      setFormModalOpen(false)
    } catch (err) {
      setFormError(err.message || 'Gagal menyimpan data lapangan.')
    } finally {
      setSaving(false)
    }
  }

  const handleDeleteClick = async (court) => {
    try {
      await apiRequest(`/admin/fields/${court.id}`, { method: 'DELETE' })
      setCourts((prev) => prev.filter((c) => c.id !== court.id))
    } catch (err) {
      if (err.status === 409) {
        setDeleteTarget(court)
      } else {
        alert(err.message || 'Gagal menghapus lapangan.')
      }
    }
  }

  const handleDeactivateFromModal = async () => {
    if (!deleteTarget) return
    try {
      await apiRequest(`/admin/fields/${deleteTarget.id}`, {
        method: 'PUT',
        body: { is_active: false },
      })
      setCourts((prev) =>
        prev.map((c) => (c.id === deleteTarget.id ? { ...c, active: false } : c)),
      )
    } finally {
      setDeleteTarget(null)
    }
  }

  const selectedSportName =
    sports.find((s) => String(s.id) === String(formSportId))?.name || 'Olahraga'
  const previewImageSrc = formImageUrl.trim() || resolveFallbackImage(selectedSportName)

  return (
    <div className="min-h-screen bg-[#fafaf9] flex flex-col lg:flex-row w-full">
      <AdminSidebar active="lapangan" />

      <main className="flex-1 min-w-0 p-4 sm:p-6 lg:p-8 flex flex-col gap-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 w-full">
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
            {tabs.map((tab) => {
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
              {loading ? (
                <tr>
                  <td colSpan={6} className="px-4 py-8 text-center text-[16px] text-[#6b7280]">
                    Memuat daftar lapangan...
                  </td>
                </tr>
              ) : (
                filtered.map((court) => (
                  <tr key={court.id} className="bg-white">
                    <td className="px-4 py-[16.5px]">
                      <div className="border border-[#e5e7eb] rounded-[8px] h-[44px] w-[64px] overflow-hidden bg-[#f3f4f6]">
                        <img
                          src={court.image}
                          alt={court.name}
                          onError={(e) => {
                            e.currentTarget.src = resolveFallbackImage(court.sport)
                          }}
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
                        onToggle={() => toggleStatus(court)}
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
                          onClick={() => handleDeleteClick(court)}
                          className="bg-[#fee2e2] hover:bg-[#fecaca] h-[48px] px-4 inline-flex items-center justify-center font-semibold text-[16px] leading-6 text-[#991b1b] cursor-pointer transition-colors"
                        >
                          Hapus
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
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

            {formError && (
              <p className="bg-[#fee2e2] text-[#991b1b] px-4 py-3 text-[14px] rounded-[4px]">
                {formError}
              </p>
            )}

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
                  value={formSportId}
                  onChange={(e) => setFormSportId(e.target.value)}
                  className="bg-white border border-[#e5e7eb] rounded-[4px] px-[14px] py-[12px] text-[16px] leading-6 text-[#111827] focus:outline-none focus:border-[#f59e0b]"
                >
                  {sports.map((s) => (
                    <option key={s.id} value={s.id}>
                      {s.name}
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
                  placeholder="Contoh: 120000"
                  className="bg-white border border-[#e5e7eb] rounded-[4px] px-[14px] py-[12px] text-[16px] leading-6 text-[#111827] placeholder:text-[#4b5563] focus:outline-none focus:border-[#f59e0b]"
                />
              </label>

              <div className="flex flex-col gap-[6px]">
                <label htmlFor="field-image-url" className="font-semibold text-[14px] leading-5 text-[#111827]">
                  URL foto lapangan <span className="font-normal text-[#6b7280]">(opsional)</span>
                </label>
                <div className="flex gap-3 items-center">
                  <div className="border border-[#e5e7eb] rounded-[6px] h-[48px] w-[72px] shrink-0 overflow-hidden bg-[#f3f4f6]">
                    <img
                      src={previewImageSrc}
                      alt="Preview lapangan"
                      onError={(e) => {
                        e.currentTarget.src = resolveFallbackImage(selectedSportName)
                      }}
                      className="w-full h-full object-cover"
                    />
                  </div>
                  <input
                    id="field-image-url"
                    type="url"
                    value={formImageUrl}
                    onChange={(e) => setFormImageUrl(e.target.value)}
                    placeholder="https://images.unsplash.com/..."
                    className="bg-white border border-[#e5e7eb] rounded-[4px] px-[14px] py-[12px] flex-1 min-w-0 text-[16px] leading-6 text-[#111827] placeholder:text-[#6b7280] focus:outline-none focus:border-[#f59e0b]"
                  />
                </div>
              </div>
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
                disabled={saving}
                className="bg-[#f59e0b] hover:bg-[#d97706] rounded-[4px] px-[18px] py-[12px] font-semibold text-[16px] leading-6 text-[#111827] cursor-pointer transition-colors disabled:opacity-60"
              >
                {saving ? 'Menyimpan...' : 'Simpan'}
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
                Lapangan dengan riwayat booking tidak dapat dihapus permanen.
              </p>
            </div>

            <div className="bg-[#fef3c7] border border-[#fde68a] rounded-[6px] p-4 flex flex-col gap-[6px] text-[#78350f] text-[16px] leading-6">
              <p className="font-semibold">
                {deleteTarget.name} masih memiliki riwayat booking.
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