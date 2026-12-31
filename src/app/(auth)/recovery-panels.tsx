'use client';

import { useState, type FormEvent } from 'react';
import { useFormStatus } from 'react-dom';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import {
  AlertCircle,
  ArrowLeft,
  Building2,
  CheckCircle2,
  Eye,
  EyeOff,
  Loader2,
  Lock,
  Mail,
  MapPin,
  UserRound,
} from 'lucide-react';
import { forgot, reset } from '@/server/auth/actions';
import { AuthSplitShell } from './auth-showcase';

const forgotNotices: Record<
  string,
  { message: string; tone: 'error' | 'success' }
> = {
  unavailable: {
    message: 'Layanan akun belum dikonfigurasi.',
    tone: 'error',
  },
  invalid: {
    message: 'Masukkan alamat email yang valid untuk melanjutkan.',
    tone: 'error',
  },
  check_email: {
    message:
      'Tautan pemulihan telah dikirim. Periksa kotak masuk dan folder spam email Anda.',
    tone: 'success',
  },
};

const resetNotices: Record<
  string,
  { message: string; tone: 'error' | 'success' }
> = {
  invalid: {
    message: 'Kata sandi baru minimal 8 karakter.',
    tone: 'error',
  },
  failed: {
    message: 'Kata sandi belum dapat diperbarui. Minta tautan pemulihan baru.',
    tone: 'error',
  },
};

function FormSubmitButton({
  label,
  pendingLabel,
  disabled,
}: {
  label: string;
  pendingLabel: string;
  disabled?: boolean;
}) {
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
          {pendingLabel}
        </>
      ) : (
        label
      )}
    </button>
  );
}

export function ForgotPasswordPanel({
  notice,
  available,
}: {
  notice?: string;
  available: boolean;
}) {
  const activeNotice =
    notice && Object.hasOwn(forgotNotices, notice)
      ? forgotNotices[notice]
      : null;

  return (
    <AuthSplitShell mode="login">
      <div className="auth-header">
        <h1>
          Lupa <span>Kata Sandi</span>
        </h1>
        <p>
          Masukkan email terdaftar Anda. Kami akan mengirimkan tautan untuk
          mengatur ulang kata sandi akun AgriNara Anda.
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
          <span>{forgotNotices.unavailable.message}</span>
        </div>
      ) : (
        <form action={forgot} className="auth-form">
          <div className="auth-input-wrap">
            <span className="auth-input-icon" aria-hidden="true">
              <Mail size={17} />
            </span>
            <input
              className="auth-input"
              name="email"
              type="email"
              autoComplete="email"
              placeholder="nama@email.com"
              aria-label="Email"
              maxLength={254}
              required
            />
          </div>

          <FormSubmitButton
            label="Kirim Tautan Pemulihan"
            pendingLabel="Mengirim tautan..."
          />
        </form>
      )}

      <p className="auth-footer-switch">
        <Link
          href="/login"
          className="auth-link inline-flex items-center gap-1.5"
        >
          <ArrowLeft size={15} aria-hidden />
          <span>Kembali ke halaman masuk</span>
        </Link>
      </p>
    </AuthSplitShell>
  );
}

export function ResetPasswordPanel({
  notice,
  available,
}: {
  notice?: string;
  available: boolean;
}) {
  const [showPassword, setShowPassword] = useState(false);
  const activeNotice =
    notice && Object.hasOwn(resetNotices, notice) ? resetNotices[notice] : null;

  return (
    <AuthSplitShell mode="login">
      <div className="auth-header">
        <h1>
          Atur Ulang <span>Kata Sandi</span>
        </h1>
        <p>
          Buat kata sandi baru minimal 8 karakter untuk mengamankan akses akun
          AgriNara Anda.
        </p>
      </div>

      {activeNotice && (
        <div role="status" className="auth-notice">
          <AlertCircle size={17} className="mt-0.5 shrink-0" aria-hidden />
          <span>{activeNotice.message}</span>
        </div>
      )}

      {!available ? (
        <div role="status" className="auth-notice">
          <AlertCircle size={17} className="mt-0.5 shrink-0" aria-hidden />
          <span>Layanan akun belum dikonfigurasi.</span>
        </div>
      ) : (
        <form action={reset} className="auth-form">
          <div className="auth-input-wrap">
            <span className="auth-input-icon" aria-hidden="true">
              <Lock size={17} />
            </span>
            <input
              className="auth-input has-toggle"
              name="password"
              type={showPassword ? 'text' : 'password'}
              autoComplete="new-password"
              placeholder="Kata sandi baru (minimal 8 karakter)"
              aria-label="Kata sandi baru"
              minLength={8}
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

          <FormSubmitButton
            label="Simpan Kata Sandi"
            pendingLabel="Menyimpan..."
          />
        </form>
      )}

      <p className="auth-footer-switch">
        Tautan tidak berlaku?{' '}
        <Link href="/forgot-password" className="auth-link">
          Minta tautan baru
        </Link>
      </p>
    </AuthSplitShell>
  );
}

