// Satu-satunya sumber konfigurasi booking di frontend.
const envTimeout = Number(import.meta.env.VITE_PAYMENT_TIMEOUT_MINUTES)

export const PAYMENT_TIMEOUT_MINUTES = Number.isFinite(envTimeout) && envTimeout > 0 ? envTimeout : 15

// Jam operasional (sementara statis sampai ada backend).
export const OPEN_HOUR = 8
export const CLOSE_HOUR = 22

export const PENDING_BOOKING_KEY = 'pendingBooking'
