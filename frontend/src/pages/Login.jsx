import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import AuthAsideJaguar from '../components/AuthAsideJaguar';
import { apiRequest } from '../lib/api';
import imgLogo from '../assets/Login/logo.png';
import imgEye from '../assets/Login/eye.svg';
import imgAlert from '../assets/Login/alert.svg';

export default function Login() {
  const navigate = useNavigate();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [show, setShow] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!email.trim() || !password) {
      setError('Email dan kata sandi wajib diisi.');
      return;
    }

    setError('');
    setLoading(true);

    try {
      const response = await apiRequest('/login', {
        method: 'POST',
        body: {
          email: email.trim(),
          password,
        },
      });

      const payload = response?.data || response || {};
      const token = payload.token || payload.access_token || response?.token;
      let user = payload.user || response?.user;

      if (token) {
        localStorage.setItem('token', token);
      }

      if (!user && token) {
        const meRes = await apiRequest('/me');
        user = meRes?.data?.user || meRes?.data || meRes?.user || meRes;
      }

      if (user) {
        localStorage.setItem('user', JSON.stringify(user));
      }

      const role = String(user?.role || '').toLowerCase();
      navigate(role === 'admin' ? '/admin' : '/beranda', { replace: true });
    } catch (err) {
      setError(err.message || 'Email atau kata sandi salah.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex flex-col items-start w-full bg-[#fafaf9] font-['Inter']">
      <div className="flex items-center lg:items-start justify-center min-h-screen lg:min-h-[1024px] w-full">
        <AuthAsideJaguar logo={imgLogo} />
        <main className="bg-[#fafaf9] flex flex-1 items-center justify-center min-w-px px-4 sm:px-[32px] py-8 lg:py-0 self-stretch">
          <section className="bg-white border border-[#e5e7eb] flex flex-1 flex-col gap-[24px] items-start max-w-[440px] min-w-px p-6 sm:p-[33px] shadow-[0px_1px_1.5px_rgba(17,24,39,0.06),0px_1px_1px_rgba(17,24,39,0.04)]">
            <div className="flex flex-col gap-[4px] items-start w-full">
              <h1 className="font-bold text-[#111827] text-[28px] leading-[36px] tracking-[-0.5px] w-full">Masuk</h1>
              <p className="text-[#6b7280] text-[16px] leading-[24px] w-full">Masuk ke akun Jaguar Space Anda untuk mulai memesan.</p>
            </div>
            <form onSubmit={handleSubmit} className="flex flex-col gap-[24px] items-start w-full">
              <div className="flex flex-col gap-[8px] items-start w-full">
                <label htmlFor="email" className="font-semibold text-[#111827] text-[16px] leading-[24px] w-full">Email</label>
                <input
                  id="email"
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="udin.serudin@gmail.com"
                  className="bg-white border border-[#e5e7eb] h-[48px] px-[17px] py-[14px] w-full text-[16px] text-[#111827] outline-none focus:border-[#f59e0b]"
                />
              </div>
              <div className="flex flex-col gap-[8px] items-start w-full">
                <label htmlFor="password" className="font-semibold text-[#111827] text-[16px] leading-[24px] w-full">Kata Sandi</label>
                <div className="relative flex items-center w-full">
                  <input
                    id="password"
                    type={show ? 'text' : 'password'}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    className={`bg-white h-[48px] flex-1 min-w-px py-[14px] text-[16px] text-[#111827] outline-none ${
                      error
                        ? 'border-2 border-[#991b1b] pl-[18px] pr-[50px]'
                        : 'border border-[#e5e7eb] pl-[17px] pr-[49px] focus:border-[#f59e0b]'
                    }`}
                  />
                  <button
                    type="button"
                    aria-label="Tampilkan kata sandi"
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

              <div className="flex justify-end w-full">
                <Link to="/forgot-password" className="font-medium text-[#111827] text-[14px] leading-[20px] underline decoration-1">
                  Lupa Password?
                </Link>
              </div>
              <button
                type="submit"
                disabled={loading}
                className="bg-[#f59e0b] cursor-pointer flex h-[48px] items-center justify-center px-[24px] w-full font-semibold text-[#111827] text-[16px] leading-[24px] disabled:opacity-60"
              >
                {loading ? 'Memproses...' : 'Masuk'}
              </button>
            </form>
            <div className="border-[#e5e7eb] border-t w-full pt-[9px]">
              <p className="flex gap-[4px] justify-center text-center text-[16px] leading-[24px] whitespace-nowrap">
                <span className="text-[#6b7280]">Belum punya akun? </span>
                <Link to="/registrasi" className="font-semibold text-[#111827] underline decoration-1">Daftar</Link>
              </p>
            </div>
          </section>
        </main>
      </div>
    </div>
  );
}