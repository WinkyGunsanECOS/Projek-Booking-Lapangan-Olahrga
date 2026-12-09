import { Link, useNavigate } from 'react-router-dom'
import AdminSidebar from '../components/AdminSidebar'
import iconBooking from '../assets/DashboardAdmin/icon-booking.svg'
import iconRevenue from '../assets/DashboardAdmin/icon-revenue.svg'
import iconPopular from '../assets/DashboardAdmin/icon-popular.svg'
import iconPending from '../assets/DashboardAdmin/icon-pending.svg'
import gridLine from '../assets/DashboardAdmin/grid-line.svg'
import chartArea from '../assets/DashboardAdmin/chart-area.svg'
import chartLine from '../assets/DashboardAdmin/chart-line.svg'
import dot1 from '../assets/DashboardAdmin/dot-1.svg'
import dot2 from '../assets/DashboardAdmin/dot-2.svg'
import dot3 from '../assets/DashboardAdmin/dot-3.svg'
import dot4 from '../assets/DashboardAdmin/dot-4.svg'
import dot5 from '../assets/DashboardAdmin/dot-5.svg'
import dot6 from '../assets/DashboardAdmin/dot-6.svg'

const METRICS = [
  {
    label: 'Booking Hari Ini',
    value: '24',
    icon: iconBooking,
    iconBg: 'bg-[#fef3c7]',
  },
  {
    label: 'Pendapatan Bulan Ini',
    value: 'Rp48.600.000',
    icon: iconRevenue,
    iconBg: 'bg-[#dcfce7]',
  },
  {
    label: 'Lapangan Terpopuler',
    value: 'Futsal A1',
    icon: iconPopular,
    iconBg: 'bg-[#fef3c7]',
  },
  {
    label: 'Menunggu Pembayaran',
    value: '5',
    icon: iconPending,
    iconBg: 'bg-[#fef3c7]',
  },
]

const RECENT_BOOKINGS = [
  {
    id: 'BK-20261202-024',
    pelanggan: 'Udin Serudin',
    lapangan: 'Futsal A1',
    jadwal: 'Rab, 2 Des · 19.00–21.00',
    total: 'Rp240.000',
    status: 'Confirmed',
    badgeCls: 'bg-[#dcfce7] text-[#166534]',
  },
  {
    id: 'BK-20261202-023',
    pelanggan: 'Raka Pratama',
    lapangan: 'Padel D2',
    jadwal: 'Rab, 2 Des · 20.00–21.00',
    total: 'Rp180.000',
    status: 'Pending',
    badgeCls: 'bg-[#fef3c7] text-[#92400e]',
  },
  {
    id: 'BK-20261202-022',
    pelanggan: 'Siti Rahma',
    lapangan: 'Badminton B1',
    jadwal: 'Rab, 2 Des · 16.00–18.00',
    total: 'Rp120.000',
    status: 'Completed',
    badgeCls: 'bg-[#dbeafe] text-[#1e40af]',
  },
  {
    id: 'BK-20261202-021',
    pelanggan: 'Bima Nugroho',
    lapangan: 'Basket E1',
    jadwal: 'Rab, 2 Des · 18.00–19.00',
    total: 'Rp150.000',
    status: 'Cancelled',
    badgeCls: 'bg-[#fee2e2] text-[#991b1b]',
  },
  {
    id: 'BK-20261202-020',
    pelanggan: 'Dina Lestari',
    lapangan: 'Tenis C1',
    jadwal: 'Rab, 2 Des · 15.00–16.00',
    total: 'Rp100.000',
    status: 'Expired',
    badgeCls: 'bg-[#f3f4f6] text-[#4b5563]',
  },
]

const X_LABELS = [
  { label: '26 Nov', left: '16.5%', bold: false },
  { label: '27 Nov', left: '28.0%', bold: false },
  { label: '28 Nov', left: '39.4%', bold: false },
  { label: '29 Nov', left: '50.8%', bold: false },
  { label: '30 Nov', left: '62.2%', bold: false },
  { label: '1 Des', left: '73.9%', bold: false },
  { label: '2 Des', left: '85.2%', bold: true },
]

