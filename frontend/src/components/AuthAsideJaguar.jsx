export default function AuthAsideJaguar({ logo }) {
  return (
    <aside className="hidden lg:flex bg-[#111827] flex-1 flex-col gap-[292px] items-start min-w-px p-[48px]">
      <div className="flex flex-col items-start w-full">
        <p className="font-['Inter'] font-semibold text-[#e5e7eb] text-[16px] leading-[24px] w-full">Jaguar Space</p>
      </div>
      <div className="flex flex-col gap-[24px] items-start max-w-[512px] py-[32px] w-full">
        <div className="flex gap-[16px] items-center">
          <div className="relative shrink-0 size-[64px]">
            <img alt="" className="absolute inset-0 max-w-none object-cover pointer-events-none size-full" src={logo} />
          </div>
          <p className="font-['Inter'] font-bold text-[28px] leading-[36px] text-white tracking-[-0.7px] whitespace-nowrap">Jaguar Space</p>
        </div>
        <p className="font-['Inter'] font-bold text-[28px] leading-[36px] text-white tracking-[-0.5px] whitespace-nowrap">Booking lapangan, tanpa ribet</p>
        <div className="flex flex-col items-start pr-[27.39px]">
          <p className="font-['Inter'] font-normal text-[18px] leading-[28px] text-[#e5e7eb] whitespace-nowrap">
            Akses 17 lapangan Futsal, Badminton, Tenis Lapangan,<br />
            Padel, dan Basket. Cek jadwal langsung dan bayar dalam<br />
            hitungan detik.
          </p>
        </div>
      </div>
      <div className="flex flex-col items-start pb-[1.5px] pt-[2.5px] w-full">
        <p className="font-['Inter'] font-medium text-[14px] leading-[20px] text-[#e5e7eb] w-full">Jam Operasional: Setiap Hari 08.00–22.00 WIB</p>
      </div>
    </aside>
  );
}
