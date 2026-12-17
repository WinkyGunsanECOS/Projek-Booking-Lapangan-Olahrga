import { useState } from 'react';
import { Link } from 'react-router-dom';
import AuthAsideJaguar from '../components/AuthAsideJaguar';
import { apiRequest } from '../lib/api';
import imgLogo from '../assets/Login/logo.png';

export default function ForgotPassword() {
  const [email, setEmail] = useState('');
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    const normalizedEmail = email.trim();

    if (!normalizedEmail) {
      setError('Email wajib diisi.');
      return;
    }

    setError('');
    setSuccess('');
    setLoading(true);

    try {
      const response = await apiRequest('/forgot-password', {
        method: 'POST',
        body: { email: normalizedEmail },
      });

      setSuccess(response.message || 'Jika email terdaftar, tautan reset akan dikirim.');
    } catch (err) {
      setError(err.message || 'Permintaan reset password gagal. Silakan coba lagi.');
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
              <h1 className="font-bold text-[#111827] text-[28px] leading-[36px] tracking-[-0.5px] w-full">Lupa Password?</h1>
              <p className="text-[#6b7280] text-[16px] leading-[24px] w-full">Masukkan email akun Anda. Jika terdaftar sebagai customer, kami akan mengirim tautan untuk mengatur ulang password.</p>
            </div>

            <form onSubmit={handleSubmit} className="flex flex-col gap-[16px] items-start w-full">
              <div className="flex flex-col gap-[8px] items-start w-full">
                <label htmlFor="email" className="font-semibold text-[#111827] text-[16px] leading-[24px] w-full">Email</label>
                <input
                  id="email"
                  type="email"
                  autoComplete="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="nama@email.com"
                  className="bg-white border border-[#e5e7eb] h-[48px] px-[17px] py-[14px] w-full text-[16px] text-[#111827] outline-none focus:border-[#f59e0b]"
                />
              </div>

              {error && (
                <p role="alert" className="font-medium text-[#991b1b] text-[14px] leading-[20px] w-full">{error}</p>
              )}
              {success && (
                <p role="status" className="font-medium text-[#166534] text-[14px] leading-[20px] w-full">{success}</p>
              )}

              <button
                type="submit"
                disabled={loading}
                className="bg-[#f59e0b] cursor-pointer flex h-[48px] items-center justify-center px-[24px] w-full font-semibold text-[#111827] text-[16px] leading-[24px] disabled:opacity-60"
              >
                {loading ? 'Mengirim...' : 'Kirim Link Reset Password'}
              </button>
            </form>

            <div className="border-[#e5e7eb] border-t w-full pt-[9px]">
              <p className="flex justify-center text-center text-[16px] leading-[24px]">
                <Link to="/login" className="font-semibold text-[#111827] underline decoration-1">Kembali ke Login</Link>
              </p>
            </div>
          </section>
        </main>
      </div>
    </div>
  );
}