export function InvitationPanel({
  token,
  invite,
  canAccept,
}: {
  token: string;
  invite: {
    company: string;
    role: string;
    email: string;
    pending: boolean | null;
    managed: boolean;
  } | null;
  canAccept: boolean;
}) {
  const router = useRouter();
  const [showPassword, setShowPassword] = useState(false);
  const [password, setPassword] = useState('');
  const [fullName, setFullName] = useState('');
  const [address, setAddress] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (busy || !invite) return;
    setBusy(true);
    setError('');
    try {
      const payload: Record<string, string> = { token };
      if (invite.pending) payload.password = password;
      if (!invite.managed) {
        payload.fullName = fullName.trim();
        if (address.trim()) payload.address = address.trim();
      }
      const response = await fetch('/api/v1/auth/accept-invitation', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });
      const result = (await response.json()) as {
        success?: boolean;
        data?: { destination?: string };
        error?: { message?: string };
      };
      if (!response.ok || !result.success) {
        setError(
          result.error?.message ??
            'Aktivasi belum dapat diproses. Periksa data dan coba lagi.',
        );
        setBusy(false);
        return;
      }
      router.push(result.data?.destination ?? '/workspace');
    } catch {
      setError('Koneksi ke server terputus. Silakan coba lagi.');
      setBusy(false);
    }
  }

  const roleLabel =
    invite?.role === 'FARMER' ? 'Petani Mitra' : 'Petugas Lapangan';

  return (
    <AuthSplitShell mode="register">
      <div className="auth-header">
        <h1>
          Aktivasi <span>Akun</span>
        </h1>
        <p>
          {invite
            ? 'Selesaikan aktivasi akun Anda untuk mulai bergabung di ruang kerja kemitraan AgriNara.'
            : 'Tautan aktivasi tidak ditemukan atau sudah melewati batas waktu 24 jam.'}
        </p>
      </div>

      {invite && (
        <div className="mb-4 flex items-center gap-3 rounded-2xl border border-[#cce9d4] bg-[#edf9f0] px-4 py-3 text-left">
          <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-white text-[#08752a]">
            <Building2 size={19} aria-hidden />
          </span>
          <div className="min-w-0">
            <strong className="block truncate text-sm font-bold text-[#101719]">
              {invite.company}
            </strong>
            <span className="block truncate text-xs font-medium text-[#3b4a58]">
              {roleLabel} · {invite.email}
            </span>
          </div>
        </div>
      )}

      {!invite ? (
        <div role="alert" className="auth-notice">
          <AlertCircle size={17} className="mt-0.5 shrink-0" aria-hidden />
          <span>
            Tautan tidak berlaku. Hubungi admin perusahaan untuk meminta tautan
            aktivasi baru.
          </span>
        </div>
      ) : canAccept ? (
        <form onSubmit={handleSubmit} className="auth-form">
          {error && (
            <div role="alert" className="auth-notice">
              <AlertCircle size={17} className="mt-0.5 shrink-0" aria-hidden />
              <span>{error}</span>
            </div>
          )}

          {invite.pending && (
            <div className="auth-input-wrap">
              <span className="auth-input-icon" aria-hidden="true">
                <Lock size={17} />
              </span>
              <input
                className="auth-input has-toggle"
                name="password"
                type={showPassword ? 'text' : 'password'}
                autoComplete="new-password"
                placeholder="Buat kata sandi (minimal 8 karakter)"
                aria-label="Buat kata sandi"
                minLength={8}
                maxLength={72}
                value={password}
                onChange={(event) => setPassword(event.target.value)}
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
          )}

          {!invite.managed && (
            <>
              <div className="auth-input-wrap">
                <span className="auth-input-icon" aria-hidden="true">
                  <UserRound size={17} />
                </span>
                <input
                  className="auth-input"
                  name="fullName"
                  type="text"
                  autoComplete="name"
                  placeholder="Nama lengkap"
                  aria-label="Nama lengkap"
                  maxLength={254}
                  value={fullName}
                  onChange={(event) => setFullName(event.target.value)}
                  required
                />
              </div>

              <div className="auth-input-wrap">
                <span className="auth-input-icon" aria-hidden="true">
                  <MapPin size={17} />
                </span>
                <input
                  className="auth-input"
                  name="address"
                  type="text"
                  placeholder="Alamat lengkap (wajib untuk petani)"
                  aria-label="Alamat"
                  maxLength={250}
                  value={address}
                  onChange={(event) => setAddress(event.target.value)}
                  required={invite.role === 'FARMER'}
                />
              </div>
            </>
          )}

          <button type="submit" className="auth-submit" disabled={busy}>
            {busy ? (
              <>
                <Loader2 size={18} className="animate-spin" aria-hidden />
                Memproses aktivasi...
              </>
            ) : invite.pending ? (
              'Aktifkan Akun'
            ) : (
              'Konfirmasi Akses'
            )}
          </button>
        </form>
      ) : (
        <div className="space-y-4">
          <div role="status" className="auth-notice">
            <AlertCircle size={17} className="mt-0.5 shrink-0" aria-hidden />
            <span>
              Masuk terlebih dahulu menggunakan email tujuan aktivasi (
              {invite.email}), lalu buka kembali tautan ini.
            </span>
          </div>
          <Link
            href="/login"
            className="auth-submit inline-flex items-center justify-center hover:no-underline"
          >
            Masuk ke Akun Anda
          </Link>
        </div>
      )}

      <p className="auth-footer-switch">
        <Link
          href="/login"
          className="auth-link inline-flex items-center gap-1.5"
        >
          <ArrowLeft size={15} aria-hidden />
          <span>Kembali ke halaman masuk</span>
        </Link>
      </p>
    </AuthSplitShell>
  );
}
