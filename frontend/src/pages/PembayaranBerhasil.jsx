import { Link, useLocation } from 'react-router-dom'
import UserNavbar from '../components/UserNavbar'
import PelangganFooter from '../components/PelangganFooter'
import iconCheck from '../assets/PembayaranBerhasil/imgContainer.svg'

const formatRupiah = (n) => 'Rp' + (Number(n) || 0).toLocaleString('id-ID')

export default function PembayaranBerhasil() {
  const location = useLocation()
  const receipt = location.state?.receipt || {
    bookingCode: '-',
    courtName: '-',
    date: '-',
    timeRange: '-',
    total: 0,
    status: 'Confirmed',
  }

  return (
    <div className="min-h-screen bg-[#fafaf9] flex flex-col justify-between">
      <UserNavbar active="lapangan" />

      <main className="w-full px-6 lg:px-[120px] flex-1 flex items-center justify-center">
        <div className="max-w-[1200px] w-full mx-auto py-[101.5px] flex items-center justify-center">
          <section className="bg-white border border-[#e5e7eb] shadow-[0px_1px_1.5px_rgba(17,24,39,0.06),0px_1px_1px_rgba(17,24,39,0.04)] flex flex-col gap-6 items-center max-w-[560px] w-full p-[33px]">
            <div className="bg-[#dcfce7] rounded-full size-[80px] flex items-center justify-center shrink-0">
              <img src={iconCheck} alt="Pembayaran berhasil" className="size-[48px]" />
            </div>

            <div className="flex flex-col gap-3 items-center text-center">
              <h1 className="font-bold text-[36px] leading-[44px] tracking-[-0.75px] text-[#111827]">
                Booking Terkonfirmasi
              </h1>
              <p className="text-[16px] leading-6 text-[#6b7280] max-w-[480px]">
                Pembayaran Anda telah diterima. Tunjukkan kode booking saat tiba di Jaguar Space.
              </p>
              <div className="pt-1">
                <div className="bg-[#fafaf9] border border-[#e5e7eb] rounded-[8px] px-[17px] py-[9px] flex gap-3 items-center">
                  <span className="font-medium text-[14px] leading-5 text-[#6b7280]">
                    Kode Booking
                  </span>
                  <span className="font-semibold text-[16px] leading-6 text-[#111827]">
                    {receipt.bookingCode}
                  </span>
                </div>
              </div>
            </div>

            <div className="border-y border-[#e5e7eb] py-[25px] flex flex-col gap-[14px] w-full">
              <div className="flex items-center justify-between w-full">
                <span className="text-[16px] leading-6 text-[#6b7280]">Status</span>
                <span className="bg-[#dcfce7] rounded-full px-3 py-1 font-semibold text-[12px] leading-4 tracking-[0.25px] text-[#166534]">
                  {receipt.status}
                </span>
              </div>

              {receipt.referenceCode && (
                <div className="flex items-center justify-between w-full">
                  <span className="text-[16px] leading-6 text-[#6b7280]">Ref. Pembayaran</span>
                  <span className="font-semibold text-[16px] leading-6 text-[#111827]">
                    {receipt.referenceCode}
                  </span>
                </div>
              )}

              <div className="flex items-center justify-between w-full">
                <span className="text-[16px] leading-6 text-[#6b7280]">Lapangan</span>
                <span className="font-semibold text-[16px] leading-6 text-[#111827]">
                  {receipt.courtName}
                </span>
              </div>

              <div className="flex items-center justify-between w-full">
                <span className="text-[16px] leading-6 text-[#6b7280]">Tanggal</span>
                <span className="font-semibold text-[16px] leading-6 text-[#111827]">
                  {receipt.date}
                </span>
              </div>

              <div className="flex items-center justify-between w-full">
                <span className="text-[16px] leading-6 text-[#6b7280]">Jam</span>
                <span className="font-semibold text-[16px] leading-6 text-[#111827]">
                  {receipt.timeRange}
                </span>
              </div>

              <div className="border-t border-[#e5e7eb] pt-[9px] flex items-baseline justify-between w-full">
                <span className="text-[16px] leading-6 text-[#6b7280]">Total Dibayar</span>
                <span className="font-semibold text-[20px] leading-[28px] tracking-[-0.25px] text-[#111827]">
                  {formatRupiah(receipt.total)}
                </span>
              </div>
            </div>

            <div className="flex gap-4 items-center justify-center w-full">
              <Link
                to="/lapangan"
                className="bg-white border border-[#e5e7eb] hover:bg-[#fafaf9] flex-1 h-[48px] flex items-center justify-center px-6 font-semibold text-[16px] leading-6 text-[#111827] transition-colors"
              >
                Pesan Lagi
              </Link>
              <Link
                to="/riwayat"
                className="bg-[#f59e0b] hover:bg-[#d97706] flex-1 h-[48px] flex items-center justify-center px-6 font-semibold text-[16px] leading-6 text-[#111827] transition-colors"
              >
                Lihat Riwayat
              </Link>
            </div>
          </section>
        </div>
      </main>

      <PelangganFooter />
    </div>
  )
}