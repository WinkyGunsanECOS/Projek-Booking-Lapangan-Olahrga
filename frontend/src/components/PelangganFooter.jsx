export default function PelangganFooter() {
  return (
    <footer className="bg-white border-t border-[#e5e7eb] pt-px px-4 sm:px-6 lg:px-[120px] w-full">
      <div className="max-w-[1200px] mx-auto w-full">
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-2 p-4 sm:p-6">
          <div className="flex flex-wrap gap-2 items-center text-[15px] sm:text-[16px] leading-6">
            <span className="font-semibold text-[#111827]">Jaguar Space</span>
            <span className="text-[#6b7280]">·</span>
            <span className="text-[#6b7280]">Jam Operasional 08.00–22.00 WIB</span>
          </div>
          <span className="text-[14px] sm:text-[16px] leading-6 text-[#6b7280]">© 2026 Jaguar Space. Semua hak dilindungi.</span>
        </div>
      </div>
    </footer>
  )
}
