import { useEffect, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import UserNavbar from '../components/UserNavbar'
import PelangganFooter from '../components/PelangganFooter'
import iconBack from '../assets/Pembayaran/imgContainer.svg'
import iconClock from '../assets/Pembayaran/imgContainer1.svg'
import iconRadioOn from '../assets/Pembayaran/imgImage.svg'
import iconTransfer from '../assets/Pembayaran/imgContainer2.svg'
import iconEwallet from '../assets/Pembayaran/imgContainer3.svg'
import iconTunai from '../assets/Pembayaran/imgContainer4.svg'
import fotoLapangan from '../assets/Pembayaran/imgFotoLapanganFutsalA1.png'

const methods = [
  {
    id: 'transfer',
    label: 'Transfer (simulasi)',
    desc: 'Virtual Account BCA, Mandiri, BNI',
    icon: iconTransfer,
    iconSize: 'size-[22px]',
  },
  {
    id: 'ewallet',
    label: 'E-Wallet (simulasi)',
    desc: 'QRIS, GoPay, OVO, DANA',
    icon: iconEwallet,
    iconSize: 'size-[22px]',
  },
  {
    id: 'tunai',
    label: 'Tunai (simulasi)',
    desc: 'Bayar di loket Jaguar Arena sebelum main',
    icon: iconTunai,
    iconSize: 'size-[22px]',
  },
]

const pad = (n) => String(n).padStart(2, '0')

function SimBadge({ px = 'px-[10px]' }) {
  return (
    <span className={`bg-[#f3f4f6] rounded-full ${px} py-1 font-semibold text-[12px] leading-4 tracking-[0.25px] text-[#4b5563] whitespace-nowrap`}>
      Pembayaran simulasi
    </span>
  )
}

function SummaryRow({ label, value }) {
  return (
    <div className="flex items-center justify-between w-full">
      <span className="text-[16px] leading-6 text-[#6b7280]">{label}</span>
      <span className="font-semibold text-[16px] leading-6 text-[#111827]">{value}</span>
    </div>
  )
}

export default function Pembayaran() {
  const navigate = useNavigate()
  const [method, setMethod] = useState('transfer')
  const [seconds, setSeconds] = useState(6 * 60 + 21)

  useEffect(() => {
    const t = setInterval(() => setSeconds((s) => (s > 0 ? s - 1 : 0)), 1000)
    return () => clearInterval(t)
  }, [])

  const selected = methods.find((m) => m.id === method)

  return (
    <div className="flex flex-col items-start w-full bg-[#fafaf9] font-sans">
      <div className="flex flex-col items-start min-h-[1024px] w-full">
        <UserNavbar active="lapangan" />
        <main className="flex flex-col items-start px-[120px] w-full">
          <div className="flex flex-col gap-8 items-start max-w-[1200px] mx-auto pb-[131px] pt-8 px-6 w-full">
            <div className="flex flex-col gap-4 items-start w-full">
              <div className="pb-1 w-full">
                <Link to="/booking" className="inline-flex gap-2 items-center">
                  <img src={iconBack} alt="" className="size-5" />
                  <span className="font-semibold text-[16px] leading-6 text-[#6b7280]">Kembali ke Konfirmasi Booking</span>
                </Link>
              </div>
              <h1 className="font-bold text-[36px] leading-[44px] tracking-[-0.75px] text-[#111827]">Pembayaran</h1>
            </div>

            <div className="grid grid-cols-12 gap-8 w-full items-start">
              <section className="col-span-7 flex flex-col gap-6 items-start">
                <div className="bg-[#fef3c7] border border-[#e5e7eb] flex items-center justify-between p-[25px] w-full">
                  <div className="flex gap-3 items-start">
                    <div className="pt-0.5 h-[26px] w-6">
                      <img src={iconClock} alt="" className="size-6 block" />
                    </div>
                    <div className="flex flex-col gap-0.5">
                      <p className="font-semibold text-[18px] leading-[26px] tracking-[-0.15px] text-[#92400e]">
                        Selesaikan pembayaran sebelum waktu habis
                      </p>
                      <p className="text-[16px] leading-6 text-[#92400e]">Slot lapangan ditahan sementara untuk Anda.</p>
                    </div>
                  </div>
                  <div className="bg-white border border-[#e5e7eb] px-[21px] py-[13px]">
                    <span className="font-bold text-[36px] leading-[44px] tracking-[-0.75px] text-[#111827]">
                      {pad(Math.floor(seconds / 60))}:{pad(seconds % 60)}
                    </span>
                  </div>
                </div>

                <div className="bg-white border border-[#e5e7eb] shadow-[0px_1px_1.5px_rgba(17,24,39,0.06),0px_1px_1px_rgba(17,24,39,0.04)] flex flex-col gap-4 items-start p-[25px] w-full">
                  <div className="border-b border-[#e5e7eb] flex items-center justify-between pb-[17px] w-full">
                    <h2 className="font-semibold text-[18px] leading-[26px] tracking-[-0.15px] text-[#111827]">Pilih Metode Pembayaran</h2>
                    <SimBadge px="px-3" />
                  </div>
                  <div role="radiogroup" className="flex flex-col gap-3 items-start w-full">
                    {methods.map((m) => {
                      const on = method === m.id
                      return (
                        <button
                          key={m.id}
                          type="button"
                          role="radio"
                          aria-checked={on}
                          onClick={() => setMethod(m.id)}
                          className={`bg-white flex items-center justify-between w-full cursor-pointer text-left ${
                            on ? 'border-2 border-[#f59e0b] py-[18px] pl-[17px] pr-[18px]' : 'border border-[#e5e7eb] p-[17px]'
                          }`}
                        >
                          <div className={`flex items-center ${on ? 'gap-[15px]' : 'gap-4'}`}>
                            {on ? (
                              <div className="bg-[#111827] border border-[#111827] flex items-center justify-center overflow-clip p-px rounded-[20px] size-[22px]">
                                <img src={iconRadioOn} alt="" className="size-5 block" />
                              </div>
                            ) : (
                              <div className="bg-white border border-[#d1d5db] rounded-[20px] size-5" />
                            )}
                            <div
                              className={`flex items-center justify-center rounded-lg h-10 ${
                                on ? 'bg-[#fef3c7] pr-px w-[41px]' : 'bg-[#f3f4f6] w-10'
                              }`}
                            >
                              <img src={m.icon} alt="" className={`${m.iconSize} block`} />
                            </div>
                            <div className="flex flex-col">
                              <span className="font-semibold text-[18px] leading-[26px] tracking-[-0.15px] text-[#111827]">{m.label}</span>
                              <span className="text-[16px] leading-6 text-[#6b7280]">{m.desc}</span>
                            </div>
                          </div>
                          <SimBadge />
                        </button>
                      )
                    })}
                  </div>
                </div>
              </section>

              <aside className="col-span-5 bg-white border border-[#e5e7eb] shadow-[0px_1px_1.5px_rgba(17,24,39,0.06),0px_1px_1px_rgba(17,24,39,0.04)] flex flex-col gap-6 items-start p-[25px]">
                <div className="border-b border-[#e5e7eb] flex items-center justify-between pb-[17px] w-full">
                  <h2 className="font-semibold text-[18px] leading-[26px] tracking-[-0.15px] text-[#111827]">Ringkasan Pesanan</h2>
                  <span className="bg-[#fef3c7] rounded-full px-3 py-1 font-semibold text-[12px] leading-4 tracking-[0.25px] text-[#92400e]">Pending</span>
                </div>
                <div className="flex gap-4 items-center w-full">
                  <div className="border border-[#e5e7eb] h-16 w-20 overflow-clip relative rounded-lg shrink-0">
                    <img src={fotoLapangan} alt="Futsal A1" className="absolute -left-px -top-2 h-[95px] w-20 max-w-none object-cover" />
                  </div>
                  <div className="flex flex-col gap-1 items-start">
                    <span className="bg-[#fef3c7] rounded-full px-[10px] py-0.5 font-semibold text-[12px] leading-4 tracking-[0.25px] text-[#92400e]">Futsal</span>
                    <h3 className="font-semibold text-[18px] leading-[26px] tracking-[-0.15px] text-[#111827]">Futsal A1</h3>
                  </div>
                </div>
                <div className="border-t border-[#e5e7eb] flex flex-col gap-3 pt-[17px] w-full">
                  <SummaryRow label="Pemesan" value="Udin Serudin" />
                  <SummaryRow label="Tanggal" value="Rabu, 2 Des 2026" />
                  <SummaryRow label="Jam Main" value="19.00–21.00 WIB" />
                  <SummaryRow label="Durasi" value="2 jam" />
                  <SummaryRow label="Metode" value={selected.label} />
                </div>
                <div className="border-t border-[#e5e7eb] flex items-baseline justify-between pt-[17px] w-full">
                  <span className="text-[16px] leading-6 text-[#6b7280]">Total Harga</span>
                  <span className="font-bold text-[28px] leading-9 tracking-[-0.5px] text-[#111827]">Rp240.000</span>
                </div>
                <button
                  type="button"
                  onClick={() => navigate('/pembayaran-berhasil')}
                  className="bg-[#f59e0b] hover:bg-[#d97706] h-12 w-full px-6 flex items-center justify-center cursor-pointer font-semibold text-[16px] leading-6 text-[#111827]"
                >
                  Bayar Sekarang
                </button>
              </aside>
            </div>
          </div>
        </main>
        <div className="pt-12 w-full">
          <PelangganFooter />
        </div>
      </div>
    </div>
  )
}
