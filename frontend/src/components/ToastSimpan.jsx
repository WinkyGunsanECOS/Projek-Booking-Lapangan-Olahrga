export default function ToastSimpan({ visible, message = 'Perubahan tersimpan' }) {
  if (!visible) return null

  return (
    <div
      role="status"
      aria-live="polite"
      className="fixed bottom-6 right-6 z-50 bg-[#dcfce7] border border-[#bbf7d0] rounded-[6px] px-4 py-3 shadow-sm"
    >
      <p className="font-semibold text-[14px] leading-5 text-[#166534] whitespace-nowrap">
        {message}
      </p>
    </div>
  )
}
