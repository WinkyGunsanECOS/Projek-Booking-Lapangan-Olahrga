import { useEffect, useRef, useState } from 'react'
import AdminSidebar from '../components/AdminSidebar'
import ToastSimpan from '../components/ToastSimpan'
import { apiRequest } from '../lib/api'
import iconChevron from '../assets/JamOperasional/chevron.svg'

const DAYS = [
  { dayOfWeek: 1, day: 'Senin' },
  { dayOfWeek: 2, day: 'Selasa' },
  { dayOfWeek: 3, day: 'Rabu' },
  { dayOfWeek: 4, day: 'Kamis' },
  { dayOfWeek: 5, day: 'Jumat' },
  { dayOfWeek: 6, day: 'Sabtu' },
  { dayOfWeek: 7, day: 'Minggu' },
]

function buildDefaultWeek() {
  return DAYS.map((d) => ({
    dayOfWeek: d.dayOfWeek,
    day: d.day,
    open: '08:00',
    close: '22:00',
    libur: false,
  }))
}

function SaklarStatusLibur({ libur, onToggle }) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={libur}
      onClick={onToggle}
      className="flex gap-[10px] items-center rounded-full w-[92px] cursor-pointer"
    >
      <div
        className={`flex h-[24px] items-center p-[2px] rounded-full shrink-0 w-[44px] transition-colors ${
          libur ? 'bg-[#f59e0b] justify-end' : 'bg-[#d1d5db] justify-start'
        }`}
      >
        <div className="bg-white rounded-full shadow-[0px_1px_2px_0px_rgba(0,0,0,0.05)] size-[20px]" />
      </div>
      <span
        className={`font-medium text-[14px] leading-5 whitespace-nowrap ${
          libur ? 'text-[#111827]' : 'text-[#6b7280]'
        }`}
      >
        {libur ? 'Libur' : 'Buka'}
      </span>
    </button>
  )
}

