import { useState } from 'react'
import AdminSidebar from '../components/AdminSidebar'
import iconPlus from '../assets/JenisOlahraga/icon-plus.svg'

const INITIAL_SPORTS = [
  {
    id: 1,
    name: 'Futsal',
    desc: 'Lapangan indoor rumput sintetis standar turnamen.',
    courts: 3,
  },
  {
    id: 2,
    name: 'Badminton',
    desc: 'Karpet vinyl standar BWF dengan pencahayaan merata.',
    courts: 4,
  },
  {
    id: 3,
    name: 'Tenis Lapangan',
    desc: 'Hardcourt akrilik outdoor dengan garis lapangan presisi.',
    courts: 3,
  },
  {
    id: 4,
    name: 'Padel',
    desc: 'Lapangan kaca tempered panoramic dengan rumput biru.',
    courts: 4,
  },
  {
    id: 5,
    name: 'Basket',
    desc: 'Lantai kayu maple indoor dengan ring standar FIBA.',
    courts: 3,
  },
]

export default function JenisOlahraga() {
  const [sports, setSports] = useState(INITIAL_SPORTS)
  const [modalOpen, setModalOpen] = useState(false)
  const [editingId, setEditingId] = useState(null)
  const [formName, setFormName] = useState('')
  const [formDesc, setFormDesc] = useState('')

  const openAddModal = () => {
    setEditingId(null)
    setFormName('')
    setFormDesc('')
    setModalOpen(true)
  }

  const openEditModal = (sport) => {
    setEditingId(sport.id)
    setFormName(sport.name)
    setFormDesc(sport.desc)
    setModalOpen(true)
  }

  const handleSave = (e) => {
    e.preventDefault()
    const name = formName.trim()
    const desc = formDesc.trim()
    if (!name) return

    if (editingId) {
      setSports((prev) =>
        prev.map((s) =>
          s.id === editingId ? { ...s, name, desc: desc || s.desc } : s,
        ),
      )
    } else {
      setSports((prev) => [
        ...prev,
        {
          id: Date.now(),
          name,
          desc: desc || 'Fasilitas olahraga standar Jaguar Arena.',
          courts: 0,
        },
      ])
    }
    setModalOpen(false)
  }

  const handleDelete = (id) => {
    setSports((prev) => prev.filter((s) => s.id !== id))
  }

  return (
    <div className="min-h-screen bg-[#fafaf9] flex w-full">
      <AdminSidebar active="olahraga" />

      <main className="flex-1 min-w-0 p-8 flex flex-col gap-8">
        <div className="flex items-center justify-between gap-4 w-full">
          <div className="flex flex-col gap-1">
            <h1 className="font-bold text-[36px] leading-[44px] tracking-[-0.75px] text-[#111827]">
              Jenis Olahraga
            </h1>
            <p className="text-[16px] leading-6 text-[#6b7280]">
              Kelola kategori olahraga dan deskripsi fasilitas di Jaguar Arena.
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
              {sports.map((sport) => (
                <tr key={sport.id} className="bg-white">
                  <td className="px-4 py-[27px] font-semibold text-[18px] leading-[26px] tracking-[-0.15px] text-[#111827] whitespace-nowrap">
                    {sport.name}
                  </td>
                  <td className="px-4 py-[28.5px] text-[16px] leading-6 text-[#6b7280]">
                    {sport.desc}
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
              ))}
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
                Kelola nama dan deskripsi jenis olahraga yang tersedia di Jaguar Arena.
              </p>
            </div>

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
                className="bg-[#f59e0b] hover:bg-[#d97706] rounded-[4px] px-[18px] py-[12px] font-semibold text-[16px] leading-6 text-[#111827] cursor-pointer transition-colors"
              >
                Simpan
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  )
}
