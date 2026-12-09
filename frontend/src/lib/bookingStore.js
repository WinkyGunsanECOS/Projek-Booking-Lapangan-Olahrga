// Lapisan data booking pengganti server (sementara, sampai backend tersedia).
// Pembatalan disimpan persisten (localStorage) sehingga tidak hilang saat komponen
// di-mount ulang / halaman di-refresh, lalu daftar "di-refetch" dari sumber ini.

export const CANCELLED_IDS_KEY = 'cancelledBookingIds'

function getStorage(storage) {
  if (storage) return storage
  try {
    return globalThis.localStorage ?? null
  } catch {
    return null
  }
}

export function loadCancelledIds(storage) {
  const s = getStorage(storage)
  if (!s) return []
  try {
    const parsed = JSON.parse(s.getItem(CANCELLED_IDS_KEY))
    return Array.isArray(parsed) ? parsed : []
  } catch {
    return []
  }
}

export function saveCancelledId(id, storage) {
  const s = getStorage(storage)
  const ids = new Set(loadCancelledIds(s))
  ids.add(id)
  if (s) {
    try {
      s.setItem(CANCELLED_IDS_KEY, JSON.stringify([...ids]))
    } catch {
      // storage penuh / diblokir: abaikan
    }
  }
  return [...ids]
}

// Terapkan status batal ke daftar berdasarkan ID (bukan index).
export function applyCancellations(bookings, cancelledIds, toCancelled) {
  const set = new Set(cancelledIds)
  return bookings.map((b) => (set.has(b.id) ? toCancelled(b) : b))
}

// Batalkan satu booking berdasarkan ID. Booking yang tidak bisa dibatalkan (mis. sudah
// Dibatalkan/Selesai) tidak diubah. Mengembalikan { bookings, changed }.
export function cancelById(bookings, id, canCancel, toCancelled) {
  let changed = false
  const next = bookings.map((b) => {
    if (b.id !== id || !canCancel(b)) return b
    changed = true
    return toCancelled(b)
  })
  return { bookings: changed ? next : bookings, changed }
}
