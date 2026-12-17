import { useState } from 'react';
import { Link, useNavigate, useParams, useSearchParams } from 'react-router-dom';
import AuthAsideJaguar from '../components/AuthAsideJaguar';
import { apiRequest } from '../lib/api';
import imgLogo from '../assets/Login/logo.png';
import imgEye from '../assets/Login/eye.svg';

const inputBase = 'bg-white h-[48px] flex-1 min-w-px py-[14px] text-[16px] text-[#111827] outline-none';

function PasswordField({ id, label, value, onChange, show, onToggle }) {
  return (
    <div className="flex flex-col gap-[8px] items-start w-full">
      <label htmlFor={id} className="font-semibold text-[#111827] text-[16px] leading-[24px] w-full">{label}</label>
      <div className="relative flex items-center w-full">
        <input
          id={id}
          type={show ? 'text' : 'password'}
          autoComplete="new-password"
          required
          minLength={8}
          value={value}
          onChange={onChange}
          className={`${inputBase} border border-[#e5e7eb] pl-[17px] pr-[49px] focus:border-[#f59e0b]`}
        />
        <button
          type="button"
          aria-label={`Tampilkan ${label.toLowerCase()}`}
          onClick={onToggle}
          className="absolute flex items-center justify-center right-[8px] rounded-[8px] size-[36px] top-[6px] cursor-pointer"
        >
          <span className="relative shrink-0 size-[20px]">
            <img alt="" className="absolute block inset-0 max-w-none size-full" src={imgEye} />
          </span>
        </button>
      </div>
    </div>
  );
}

export default function ResetPassword() {
  const { token } = useParams();
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const email = (searchParams.get('email') || '').trim();
  const [password, setPassword] = useState('');
  const [confirmation, setConfirmation] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmation, setShowConfirmation] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [loading, setLoading] = useState(false);
  const invalidLink = !token || !email;

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (invalidLink) {
      setError('Tautan reset tidak lengkap. Silakan minta tautan reset yang baru.');
      return;
    }
    if (password.length < 8) {
      setError('Password minimal 8 karakter.');
      return;
    }
    if (password !== confirmation) {
      setError('Konfirmasi password tidak cocok.');
      return;
    }

    setError('');
    setSuccess('');
    setLoading(true);

    try {
      const response = await apiRequest('/reset-password', {
        method: 'POST',
        body: {
          email,
          token,
          password,
          password_confirmation: confirmation,
        },
      });

      setSuccess(response.message || 'Password berhasil diatur ulang. Mengarahkan ke halaman login...');
      window.setTimeout(() => navigate('/login', { replace: true }), 1200);
    } catch (err) {
      setError(err.message || 'Password gagal diatur ulang. Periksa tautan dan coba lagi.');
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
              <h1 className="font-bold text-[#111827] text-[28px] leading-[36px] tracking-[-0.5px] w-full">Atur Ulang Password</h1>
              <p className="text-[#6b7280] text-[16px] leading-[24px] w-full">Buat password baru untuk akun Jaguar Space Anda.</p>
            </div>

            {email && (
              <p className="text-[#6b7280] text-[14px] leading-[20px] w-full">Email: <span className="font-semibold text-[#111827]">{email}</span></p>
            )}
            {invalidLink && (
              <p role="alert" className="font-medium text-[#991b1b] text-[14px] leading-[20px] w-full">
                Tautan reset tidak lengkap. Silakan minta tautan reset yang baru.
              </p>
            )}

            <form onSubmit={handleSubmit} className="flex flex-col gap-[16px] items-start w-full">
              <PasswordField
                id="password"
                label="Password Baru"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                show={showPassword}
                onToggle={() => setShowPassword((visible) => !visible)}
              />
              <PasswordField
                id="password_confirmation"
                label="Konfirmasi Password"
                value={confirmation}
                onChange={(e) => setConfirmation(e.target.value)}
                show={showConfirmation}
                onToggle={() => setShowConfirmation((visible) => !visible)}
              />

              {error && (
                <p role="alert" className="font-medium text-[#991b1b] text-[14px] leading-[20px] w-full">{error}</p>
              )}
              {success && (
                <p role="status" className="font-medium text-[#166534] text-[14px] leading-[20px] w-full">{success}</p>
              )}

              <button
                type="submit"
                disabled={loading || Boolean(success) || invalidLink}
                className="bg-[#f59e0b] cursor-pointer flex h-[48px] items-center justify-center px-[24px] w-full font-semibold text-[#111827] text-[16px] leading-[24px] disabled:opacity-60"
              >
                {loading ? 'Memproses...' : 'Simpan Password Baru'}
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