export default function DashboardAdmin() {
  const navigate = useNavigate()

  return (
    <div className="min-h-screen bg-[#fafaf9] flex w-full">
      <AdminSidebar active="dashboard" />

      <main className="flex-1 min-w-0 p-8 flex flex-col gap-8">
        <div className="flex items-end justify-between gap-4 w-full">
          <div className="flex flex-col gap-1">
            <h1 className="font-bold text-[36px] leading-[44px] tracking-[-0.75px] text-[#111827]">
              Dashboard Pengelola
            </h1>
            <p className="text-[16px] leading-6 text-[#6b7280]">
              Ringkasan operasional dan pendapatan Jaguar Space.
            </p>
          </div>
          <span className="font-semibold text-[16px] leading-6 text-[#6b7280] whitespace-nowrap">
            Rabu, 2 Des 2026
          </span>
        </div>

        <section className="grid grid-cols-4 gap-4 w-full">
          {METRICS.map((m) => (
            <article
              key={m.label}
              className="bg-white border border-[#e5e7eb] shadow-[0px_1px_1.5px_rgba(17,24,39,0.06)] p-[17px] flex flex-col gap-3"
            >
              <div className="flex items-center justify-between w-full">
                <span className="font-semibold text-[12px] leading-4 tracking-[0.25px] text-[#6b7280]">
                  {m.label}
                </span>
                <div className={`${m.iconBg} rounded-[8px] size-[32px] flex items-center justify-center shrink-0`}>
                  <img src={m.icon} alt="" className="size-[18px]" />
                </div>
              </div>
              <p className="font-bold text-[28px] leading-[36px] tracking-[-0.5px] text-[#111827]">
                {m.value}
              </p>
            </article>
          ))}
        </section>

        <section className="bg-white border border-[#e5e7eb] shadow-[0px_1px_1.5px_rgba(17,24,39,0.06)] p-[25px] flex flex-col gap-4 w-full">
          <div className="flex items-center justify-between gap-4 w-full">
            <div className="flex flex-col">
              <h2 className="font-semibold text-[18px] leading-[26px] tracking-[-0.15px] text-[#111827]">
                Pendapatan 7 Hari Terakhir
              </h2>
              <span className="font-medium text-[14px] leading-5 text-[#6b7280]">
                26 Nov – 2 Des 2026
              </span>
            </div>
            <div className="flex gap-2 items-baseline whitespace-nowrap">
              <span className="font-medium text-[14px] leading-5 text-[#6b7280]">
                Total 7 Hari:
              </span>
              <span className="font-semibold text-[20px] leading-[28px] tracking-[-0.25px] text-[#111827]">
                Rp12.480.000
              </span>
            </div>
          </div>

          <div className="h-[224px] relative w-full" aria-label="Grafik garis pendapatan 7 hari terakhir">
            <div className="absolute inset-[9.09%_11.94%_90.91%_15.74%]">
              <img alt="" className="block max-w-none size-full" src={gridLine} />
            </div>
            <div className="absolute inset-[31.82%_11.94%_68.18%_15.74%]">
              <img alt="" className="block max-w-none size-full" src={gridLine} />
            </div>
            <div className="absolute inset-[54.55%_11.94%_45.45%_15.74%]">
              <img alt="" className="block max-w-none size-full" src={gridLine} />
            </div>
            <div className="absolute inset-[77.27%_11.94%_22.73%_15.74%]">
              <img alt="" className="block max-w-none size-full" src={gridLine} />
            </div>

            <span className="absolute left-[11.8%] top-[5.5%] text-[12px] text-[#6b7280]">Rp3jt</span>
            <span className="absolute left-[11.8%] top-[28.3%] text-[12px] text-[#6b7280]">Rp2jt</span>
            <span className="absolute left-[12.1%] top-[51.0%] text-[12px] text-[#6b7280]">Rp1jt</span>
            <span className="absolute left-[12.5%] top-[73.7%] text-[12px] text-[#6b7280]">Rp0</span>

            <div className="absolute inset-[17.27%_13.84%_22.73%_17.65%]">
              <img alt="" className="block max-w-none size-full" src={chartArea} />
            </div>
            <div className="absolute inset-[17.27%_13.84%_53.64%_17.65%]">
              <img alt="" className="block max-w-none size-full" src={chartLine} />
            </div>

            <div className="absolute inset-[44.09%_81.88%_51.36%_17.17%]">
              <img alt="" className="block max-w-none size-full" src={dot1} />
            </div>
            <div className="absolute inset-[36.82%_70.46%_58.64%_28.59%]">
              <img alt="" className="block max-w-none size-full" src={dot1} />
            </div>
            <div className="absolute inset-[23.18%_59.04%_72.27%_40.01%]">
              <img alt="" className="block max-w-none size-full" src={dot2} />
            </div>
            <div className="absolute inset-[15%_47.62%_80.45%_51.43%]">
              <img alt="" className="block max-w-none size-full" src={dot3} />
            </div>
            <div className="absolute inset-[40.45%_36.2%_55%_62.85%]">
              <img alt="" className="block max-w-none size-full" src={dot4} />
            </div>
            <div className="absolute inset-[30.45%_24.78%_65%_74.27%]">
              <img alt="" className="block max-w-none size-full" src={dot5} />
            </div>
            <div className="absolute inset-[17.73%_13.36%_77.73%_85.68%]">
              <img alt="" className="block max-w-none size-full" src={dot6} />
            </div>

            {X_LABELS.map((item) => (
              <span
                key={item.label}
                style={{ left: item.left }}
                className={`absolute top-[84.5%] text-[12px] whitespace-nowrap ${
                  item.bold ? 'font-semibold text-[#111827]' : 'text-[#6b7280]'
                }`}
              >
                {item.label}
              </span>
            ))}
          </div>
        </section>

        <section className="flex flex-col gap-4 w-full">
          <div className="flex items-center justify-between w-full">
            <h2 className="font-semibold text-[20px] leading-[28px] tracking-[-0.25px] text-[#111827]">
              Booking Terbaru
            </h2>
            <Link
              to="/admin/booking"
              className="font-semibold text-[16px] leading-6 text-[#6b7280] hover:text-[#111827] transition-colors"
            >
              Lihat Semua
            </Link>
          </div>

          <div className="bg-white border border-[#e5e7eb] shadow-[0px_1px_3px_0px_rgba(17,24,39,0.06)] overflow-x-auto w-full">
            <table className="w-full border-collapse text-left">
              <thead>
                <tr className="bg-[#fafaf9] border-b border-[#e5e7eb]">
                  <th className="px-4 py-[14px] font-medium text-[14px] leading-5 text-[#6b7280]">Kode</th>
                  <th className="px-4 py-[14px] font-medium text-[14px] leading-5 text-[#6b7280]">Pelanggan</th>
                  <th className="px-4 py-[14px] font-medium text-[14px] leading-5 text-[#6b7280]">Lapangan</th>
                  <th className="px-4 py-[14px] font-medium text-[14px] leading-5 text-[#6b7280]">Tanggal &amp; Jam</th>
                  <th className="px-4 py-[14px] font-medium text-[14px] leading-5 text-[#6b7280]">Total</th>
                  <th className="px-4 py-[14px] font-medium text-[14px] leading-5 text-[#6b7280] text-right">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#e5e7eb]">
                {RECENT_BOOKINGS.map((row) => (
                  <tr
                    key={row.id}
                    onClick={() => navigate('/admin/booking')}
                    className="bg-white hover:bg-[#fafaf9] cursor-pointer transition-colors"
                  >
                    <td className="px-4 py-[17.5px] font-semibold text-[16px] leading-6 text-[#111827] whitespace-nowrap">
                      {row.id}
                    </td>
                    <td className="px-4 py-[17.5px] text-[16px] leading-6 text-[#111827] whitespace-nowrap">
                      {row.pelanggan}
                    </td>
                    <td className="px-4 py-[17.5px] text-[16px] leading-6 text-[#111827] whitespace-nowrap">
                      {row.lapangan}
                    </td>
                    <td className="px-4 py-[17.5px] text-[16px] leading-6 text-[#6b7280] whitespace-nowrap">
                      {row.jadwal}
                    </td>
                    <td className="px-4 py-[17.5px] font-semibold text-[16px] leading-6 text-[#111827] whitespace-nowrap">
                      {row.total}
                    </td>
                    <td className="px-4 py-[17.5px] text-right whitespace-nowrap">
                      <span className={`inline-flex items-center px-3 py-1 rounded-full font-semibold text-[12px] leading-4 tracking-[0.25px] ${row.badgeCls}`}>
                        {row.status}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      </main>
    </div>
  )
}
