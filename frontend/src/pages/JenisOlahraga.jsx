import { useEffect, useState } from 'react'
import AdminSidebar from '../components/AdminSidebar'
import { apiRequest } from '../lib/api'
import iconPlus from '../assets/JenisOlahraga/icon-plus.svg'

function toSlug(name) {
  return name
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\s-]/g, '')
    .replace(/\s+/g, '-')
    .replace(/-+/g, '-')
}

export default function JenisOlahraga() {
  const [sports, setSports] = useState([])
  const [loading, setLoading] = useState(true)
  const [modalOpen, setModalOpen] = useState(false)
  const [editingId, setEditingId] = useState(null)
  const [formName, setFormName] = useState('')
  const [formDesc, setFormDesc] = useState('')
  const [formError, setFormError] = useState('')
  const [saving, setSaving] = useState(false)

  async function loadSports() {
    setLoading(true)
    try {
      const res = await apiRequest('/admin/sports')
      const list = Array.isArray(res) ? res : res?.data || []
      setSports(
        list.map((s) => ({
          id: s.id,
          name: s.name,
          slug: s.slug,
          desc: s.description || '',
          courts: Number(s.fields_count ?? 0),
        })),
      )
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    loadSports()
  }, [])

  const openAddModal = () => {
    setEditingId(null)
    setFormName('')
    setFormDesc('')
    setFormError('')
    setModalOpen(true)
  }

  const openEditModal = (sport) => {
    setEditingId(sport.id)
    setFormName(sport.name)
    setFormDesc(sport.desc)
    setFormError('')
    setModalOpen(true)
  }

  const handleSave = async (e) => {
    e.preventDefault()
    const name = formName.trim()
    const desc = formDesc.trim()
    if (!name) return

    setSaving(true)
    setFormError('')
    try {
      if (editingId) {
        const res = await apiRequest(`/admin/sports/${editingId}`, {
          method: 'PUT',
          body: {
            name,
            slug: toSlug(name),
            description: desc || null,
          },
        })
        const updated = res.data || res
        setSports((prev) =>
          prev.map((s) =>
            s.id === editingId
              ? {
                  ...s,
                  name: updated.name,
                  slug: updated.slug,
                  desc: updated.description || '',
                  courts: Number(updated.fields_count ?? s.courts),
                }
              : s,
          ),
        )
      } else {
        const res = await apiRequest('/admin/sports', {
          method: 'POST',
          body: {
            name,
            slug: toSlug(name),
            description: desc || null,
          },
        })
        const created = res.data || res
        setSports((prev) => [
          ...prev,
          {
            id: created.id,
            name: created.name,
            slug: created.slug,
            desc: created.description || '',
            courts: 0,
          },
        ])
      }
      setModalOpen(false)
    } catch (err) {
      setFormError(err.message || 'Gagal menyimpan jenis olahraga.')
    } finally {
      setSaving(false)
    }
  }

  const handleDelete = async (id) => {
    try {
      await apiRequest(`/admin/sports/${id}`, { method: 'DELETE' })
      setSports((prev) => prev.filter((s) => s.id !== id))
    } catch (err) {
      alert(err.message || 'Olahraga tidak dapat dihapus karena masih memiliki lapangan.')
    }
  }

  return (
    <div className="min-h-screen bg-[#fafaf9] flex flex-col lg:flex-row w-full">
      <AdminSidebar active="olahraga" />

      <main className="flex-1 min-w-0 p-4 sm:p-6 lg:p-8 flex flex-col gap-6 lg:gap-8">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 w-full">
          <div className="flex flex-col gap-1">
            <h1 className="font-bold text-[36px] leading-[44px] tracking-[-0.75px] text-[#111827]">
              Jenis Olahraga
            </h1>
            <p className="text-[16px] leading-6 text-[#6b7280]">
              Kelola kategori olahraga dan deskripsi fasilitas di Jaguar Space.
            </p>
          </div>
          <button
            type="button"
            onClick={openAddModal}
            className="bg-[#f59e0b] hover:bg-[#d97706] h-[48px] px-5 flex gap-2 items-center justify-center shrink-0 cursor-pointer transition-colors"
          >
            <img src={iconPlus} alt="" className="size-5" />
            <span className="font-semibold text-[16px] leading-6 text-[#111827] whitespace-nowrap">
              Tambah Jenis Olahraga
            </span>
          </button>
        </div>

        <section className="bg-white border border-[#e5e7eb] shadow-[0px_1px_3px_0px_rgba(17,24,39,0.06)] overflow-x-auto w-full">
          <table className="w-full border-collapse text-left">
            <thead>
              <tr className="bg-[#fafaf9] border-b border-[#e5e7eb]">
                <th className="px-4 py-[14px] font-medium text-[14px] leading-5 text-[#6b7280] w-[190px]">
                  Nama
                </th>
                <th className="px-4 py-[14px] font-medium text-[14px] leading-5 text-[#6b7280]">
                  Deskripsi Singkat
                </th>
                <th className="px-4 py-[14px] font-medium text-[14px] leading-5 text-[#6b7280] w-[172px]">
                  Jumlah Lapangan
                </th>
                <th className="px-4 py-[14px] font-medium text-[14px] leading-5 text-[#6b7280] text-right w-[224px]">
                  Aksi
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#e5e7eb]">
              {loading ? (
                <tr>
                  <td colSpan={4} className="px-4 py-8 text-center text-[16px] text-[#6b7280]">
                    Memuat jenis olahraga...
                  </td>
                </tr>
              ) : (
                sports.map((sport) => (
                  <tr key={sport.id} className="bg-white">
                    <td className="px-4 py-[27px] font-semibold text-[18px] leading-[26px] tracking-[-0.15px] text-[#111827] whitespace-nowrap">
                      {sport.name}
                    </td>
                    <td className="px-4 py-[28.5px] text-[16px] leading-6 text-[#6b7280]">
                      {sport.desc || '-'}
                    </td>
                    <td className="px-4 py-[27.5px] whitespace-nowrap">
                      <span className="inline-flex bg-[#fef3c7] rounded-full px-3 py-1 font-semibold text-[12px] leading-4 tracking-[0.25px] text-[#92400e]">
                        {sport.courts} lapangan
                      </span>
                    </td>
                    <td className="px-4 py-[16.5px] text-right whitespace-nowrap">
                      <div className="flex gap-2 items-center justify-end">
                        <button
                          type="button"
                          onClick={() => openEditModal(sport)}
                          className="bg-white border border-[#e5e7eb] hover:bg-[#fafaf9] h-[48px] px-4 inline-flex items-center justify-center font-semibold text-[16px] leading-6 text-[#111827] cursor-pointer transition-colors"
                        >
                          Ubah
                        </button>
                        <button
                          type="button"
                          onClick={() => handleDelete(sport.id)}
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

      {modalOpen && (
        <div
          className="fixed inset-0 z-50 bg-[rgba(17,24,39,0.48)] flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="modal-olahraga-title"
          onClick={() => setModalOpen(false)}
        >
          <form
            onSubmit={handleSave}
            onClick={(e) => e.stopPropagation()}
            className="bg-white rounded-[10px] shadow-[0px_16px_40px_0px_rgba(17,24,39,0.2)] p-[28px] w-[520px] max-w-full flex flex-col gap-6"
          >
            <div className="flex flex-col gap-[6px]">
              <h2
                id="modal-olahraga-title"
                className="font-bold text-[24px] leading-8 text-[#111827]"
              >
                {editingId ? 'Ubah Jenis Olahraga' : 'Tambah Jenis Olahraga'}
              </h2>
              <p className="text-[16px] leading-6 text-[#4b5563]">
                Kelola nama dan deskripsi jenis olahraga yang tersedia di Jaguar Space.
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
                  Nama jenis olahraga
                </span>
                <input
                  type="text"
                  required
                  value={formName}
                  onChange={(e) => setFormName(e.target.value)}
                  placeholder="Contoh: Futsal"
                  className="bg-white border border-[#e5e7eb] rounded-[4px] px-[14px] py-[12px] text-[16px] leading-6 text-[#111827] placeholder:text-[#4b5563] focus:outline-none focus:border-[#f59e0b]"
                />
              </label>

              <label className="flex flex-col gap-[6px]">
                <span className="font-semibold text-[14px] leading-5 text-[#111827]">
                  Deskripsi singkat
                </span>
                <textarea
                  rows={3}
                  value={formDesc}
                  onChange={(e) => setFormDesc(e.target.value)}
                  placeholder="Tulis deskripsi singkat"
                  className="bg-white border border-[#e5e7eb] rounded-[4px] px-[14px] py-[12px] min-h-[80px] text-[16px] leading-6 text-[#111827] placeholder:text-[#4b5563] focus:outline-none focus:border-[#f59e0b] resize-y"
                />
              </label>
            </div>

            <div className="flex gap-3 items-center justify-end">
              <button
                type="button"
                onClick={() => setModalOpen(false)}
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
    </div>
  )
}