import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import AuthAsideJaguar from '../components/AuthAsideJaguar';
import { apiRequest } from '../lib/api';
import imgLogo from '../assets/Registrasi/logo.png';
import imgEye from '../assets/Registrasi/eye.svg';
import imgAlert from '../assets/Registrasi/alert.svg';

const inputBase = 'bg-white h-[48px] flex-1 min-w-px py-[14px] text-[16px] text-[#111827] outline-none';

function PasswordField({ id, label, value, onChange, error }) {
  const [show, setShow] = useState(false);
  return (
    <div className="flex flex-col gap-[6px] items-start w-full">
      <label htmlFor={id} className="font-semibold text-[#111827] text-[16px] leading-[24px] w-full">{label}</label>
      <div className="relative flex items-center w-full">
        <input
          id={id}
          type={show ? 'text' : 'password'}
          value={value}
          onChange={onChange}
          required
          className={`${inputBase} ${
            error ? 'border-2 border-[#991b1b] pl-[18px] pr-[50px]' : 'border border-[#e5e7eb] pl-[17px] pr-[49px] focus:border-[#f59e0b]'
          }`}
        />
        <button
          type="button"
          aria-label={`Tampilkan ${label.toLowerCase()}`}
          onClick={() => setShow((s) => !s)}
          className="absolute flex items-center justify-center right-[8px] rounded-[8px] size-[36px] top-[6px] cursor-pointer"
        >
          <span className="relative shrink-0 size-[20px]">
            <img alt="" className="absolute block inset-0 max-w-none size-full" src={imgEye} />
          </span>
        </button>
      </div>
      {error && (
        <div className="flex gap-[6px] items-center w-full">
          <span className="relative shrink-0 size-[18px]">
            <img alt="" className="absolute block inset-0 max-w-none size-full" src={imgAlert} />
          </span>
          <p className="font-medium text-[#991b1b] text-[14px] leading-[20px]">{error}</p>
        </div>
      )}
    </div>
  );
}

export default function Registrasi() {
  const navigate = useNavigate();
  const [nama, setNama] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [konfirmasi, setKonfirmasi] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (konfirmasi !== password) {
      setError('Konfirmasi kata sandi tidak cocok.');
      return;
    }

    setError('');
    setLoading(true);

    try {
      await apiRequest('/register', {
        method: 'POST',
        body: {
          name: nama.trim(),
          email: email.trim(),
          password,
          password_confirmation: konfirmasi,
        },
      });

      navigate('/login');
    } catch (err) {
      setError(err.message || 'Gagal mendaftar. Periksa kembali data Anda.');
    } finally {
      setLoading(false);
    }
  };

  const textInput = 'bg-white border border-[#e5e7eb] h-[48px] px-[17px] py-[14px] w-full text-[16px] text-[#111827] outline-none focus:border-[#f59e0b]';

  return (
    <div className="flex flex-col items-start w-full bg-[#fafaf9] font-['Inter']">
      <div className="flex items-center lg:items-start justify-center min-h-screen lg:min-h-[1024px] w-full">
        <AuthAsideJaguar logo={imgLogo} />
        <main className="bg-[#fafaf9] flex flex-1 items-center justify-center min-w-px px-4 sm:px-[32px] py-8 lg:py-0 self-stretch">
          <section className="bg-white border border-[#e5e7eb] flex flex-1 flex-col gap-[24px] items-start max-w-[440px] min-w-px p-6 sm:p-[33px] shadow-[0px_1px_1.5px_rgba(17,24,39,0.06),0px_1px_1px_rgba(17,24,39,0.04)]">
            <div className="flex flex-col gap-[4px] items-start w-full">
              <h1 className="font-bold text-[#111827] text-[28px] leading-[36px] tracking-[-0.5px] w-full">Daftar</h1>
              <p className="text-[#6b7280] text-[16px] leading-[24px] w-full">Buat akun Jaguar Space baru untuk mulai memesan lapangan.</p>
            </div>
            <form onSubmit={handleSubmit} className="flex flex-col gap-[16px] items-start w-full">
              <div className="flex flex-col gap-[6px] items-start w-full">
                <label htmlFor="nama" className="font-semibold text-[#111827] text-[16px] leading-[24px] w-full">Nama Lengkap</label>
                <input id="nama" type="text" value={nama} onChange={(e) => setNama(e.target.value)} placeholder="Udin Serudin" required className={textInput} />
              </div>
              <div className="flex flex-col gap-[6px] items-start w-full">
                <label htmlFor="email" className="font-semibold text-[#111827] text-[16px] leading-[24px] w-full">Email</label>
                <input id="email" type="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="udin.serudin@gmail.com" required className={textInput} />
              </div>
              <PasswordField id="password" label="Kata Sandi" value={password} onChange={(e) => setPassword(e.target.value)} />
              <PasswordField id="konfirmasi" label="Konfirmasi Kata Sandi" value={konfirmasi} onChange={(e) => setKonfirmasi(e.target.value)} error={error} />
              <div className="flex flex-col h-[56px] items-start pt-[8px] w-full">
                <button
                  type="submit"
                  disabled={loading}
                  className="bg-[#f59e0b] cursor-pointer flex h-[48px] items-center justify-center px-[24px] w-full font-semibold text-[#111827] text-[16px] leading-[24px] disabled:opacity-60"
                >
                  {loading ? 'Memproses...' : 'Daftar'}
                </button>
              </div>
            </form>
            <div className="border-[#e5e7eb] border-t w-full pt-[9px]">
              <p className="flex gap-[4px] justify-center text-center text-[16px] leading-[24px] whitespace-nowrap">
                <span className="text-[#6b7280]">Sudah punya akun? </span>
                <Link to="/login" className="font-semibold text-[#111827] underline decoration-1">Masuk</Link>
              </p>
            </div>
          </section>
        </main>
      </div>
    </div>
  );
}