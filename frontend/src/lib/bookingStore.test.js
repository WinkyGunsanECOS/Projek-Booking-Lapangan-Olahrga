import { test } from 'node:test'
import assert from 'node:assert/strict'
import {
  CANCELLED_IDS_KEY,
  applyCancellations,
  cancelById,
  loadCancelledIds,
  saveCancelledId,
} from './bookingStore.js'

function memoryStorage() {
  const data = new Map()
  return {
    getItem: (k) => (data.has(k) ? data.get(k) : null),
    setItem: (k, v) => data.set(k, String(v)),
  }
}

const initial = () => [
  { id: 'A', status: 'pending' },
  { id: 'B', status: 'confirmed' },
  { id: 'C', status: 'pending' },
]
const canCancel = (b) => b.status === 'pending' || b.status === 'confirmed'
const toCancelled = (b) => ({ ...b, status: 'cancelled' })

test('cancelById hanya mengubah booking dengan ID tsb, bukan index', () => {
  const { bookings, changed } = cancelById(initial().reverse(), 'A', canCancel, toCancelled)
  assert.equal(changed, true)
  assert.deepEqual(
    Object.fromEntries(bookings.map((b) => [b.id, b.status])),
    { A: 'cancelled', B: 'confirmed', C: 'pending' },
  )
})

test('booking yang sudah dibatalkan tidak bisa dibatalkan/diubah lagi', () => {
  const list = [{ id: 'A', status: 'cancelled' }]
  const res = cancelById(list, 'A', canCancel, toCancelled)
  assert.equal(res.changed, false)
  assert.equal(res.bookings, list)
})

test('ID tidak dikenal tidak mengubah apa pun', () => {
  const list = initial()
  assert.equal(cancelById(list, 'ZZZ', canCancel, toCancelled).changed, false)
})

test('pembatalan bertahan setelah "mount ulang" (refetch dari store)', () => {
  const storage = memoryStorage()
  // user membatalkan A
  saveCancelledId('A', storage)
  // user klik booking lain -> komponen dibuat ulang dari data awal + store
  const reloaded = applyCancellations(initial(), loadCancelledIds(storage), toCancelled)
  assert.equal(reloaded.find((b) => b.id === 'A').status, 'cancelled')
  assert.equal(reloaded.find((b) => b.id === 'C').status, 'pending')
})

test('membatalkan booking kedua tidak membangkitkan booking pertama', () => {
  const storage = memoryStorage()
  saveCancelledId('A', storage)
  saveCancelledId('C', storage)
  const list = applyCancellations(initial(), loadCancelledIds(storage), toCancelled)
  assert.deepEqual(list.map((b) => b.status), ['cancelled', 'confirmed', 'cancelled'])
})

test('saveCancelledId idempoten dan data rusak diabaikan', () => {
  const storage = memoryStorage()
  saveCancelledId('A', storage)
  saveCancelledId('A', storage)
  assert.deepEqual(loadCancelledIds(storage), ['A'])
  storage.setItem(CANCELLED_IDS_KEY, '{bukan json')
  assert.deepEqual(loadCancelledIds(storage), [])
})