export default function JamOperasional() {
  const [fields, setFields] = useState([])
  const [selectedFieldId, setSelectedFieldId] = useState('')
  const [schedulesByField, setSchedulesByField] = useState({})
  const [saving, setSaving] = useState(false)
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

  useEffect(() => {
    async function loadOperatingHours() {
      const [fieldsRes, hoursRes] = await Promise.all([
        apiRequest('/admin/fields'),
        apiRequest('/operating-hours'),
      ])
      const fieldList = Array.isArray(fieldsRes) ? fieldsRes : fieldsRes?.data || []
      const hourList = Array.isArray(hoursRes) ? hoursRes : hoursRes?.data || []

      setFields(fieldList)
      if (fieldList[0]?.id) {
        setSelectedFieldId(String(fieldList[0].id))
      }

      const grouped = {}
      fieldList.forEach((f) => {
        const week = buildDefaultWeek()
        hourList
          .filter((h) => String(h.field_id) === String(f.id))
          .forEach((h) => {
            const idx = Number(h.day_of_week) - 1
            if (week[idx]) {
              week[idx] = {
                ...week[idx],
                open: h.open_time ? String(h.open_time).slice(0, 5) : '08:00',
                close: h.close_time ? String(h.close_time).slice(0, 5) : '22:00',
                libur: Boolean(h.is_closed),
              }
            }
          })
        grouped[String(f.id)] = week
      })
      setSchedulesByField(grouped)
    }

    loadOperatingHours()
  }, [])

  const rows = schedulesByField[selectedFieldId] || buildDefaultWeek()

  const updateRow = (dayIndex, patch) => {
    setSchedulesByField((prev) => ({
      ...prev,
      [selectedFieldId]: (prev[selectedFieldId] || buildDefaultWeek()).map((item, idx) =>
        idx === dayIndex ? { ...item, ...patch } : item,
      ),
    }))
  }

  const handleSave = async () => {
    if (!selectedFieldId || saving) return
    setSaving(true)
    try {
      await Promise.all(
        rows.map((row) =>
          apiRequest(`/admin/fields/${selectedFieldId}/operating-hours/${row.dayOfWeek}`, {
            method: 'PUT',
            body: {
              open_time: row.libur ? null : row.open.slice(0, 5),
              close_time: row.libur ? null : row.close.slice(0, 5),
              is_closed: row.libur,
            },
          }),
        ),
      )
      showToast('Perubahan tersimpan')
    } catch (err) {
      showToast(err.message || 'Gagal menyimpan jam operasional')
    } finally {
      setSaving(false)
    }
  }

  return (
    <div className="min-h-screen bg-[#fafaf9] flex flex-col lg:flex-row w-full">
      <AdminSidebar active="jam" />

      <main className="flex-1 min-w-0 p-4 sm:p-6 lg:p-8 flex flex-col gap-6">
        <div className="flex flex-wrap items-end justify-between gap-4 w-full">
          <div className="flex flex-col gap-1">
            <h1 className="font-bold text-[36px] leading-[44px] tracking-[-0.75px] text-[#111827]">
              Jam Operasional
            </h1>
            <p className="text-[16px] leading-6 text-[#6b7280]">
              Atur jam buka, jam tutup, dan status hari libur untuk setiap lapangan.
            </p>
          </div>

          <label className="flex flex-col gap-[6px] w-full sm:w-[320px] shrink-0">
            <span className="font-medium text-[14px] leading-5 text-[#111827]">
              Pilih Lapangan
            </span>
            <div className="relative w-full">
              <select
                value={selectedFieldId}
                onChange={(e) => setSelectedFieldId(e.target.value)}
                className="appearance-none bg-white border border-[#e5e7eb] h-[48px] w-full pl-[17px] pr-11 text-[16px] leading-6 text-[#111827] focus:outline-none focus:border-[#f59e0b] cursor-pointer"
              >
                {fields.map((f) => (
                  <option key={f.id} value={f.id}>
                    {f.name} {f.sport?.name ? `— ${f.sport.name}` : ''}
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
        </div>

        <section className="bg-white border border-[#e5e7eb] shadow-[0px_1px_3px_0px_rgba(17,24,39,0.06)] overflow-x-auto w-full">
          <table className="w-full border-collapse text-left">
            <thead>
              <tr className="bg-[#fafaf9] border-b border-[#e5e7eb]">
                <th className="px-4 py-[14px] font-medium text-[14px] leading-5 text-[#6b7280] w-[193px]">
                  Hari
                </th>
                <th className="px-4 py-[14px] font-medium text-[14px] leading-5 text-[#6b7280] w-[343px]">
                  Jam Buka
                </th>
                <th className="px-4 py-[14px] font-medium text-[14px] leading-5 text-[#6b7280] w-[343px]">
                  Jam Tutup
                </th>
                <th className="px-4 py-[14px] font-medium text-[14px] leading-5 text-[#6b7280]">
                  Libur
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#e5e7eb]">
              {rows.map((row, idx) => (
                <tr key={row.day} className="bg-white">
                  <td className="px-4 py-[25px] font-semibold text-[18px] leading-[26px] tracking-[-0.15px] text-[#111827] whitespace-nowrap">
                    {row.day}
                  </td>
                  <td className="px-4 py-[14.5px]">
                    <input
                      type="time"
                      disabled={row.libur}
                      value={row.open}
                      onChange={(e) => updateRow(idx, { open: e.target.value })}
                      aria-label={`Jam buka ${row.day}`}
                      className={`border border-[#e5e7eb] h-[48px] px-[15px] text-[16px] leading-6 focus:outline-none focus:border-[#f59e0b] ${
                        row.libur
                          ? 'bg-[#f3f4f6] text-[#4b5563] cursor-not-allowed'
                          : 'bg-white text-[#111827]'
                      }`}
                    />
                  </td>
                  <td className="px-4 py-[14.5px]">
                    <input
                      type="time"
                      disabled={row.libur}
                      value={row.close}
                      onChange={(e) => updateRow(idx, { close: e.target.value })}
                      aria-label={`Jam tutup ${row.day}`}
                      className={`border border-[#e5e7eb] h-[48px] px-[15px] text-[16px] leading-6 focus:outline-none focus:border-[#f59e0b] ${
                        row.libur
                          ? 'bg-[#f3f4f6] text-[#4b5563] cursor-not-allowed'
                          : 'bg-white text-[#111827]'
                      }`}
                    />
                  </td>
                  <td className="px-4 py-[24.5px]">
                    <SaklarStatusLibur
                      libur={row.libur}
                      onToggle={() => updateRow(idx, { libur: !row.libur })}
                    />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </section>

        <div className="flex justify-end w-full">
          <button
            type="button"
            disabled={saving}
            onClick={handleSave}
            className="bg-[#f59e0b] hover:bg-[#d97706] disabled:opacity-60 h-[48px] px-6 flex items-center justify-center font-semibold text-[16px] leading-6 text-[#111827] cursor-pointer transition-colors"
          >
            {saving ? 'Menyimpan...' : 'Simpan Perubahan'}
          </button>
        </div>
      </main>

      <ToastSimpan visible={toastVisible} message={toastMsg} />
    </div>
  )
}