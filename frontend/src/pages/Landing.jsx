import { Link } from 'react-router-dom';
import imgLogo from '../assets/Landing/logo.png';
import imgHero from '../assets/Landing/hero.png';
import imgFutsal from '../assets/Landing/futsal-a1.png';
import imgBasket from '../assets/Landing/basket-e1.png';
import iconClock from '../assets/Landing/icon-clock.svg';
import iconArrow from '../assets/Landing/icon-arrow.svg';
import sportFutsal from '../assets/Landing/sport-futsal.svg';
import sportBadminton from '../assets/Landing/sport-badminton.svg';
import sportTenis from '../assets/Landing/sport-tenis.svg';
import sportPadel from '../assets/Landing/sport-padel.svg';
import sportBasket from '../assets/Landing/sport-basket.svg';
import step1 from '../assets/Landing/step-1.svg';
import step2 from '../assets/Landing/step-2.svg';
import step3 from '../assets/Landing/step-3.svg';

const sports = [
  { name: 'Futsal', count: '3 lapangan', price: 'Mulai Rp120.000/jam', icon: sportFutsal },
  { name: 'Badminton', count: '4 lapangan', price: 'Mulai Rp60.000/jam', icon: sportBadminton },
  { name: 'Tenis Lapangan', count: '3 lapangan', price: 'Mulai Rp100.000/jam', icon: sportTenis },
  { name: 'Padel', count: '4 lapangan', price: 'Mulai Rp180.000/jam', icon: sportPadel },
  { name: 'Basket', count: '3 lapangan', price: 'Mulai Rp150.000/jam', icon: sportBasket },
];

const steps = [
  { title: '1. Pilih Lapangan', lines: ['Cari cabang olahraga dan lapangan', 'sesuai kebutuhan serta anggaran Anda.'], icon: step1, tall: true },
  { title: '2. Pilih Jam', lines: ['Tentukan tanggal dan slot jam kosong', 'antara pukul 08.00 hingga 22.00 WIB.'], icon: step2, tall: true },
  { title: '3. Bayar', lines: ['Selesaikan pembayaran melalui metode', 'pilihan dan dapatkan kode booking', 'instan.'], icon: step3, tall: false },
];

const featured = [
  { id: 1, sport: 'Futsal', name: 'Futsal A1', price: 'Rp120.000', img: imgFutsal },
  { id: 2, sport: 'Padel', name: 'Padel D1', price: 'Rp180.000', img: imgHero },
  { id: 3, sport: 'Basket', name: 'Basket E1', price: 'Rp150.000', img: imgBasket },
];

const scrollTo = (id) => document.getElementById(id)?.scrollIntoView({ behavior: 'smooth' });

