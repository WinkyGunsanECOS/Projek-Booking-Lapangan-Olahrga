import { useState } from 'react';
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
  const [menuOpen, setMenuOpen] = useState(false);

  const handleNavClick = (id) => {
    setMenuOpen(false);
    scrollTo(id);
  };

  return (
    <div className="flex flex-col items-start w-full bg-[#fafaf9] font-['Inter'] overflow-x-hidden">
      <div className="flex flex-col items-start min-h-screen lg:min-h-[1024px] w-full">
        {/* Header */}
        <header className="bg-white border-[#e5e7eb] border-b flex flex-col items-start pb-px px-4 sm:px-6 lg:px-[120px] w-full">
          <div className="h-[80px] max-w-[1200px] mx-auto w-full">
            <div className="flex items-center justify-between px-0 lg:px-[24px] size-full">
              <Link to="/" className="flex gap-[12px] items-center rounded-[8px]">
                <div className="relative shrink-0 size-[40px]">
                  <img alt="" className="absolute inset-0 max-w-none object-cover pointer-events-none size-full" src={imgLogo} />
                </div>
                <span className="font-semibold text-[#111827] text-[20px] leading-[28px] tracking-[-0.5px] whitespace-nowrap">Jaguar Space</span>
              </Link>
              <nav className="hidden md:flex gap-[8px] items-center">
                <button type="button" onClick={() => scrollTo('olahraga')} className="px-[16px] py-[8px] font-semibold text-[#6b7280] text-[16px] leading-[24px] whitespace-nowrap cursor-pointer hover:text-[#111827]">Olahraga</button>
                <button type="button" onClick={() => scrollTo('cara-kerja')} className="px-[16px] py-[8px] font-semibold text-[#6b7280] text-[16px] leading-[24px] whitespace-nowrap cursor-pointer hover:text-[#111827]">Cara Kerja</button>
                <button type="button" onClick={() => scrollTo('lapangan')} className="px-[16px] py-[8px] font-semibold text-[#6b7280] text-[16px] leading-[24px] whitespace-nowrap cursor-pointer hover:text-[#111827]">Lapangan</button>
              </nav>
              <div className="hidden md:flex gap-[8px] items-center">
                <Link to="/login" className="bg-white border border-[#e5e7eb] flex h-[48px] items-center justify-center px-[21px] py-px font-semibold text-[#111827] text-[16px] leading-[24px]">Masuk</Link>
                <Link to="/registrasi" className="bg-[#f59e0b] flex h-[48px] items-center justify-center px-[20px] font-semibold text-[#111827] text-[16px] leading-[24px]">Daftar</Link>
              </div>
              <button
                type="button"
                aria-label="Toggle menu"
                aria-expanded={menuOpen}
                onClick={() => setMenuOpen((prev) => !prev)}
                className="md:hidden inline-flex items-center justify-center p-2 border border-[#e5e7eb] text-[#111827] cursor-pointer"
              >
                <svg className="size-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                  {menuOpen ? (
                    <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
                  ) : (
                    <path strokeLinecap="round" strokeLinejoin="round" d="M4 6h16M4 12h16M4 18h16" />
                  )}
                </svg>
              </button>
            </div>
          </div>
          {menuOpen && (
            <div className="md:hidden w-full border-t border-[#e5e7eb] py-4 flex flex-col gap-3">
              <button type="button" onClick={() => handleNavClick('olahraga')} className="text-left px-2 py-2 font-semibold text-[#6b7280] text-[16px] hover:text-[#111827] cursor-pointer">Olahraga</button>
              <button type="button" onClick={() => handleNavClick('cara-kerja')} className="text-left px-2 py-2 font-semibold text-[#6b7280] text-[16px] hover:text-[#111827] cursor-pointer">Cara Kerja</button>
              <button type="button" onClick={() => handleNavClick('lapangan')} className="text-left px-2 py-2 font-semibold text-[#6b7280] text-[16px] hover:text-[#111827] cursor-pointer">Lapangan</button>
              <div className="flex gap-2 pt-2 border-t border-[#e5e7eb]">
                <Link to="/login" onClick={() => setMenuOpen(false)} className="flex-1 bg-white border border-[#e5e7eb] flex h-[44px] items-center justify-center px-4 font-semibold text-[#111827] text-[16px]">Masuk</Link>
                <Link to="/registrasi" onClick={() => setMenuOpen(false)} className="flex-1 bg-[#f59e0b] flex h-[44px] items-center justify-center px-4 font-semibold text-[#111827] text-[16px]">Daftar</Link>
              </div>
            </div>
          )}
        </header>

        {/* Main */}
        <main className="flex flex-col items-start px-4 sm:px-6 lg:px-[120px] w-full">
          <div className="flex flex-col gap-10 lg:gap-[48px] items-start max-w-[1200px] mx-auto px-0 lg:px-[24px] py-8 lg:py-[48px] w-full">
            {/* Hero */}
            <section className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:grid-rows-[350px] w-full">
              <div className="lg:col-span-6 flex flex-col gap-5 lg:gap-[24px] items-start self-center">
                <div className="bg-[#fef3c7] flex gap-[8px] items-center px-[12px] py-[4px] rounded-full">
                  <span className="relative shrink-0 size-[16px]">
                    <img alt="" className="absolute block inset-0 max-w-none size-full" src={iconClock} />
                  </span>
                  <span className="font-semibold text-[#92400e] text-[12px] leading-[16px] tracking-[0.25px] whitespace-nowrap">Buka Setiap Hari · 08.00–22.00 WIB</span>
                </div>
                <h1 className="font-bold text-[#111827] text-[28px] sm:text-[36px] leading-[36px] sm:leading-[44px] tracking-[-0.75px] lg:whitespace-nowrap">Pesan Lapangan Tanpa Antre</h1>
                <div className="max-w-[738px] lg:pr-[17.94px]">
                  <p className="text-[#6b7280] text-[16px] sm:text-[18px] leading-[26px] sm:leading-[28px] lg:whitespace-nowrap">
                    Pilih dari 17 lapangan olahraga berstandar turnamen—mulai dari<br className="hidden lg:inline" />{' '}
                    Futsal hingga Padel—cek jadwal kosong secara langsung, dan<br className="hidden lg:inline" />{' '}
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
              <div className="lg:col-span-6 w-full h-[220px] sm:h-[280px] lg:h-auto bg-[#f3f4f6] border border-[#e5e7eb] overflow-hidden p-px relative shadow-[0px_10px_20px_-5px_rgba(17,24,39,0.08)]">
                <div className="relative size-full overflow-hidden">
                  <img alt="Lapangan olahraga modern di Jaguar Space" className="absolute inset-0 max-w-none object-cover pointer-events-none size-full" src={imgHero} />
                </div>
              </div>
            </section>

            {/* Jenis olahraga */}
            <section id="olahraga" className="flex flex-col gap-[24px] items-start w-full">
              <div className="flex flex-col gap-[4px] items-start w-full">
                <h2 className="font-bold text-[#111827] text-[24px] sm:text-[28px] leading-[32px] sm:leading-[36px] tracking-[-0.5px] w-full">Pilihan Cabang Olahraga</h2>
                <p className="text-[#6b7280] text-[16px] leading-[24px] w-full">Tersedia lima cabang olahraga favorit dengan tarif transparan per jam.</p>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-[16px] w-full">
                {sports.map((s) => (
                  <Link
                    key={s.name}
                    to="/lapangan"
                    className="bg-white border border-[#e5e7eb] flex flex-col justify-between gap-[16px] items-start p-5 lg:p-[25px] shadow-[0px_1px_1.5px_rgba(17,24,39,0.06)] hover:border-[#f59e0b]"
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
                      <p className="font-medium text-[#111827] text-[14px] leading-[20px]">{s.price}</p>
                    </div>
                  </Link>
                ))}
              </div>
            </section>

            {/* Cara kerja */}
            <section id="cara-kerja" className="bg-white border border-[#e5e7eb] flex flex-col gap-[24px] items-start p-5 sm:p-[33px] shadow-[0px_1px_1.5px_rgba(17,24,39,0.06)] w-full">
              <div className="flex flex-col gap-[4px] items-start w-full">
                <h2 className="font-bold text-[#111827] text-[24px] sm:text-[28px] leading-[32px] sm:leading-[36px] tracking-[-0.5px] w-full">Cara Kerja</h2>
                <p className="text-[#6b7280] text-[16px] leading-[24px] w-full">Tiga langkah cepat untuk mengamankan jadwal bermain Anda.</p>
              </div>
              <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 lg:gap-[24px] w-full">
                {steps.map((s) => (
                  <div
                    key={s.title}
                    className={`bg-[#fafaf9] border border-[#e5e7eb] flex flex-col gap-[12px] items-start px-[17px] pt-[17px] pb-[17px] ${s.tall ? 'lg:pb-[41px]' : ''}`}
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
                          {i < s.lines.length - 1 && <br className="hidden lg:inline" />}
                          {i < s.lines.length - 1 && ' '}
                        </span>
                      ))}
                    </p>
                  </div>
                ))}
              </div>
            </section>

            {/* Lapangan unggulan */}
            <section id="lapangan" className="flex flex-col gap-[24px] items-start w-full">
              <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2 w-full">
                <div className="flex flex-col gap-[4px] items-start">
                  <h2 className="font-bold text-[#111827] text-[24px] sm:text-[28px] leading-[32px] sm:leading-[36px] tracking-[-0.5px] lg:whitespace-nowrap w-full">Lapangan Unggulan</h2>
                  <p className="text-[#6b7280] text-[16px] leading-[24px] lg:whitespace-nowrap w-full">Arena favorit pelanggan dengan fasilitas terbaik minggu ini.</p>
                </div>
                <Link to="/lapangan" className="font-semibold text-[#6b7280] text-[16px] leading-[24px] whitespace-nowrap hover:text-[#111827]">Lihat Semua Lapangan</Link>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-[24px] w-full">
                {featured.map((f) => (
                  <article
                    key={f.id}
                    className="bg-white border border-[#e5e7eb] flex flex-col items-start justify-between overflow-hidden p-px shadow-[0px_1px_3px_rgba(17,24,39,0.06),0px_1px_2px_rgba(17,24,39,0.04)]"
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
          <footer className="bg-white border-[#e5e7eb] border-t flex flex-col items-start pt-px px-4 sm:px-6 lg:px-[120px] w-full">
            <div className="max-w-[1200px] mx-auto w-full">
              <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-2 p-4 sm:p-[24px] w-full">
                <div className="flex flex-wrap gap-[8px] items-center">
                  <span className="font-semibold text-[#111827] text-[16px] leading-[24px] whitespace-nowrap">Jaguar Space</span>
                  <span className="text-[#6b7280] text-[16px] leading-[24px]">·</span>
                  <span className="text-[#6b7280] text-[16px] leading-[24px]">Jam Operasional 08.00–22.00 WIB</span>
                </div>
                <span className="text-[#6b7280] text-[14px] sm:text-[16px] leading-[24px]">© 2026 Jaguar Space. Semua hak dilindungi.</span>
              </div>
            </div>
          </footer>
        </div>
      </div>
    </div>
  );
}
