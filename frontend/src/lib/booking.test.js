import { test } from 'node:test'
import assert from 'node:assert/strict'
import {
  findConflictHour,
  isValidDuration,
  isWithinOperatingHours,
  canContinueToPayment,
  computeExpiresAt,
  getRemainingSeconds,
  isExpired,
} from './booking.js'

const booked = new Set([10, 11, 15, 17, 18])
const base = { bookedHours: booked, openHour: 8, closeHour: 22 }

test('expiresAt = createdAt + 15 menit', () => {
  const created = Date.UTC(2026, 11, 4, 1, 0, 0)
  assert.equal(computeExpiresAt(created, 15) - created, 15 * 60 * 1000)
})

test('sisa waktu dihitung dari expiresAt, bukan reset ke 15:00', () => {
  const created = 1_000_000
  const expiresAt = computeExpiresAt(created, 15)
  assert.equal(getRemainingSeconds(expiresAt, created), 900)
  // "refresh" 5 menit kemudian -> sisa 10 menit, bukan 15
  assert.equal(getRemainingSeconds(expiresAt, created + 5 * 60 * 1000), 600)
})

test('booking kedaluwarsa tepat setelah 15 menit', () => {
  const created = 1_000_000
  const expiresAt = computeExpiresAt(created, 15)
  assert.equal(isExpired(expiresAt, created + 15 * 60 * 1000 - 1), false)
  assert.equal(isExpired(expiresAt, created + 15 * 60 * 1000), true)
  assert.equal(getRemainingSeconds(expiresAt, created + 20 * 60 * 1000), 0)
})

test('overlap terdeteksi pada slot terisi', () => {
  assert.equal(findConflictHour(16, 2, booked), 17) // 16-18 bentrok di 17
  assert.equal(findConflictHour(14, 2, booked), 15)
  assert.equal(findConflictHour(12, 3, booked), undefined) // 12-15 aman (berakhir tepat 15.00)
  assert.equal(findConflictHour(19, 3, booked), undefined)
})

test('validasi durasi 1-4 jam', () => {
  assert.equal(isValidDuration(0), false)
  assert.equal(isValidDuration(1), true)
  assert.equal(isValidDuration(4), true)
  assert.equal(isValidDuration(5), false)
})

test('harus dalam jam operasional', () => {
  assert.equal(isWithinOperatingHours(20, 2, 8, 22), true)
  assert.equal(isWithinOperatingHours(21, 2, 8, 22), false)
  assert.equal(isWithinOperatingHours(7, 1, 8, 22), false)
})

test('tombol lanjut nonaktif saat bentrok, aktif lagi setelah slot diubah', () => {
  assert.equal(canContinueToPayment({ ...base, startHour: 16, duration: 2 }), false)
  assert.equal(canContinueToPayment({ ...base, startHour: 19, duration: 2 }), true)
  assert.equal(canContinueToPayment({ ...base, startHour: 21, duration: 2 }), false)
})