export default function Landing() {
  return (
    <div className="flex flex-col items-start w-full bg-[#fafaf9] font-['Inter']">
      <div className="flex flex-col items-start min-h-[1024px] w-full">
        {/* Header */}
        <header className="bg-white border-[#e5e7eb] border-b flex flex-col items-start pb-px px-[120px] w-full">
          <div className="h-[80px] max-w-[1200px] w-full">
            <div className="flex items-center justify-between max-w-[inherit] px-[24px] size-full">
              <Link to="/" className="flex gap-[12px] items-center rounded-[8px]">
                <div className="relative shrink-0 size-[40px]">
                  <img alt="" className="absolute inset-0 max-w-none object-cover pointer-events-none size-full" src={imgLogo} />
                </div>
                <span className="font-semibold text-[#111827] text-[20px] leading-[28px] tracking-[-0.5px] whitespace-nowrap">Jaguar Space</span>
              </Link>
              <nav className="flex gap-[8px] items-center">
                <button type="button" onClick={() => scrollTo('olahraga')} className="px-[16px] py-[8px] font-semibold text-[#6b7280] text-[16px] leading-[24px] whitespace-nowrap cursor-pointer hover:text-[#111827]">Olahraga</button>
                <button type="button" onClick={() => scrollTo('cara-kerja')} className="px-[16px] py-[8px] font-semibold text-[#6b7280] text-[16px] leading-[24px] whitespace-nowrap cursor-pointer hover:text-[#111827]">Cara Kerja</button>
                <button type="button" onClick={() => scrollTo('lapangan')} className="px-[16px] py-[8px] font-semibold text-[#6b7280] text-[16px] leading-[24px] whitespace-nowrap cursor-pointer hover:text-[#111827]">Lapangan</button>
              </nav>
              <div className="flex gap-[8px] items-center">
                <Link to="/login" className="bg-white border border-[#e5e7eb] flex h-[48px] items-center justify-center px-[21px] py-px font-semibold text-[#111827] text-[16px] leading-[24px]">Masuk</Link>
                <Link to="/registrasi" className="bg-[#f59e0b] flex h-[48px] items-center justify-center px-[20px] font-semibold text-[#111827] text-[16px] leading-[24px]">Daftar</Link>
              </div>
            </div>
          </div>
        </header>

        {/* Main */}
        <main className="flex flex-col items-start px-[120px] w-full">
          <div className="flex flex-col gap-[48px] items-start max-w-[1200px] px-[24px] py-[48px] w-full">
            {/* Hero */}
            <section className="grid grid-cols-12 gap-x-[32px] gap-y-[32px] grid-rows-[350px] w-full">
              <div className="col-span-6 flex flex-col gap-[24px] items-start self-center">
                <div className="bg-[#fef3c7] flex gap-[8px] items-center px-[12px] py-[4px] rounded-full">
                  <span className="relative shrink-0 size-[16px]">
                    <img alt="" className="absolute block inset-0 max-w-none size-full" src={iconClock} />
                  </span>
                  <span className="font-semibold text-[#92400e] text-[12px] leading-[16px] tracking-[0.25px] whitespace-nowrap">Buka Setiap Hari · 08.00–22.00 WIB</span>
                </div>
                <h1 className="font-bold text-[#111827] text-[36px] leading-[44px] tracking-[-0.75px] whitespace-nowrap">Pesan Lapangan Tanpa Antre</h1>
                <div className="max-w-[738px] pr-[17.94px]">
                  <p className="text-[#6b7280] text-[18px] leading-[28px] whitespace-nowrap">
                    Pilih dari 17 lapangan olahraga berstandar turnamen—mulai dari<br />
                    Futsal hingga Padel—cek jadwal kosong secara langsung, dan<br />
                    konfirmasi dalam hitungan detik.
                  </p>
                </div>
                <div className="flex flex-wrap items-center content-center gap-y-[16px] pt-[4px]">
                  <Link to="/login" className="bg-[#f59e0b] flex gap-[8px] h-[48px] items-center justify-center px-[28px] cursor-pointer">
                    <span className="font-semibold text-[#111827] text-[16px] leading-[24px] whitespace-nowrap">Pesan Sekarang</span>
                    <span className="relative shrink-0 size-[20px]">
                      <img alt="" className="absolute block inset-0 max-w-none size-full" src={iconArrow} />
                    </span>
                  </Link>
                </div>
              </div>
              <div className="col-span-6 bg-[#f3f4f6] border border-[#e5e7eb] overflow-hidden p-px relative shadow-[0px_10px_20px_-5px_rgba(17,24,39,0.08)]">
                <div className="relative size-full overflow-hidden">
                  <img alt="Lapangan olahraga modern di Jaguar Arena" className="absolute inset-0 max-w-none object-cover pointer-events-none size-full" src={imgHero} />
                </div>
              </div>
            </section>

            {/* Jenis olahraga */}
            <section id="olahraga" className="flex flex-col gap-[24px] items-start w-full">
              <div className="flex flex-col gap-[4px] items-start w-full">
                <h2 className="font-bold text-[#111827] text-[28px] leading-[36px] tracking-[-0.5px] w-full">Pilihan Cabang Olahraga</h2>
                <p className="text-[#6b7280] text-[16px] leading-[24px] w-full">Tersedia lima cabang olahraga favorit dengan tarif transparan per jam.</p>
              </div>
              <div className="flex gap-[16px] items-stretch justify-center w-full">
                {sports.map((s) => (
                  <Link
                    key={s.name}
                    to="/lapangan"
                    className="bg-white border border-[#e5e7eb] flex flex-1 flex-col gap-[16px] items-start min-w-px p-[25px] shadow-[0px_1px_1.5px_rgba(17,24,39,0.06)] hover:border-[#f59e0b]"
                  >
                    <div className="flex flex-col gap-[12px] items-start w-full">
                      <div className="bg-[#fef3c7] flex items-center justify-center rounded-[8px] size-[44px]">
                        <span className="relative shrink-0 size-[24px]">
                          <img alt="" className="absolute block inset-0 max-w-none size-full" src={s.icon} />
                        </span>
                      </div>
                      <div className="flex flex-col gap-[2px] items-start w-full">
                        <h3 className="font-semibold text-[#111827] text-[18px] leading-[26px] tracking-[-0.15px] w-full">{s.name}</h3>
                        <p className="font-medium text-[#6b7280] text-[14px] leading-[20px] w-full">{s.count}</p>
                      </div>
                    </div>
                    <div className="border-[#e5e7eb] border-t w-full pb-[1.5px] pt-[15.5px]">
                      <p className="font-medium text-[#111827] text-[14px] leading-[20px] whitespace-nowrap">{s.price}</p>
                    </div>
                  </Link>
                ))}
              </div>
            </section>

            {/* Cara kerja */}
            <section id="cara-kerja" className="bg-white border border-[#e5e7eb] flex flex-col gap-[24px] items-start p-[33px] shadow-[0px_1px_1.5px_rgba(17,24,39,0.06)] w-full">
              <div className="flex flex-col gap-[4px] items-start w-full">
                <h2 className="font-bold text-[#111827] text-[28px] leading-[36px] tracking-[-0.5px] w-full">Cara Kerja</h2>
                <p className="text-[#6b7280] text-[16px] leading-[24px] w-full">Tiga langkah cepat untuk mengamankan jadwal bermain Anda.</p>
              </div>
              <div className="flex gap-[24px] items-start justify-center w-full">
                {steps.map((s) => (
                  <div
                    key={s.title}
                    className={`bg-[#fafaf9] border border-[#e5e7eb] flex flex-1 flex-col gap-[12px] items-start min-w-px px-[17px] pt-[17px] ${s.tall ? 'pb-[41px]' : 'pb-[17px]'}`}
                  >
                    <div className="bg-[#111827] flex items-center justify-center rounded-[8px] size-[44px]">
                      <span className="relative shrink-0 size-[22px]">
                        <img alt="" className="absolute block inset-0 max-w-none size-full" src={s.icon} />
                      </span>
                    </div>
                    <h3 className="font-semibold text-[#111827] text-[18px] leading-[26px] tracking-[-0.15px] w-full">{s.title}</h3>
                    <p className="text-[#6b7280] text-[16px] leading-[24px] w-full">
                      {s.lines.map((l, i) => (
                        <span key={l}>
                          {l}
                          {i < s.lines.length - 1 && <br />}
                        </span>
                      ))}
                    </p>
                  </div>
                ))}
              </div>
            </section>

            {/* Lapangan unggulan */}
            <section id="lapangan" className="flex flex-col gap-[24px] items-start w-full">
              <div className="flex items-end justify-between w-full">
                <div className="flex flex-col gap-[4px] items-start">
                  <h2 className="font-bold text-[#111827] text-[28px] leading-[36px] tracking-[-0.5px] whitespace-nowrap w-full">Lapangan Unggulan</h2>
                  <p className="text-[#6b7280] text-[16px] leading-[24px] whitespace-nowrap w-full">Arena favorit pelanggan dengan fasilitas terbaik minggu ini.</p>
                </div>
                <Link to="/lapangan" className="font-semibold text-[#6b7280] text-[16px] leading-[24px] whitespace-nowrap hover:text-[#111827]">Lihat Semua Lapangan</Link>
              </div>
              <div className="flex gap-[24px] items-start justify-center w-full">
                {featured.map((f) => (
                  <article
                    key={f.id}
                    className="bg-white border border-[#e5e7eb] flex flex-1 flex-col items-start justify-between min-w-px overflow-hidden p-px self-stretch shadow-[0px_1px_3px_rgba(17,24,39,0.06),0px_1px_2px_rgba(17,24,39,0.04)]"
                  >
                    <div className="flex flex-col items-start w-full">
                      <div className="aspect-[16/10] bg-[#f3f4f6] overflow-hidden relative w-full">
                        <img alt={`Lapangan ${f.name}`} className="absolute inset-0 max-w-none object-cover pointer-events-none size-full" src={f.img} />
                      </div>
                      <div className="flex flex-col gap-[8px] items-start p-[24px] w-full">
                        <div className="flex items-center w-full">
                          <span className="bg-[#fef3c7] px-[12px] py-[4px] rounded-full font-semibold text-[#92400e] text-[12px] leading-[16px] tracking-[0.25px] whitespace-nowrap">{f.sport}</span>
                        </div>
                        <h3 className="font-semibold text-[#111827] text-[18px] leading-[26px] tracking-[-0.15px] w-full">{f.name}</h3>
                        <p className="flex gap-[4px] items-baseline pt-[4px] w-full whitespace-nowrap">
                          <span className="font-semibold text-[#111827] text-[20px] leading-[28px] tracking-[-0.25px]">{f.price}</span>
                          <span className="text-[#6b7280] text-[16px] leading-[24px]">/jam</span>
                        </p>
                      </div>
                    </div>
                    <div className="flex flex-col items-start pb-[24px] px-[24px] w-full">
                      <Link to={`/lapangan/${f.id}`} className="bg-[#f59e0b] flex h-[48px] items-center justify-center px-[24px] w-full font-semibold text-[#111827] text-[16px] leading-[24px] whitespace-nowrap">Lihat Jadwal</Link>
                    </div>
                  </article>
                ))}
              </div>
            </section>
          </div>
        </main>

        {/* Footer */}
        <div className="flex flex-col items-start pt-[48px] w-full">
          <footer className="bg-white border-[#e5e7eb] border-t flex flex-col items-start pt-px px-[120px] w-full">
            <div className="max-w-[1200px] w-full">
              <div className="flex items-center justify-between max-w-[inherit] p-[24px] size-full">
                <div className="flex gap-[8px] items-center">
                  <span className="font-semibold text-[#111827] text-[16px] leading-[24px] whitespace-nowrap">Jaguar Arena</span>
                  <span className="text-[#6b7280] text-[16px] leading-[24px] whitespace-nowrap">·</span>
                  <span className="text-[#6b7280] text-[16px] leading-[24px] whitespace-nowrap">Jam Operasional 08.00–22.00 WIB</span>
                </div>
                <span className="text-[#6b7280] text-[16px] leading-[24px] whitespace-nowrap">© 2026 Jaguar Space. Semua hak dilindungi.</span>
              </div>
            </div>
          </footer>
        </div>
      </div>
    </div>
  );
}
