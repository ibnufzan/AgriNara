'use client';

import { useState } from 'react';
import { useFormStatus } from 'react-dom';
import Link from 'next/link';
import {
  AlertCircle,
  CheckCircle2,
  Eye,
  EyeOff,
  Loader2,
  Lock,
  Mail,
  Sprout,
} from 'lucide-react';
import { login, loginWithGoogle } from '@/server/auth/actions';
import { AuthSplitShell } from './auth-showcase';

const notices: Record<string, { message: string; tone: 'error' | 'success' }> =
  {
    unavailable: {
      message: 'Layanan akun belum dikonfigurasi.',
      tone: 'error',
    },
    invalid: {
      message: 'Email atau kata sandi tidak sesuai. Periksa kembali data Anda.',
      tone: 'error',
    },
    invalid_link: {
      message: 'Tautan sudah kedaluwarsa atau tidak dapat digunakan.',
      tone: 'error',
    },
    failed: {
      message: 'Permintaan belum berhasil. Silakan coba lagi.',
      tone: 'error',
    },
    login_limit: {
      message: 'Terlalu banyak percobaan masuk. Coba lagi beberapa saat.',
      tone: 'error',
    },
    account_inactive: {
      message: 'Akun belum aktif atau telah dinonaktifkan.',
      tone: 'error',
    },
    google_unavailable: {
      message:
        'Masuk dengan Google belum diaktifkan pada proyek Supabase ini. Gunakan email dan kata sandi Anda.',
      tone: 'error',
    },
    password_saved: {
      message: 'Kata sandi berhasil diperbarui. Silakan masuk kembali.',
      tone: 'success',
    },
  };

function SubmitButton({ disabled }: { disabled?: boolean }) {
  const { pending } = useFormStatus();
  return (
    <button
      type="submit"
      className="auth-submit"
      disabled={disabled || pending}
    >
      {pending ? (
        <>
          <Loader2 size={18} className="animate-spin" aria-hidden />
          Memproses...
        </>
      ) : (
        'Masuk'
      )}
    </button>
  );
}

function GoogleButton({ disabled }: { disabled?: boolean }) {
  const { pending } = useFormStatus();
  return (
    <button
      type="submit"
      className="auth-google-btn"
      disabled={disabled || pending}
    >
      {pending ? (
        <Loader2 size={18} className="animate-spin" aria-hidden />
      ) : (
        <svg
          width="19"
          height="19"
          viewBox="0 0 24 24"
          aria-hidden="true"
        >
          <path
            d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
            fill="#4285F4"
          />
          <path
            d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
            fill="#34A853"
          />
          <path
            d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"
            fill="#FBBC05"
          />
          <path
            d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"
            fill="#EA4335"
          />
        </svg>
      )}
      <span>Masuk dengan Google</span>
    </button>
  );
}

export function LoginPanel({
  notice,
  available,
}: {
  notice?: string;
  available: boolean;
}) {
  const [showPassword, setShowPassword] = useState(false);
  const activeNotice =
    notice && Object.hasOwn(notices, notice) ? notices[notice] : null;

  return (
    <AuthSplitShell mode="login">
      <div className="auth-header">
        <Link href="/" className="auth-brand-dark">
          <Sprout size={32} strokeWidth={2.4} aria-hidden />
          <span>AgriNara</span>
        </Link>
        <h1>
          Masuk ke <span>AgriNara</span>
        </h1>
        <p>
          Kelola kontrak, budidaya, dan distribusi kemitraan pertanian Anda
          dalam satu platform.
        </p>
      </div>

      {activeNotice && (
        <div
          role="status"
          className={
            activeNotice.tone === 'success'
              ? 'auth-notice is-success'
              : 'auth-notice'
          }
        >
          {activeNotice.tone === 'success' ? (
            <CheckCircle2 size={17} className="mt-0.5 shrink-0" aria-hidden />
          ) : (
            <AlertCircle size={17} className="mt-0.5 shrink-0" aria-hidden />
          )}
          <span>{activeNotice.message}</span>
        </div>
      )}

      {!available ? (
        <div role="status" className="auth-notice">
          <AlertCircle size={17} className="mt-0.5 shrink-0" aria-hidden />
          <span>{notices.unavailable.message}</span>
        </div>
      ) : (
        <>
          <form action={login} className="auth-form">
            <div className="auth-input-wrap">
              <span className="auth-input-icon" aria-hidden="true">
                <Mail size={17} />
              </span>
              <input
                className="auth-input"
                name="email"
                type="email"
                autoComplete="email"
                placeholder="Email"
                aria-label="Email"
                maxLength={254}
                required
              />
            </div>

            <div className="auth-input-wrap">
              <span className="auth-input-icon" aria-hidden="true">
                <Lock size={17} />
              </span>
              <input
                className="auth-input has-toggle"
                name="password"
                type={showPassword ? 'text' : 'password'}
                autoComplete="current-password"
                placeholder="Kata Sandi"
                aria-label="Kata Sandi"
                maxLength={72}
                required
              />
              <button
                type="button"
                className="auth-eye-btn"
                aria-label={
                  showPassword
                    ? 'Sembunyikan kata sandi'
                    : 'Tampilkan kata sandi'
                }
                onClick={() => setShowPassword((current) => !current)}
              >
                {showPassword ? <Eye size={17} /> : <EyeOff size={17} />}
              </button>
            </div>

            <div className="auth-row-between">
              <label className="auth-check-label">
                <input type="checkbox" name="remember" value="1" />
                <span>Ingat saya</span>
              </label>
              <Link href="/forgot-password" className="auth-link">
                Lupa kata sandi?
              </Link>
            </div>

            <SubmitButton />
          </form>

          <div className="auth-divider">atau</div>

          <form action={loginWithGoogle}>
            <GoogleButton />
          </form>
        </>
      )}

      <p className="auth-footer-switch">
        Belum punya akun?{' '}
        <Link href="/register" className="auth-link">
          Daftar sekarang
        </Link>
      </p>
    </AuthSplitShell>
  );
}
