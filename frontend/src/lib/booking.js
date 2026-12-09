// Logika booking murni (tanpa React / import.meta) agar mudah dites dengan `node --test`.

export const MIN_DURATION = 1
export const MAX_DURATION = 4

// Jam mulai pertama yang bentrok dengan slot terisi, atau undefined jika aman.
export function findConflictHour(startHour, duration, bookedHours) {
  for (let h = startHour; h < startHour + duration; h++) {
    if (bookedHours.has(h)) return h
  }
  return undefined
}

export function isValidDuration(duration) {
  return Number.isInteger(duration) && duration >= MIN_DURATION && duration <= MAX_DURATION
}

export function isWithinOperatingHours(startHour, duration, openHour, closeHour) {
  return startHour >= openHour && startHour + duration <= closeHour
}

export function canContinueToPayment({ startHour, duration, bookedHours, openHour, closeHour }) {
  return (
    isValidDuration(duration) &&
    isWithinOperatingHours(startHour, duration, openHour, closeHour) &&
    findConflictHour(startHour, duration, bookedHours) === undefined
  )
}

export function computeExpiresAt(createdAtMs, timeoutMinutes) {
  return createdAtMs + timeoutMinutes * 60 * 1000
}

export function getRemainingSeconds(expiresAtMs, nowMs) {
  return Math.max(0, Math.ceil((expiresAtMs - nowMs) / 1000))
}

export function isExpired(expiresAtMs, nowMs) {
  return nowMs >= expiresAtMs
}
