'use client';

import type { FormEvent } from 'react';
import { useState } from 'react';
import { useFormStatus } from 'react-dom';
import Link from 'next/link';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import {
  AlertCircle,
  Building2,
  Check,
  CheckCircle2,
  ChevronDown,
  Eye,
  EyeOff,
  Loader2,
  Lock,
  Mail,
  Map,
  MapPin,
  Phone,
  Sprout,
  Store,
  User,
} from 'lucide-react';
import { registerCompany, registerSupplier } from '@/server/auth/actions';
import { AuthSplitShell } from './auth-showcase';
import { INDONESIA_REGIONS } from './indonesia-regions';

const EASE_OUT = [0.16, 1, 0.3, 1] as const;

const notices: Record<string, string> = {
  unavailable: 'Layanan akun belum dikonfigurasi.',
  invalid:
    'Periksa kembali isian formulir dan pastikan kata sandi cocok (minimal 8 karakter).',
  email_exists:
    'Email ini sudah terdaftar. Silakan masuk menggunakan akun Anda.',
  failed: 'Pendaftaran belum berhasil. Periksa email Anda atau coba lagi.',
  email_limit:
    'Batas pengiriman email verifikasi tercapai. Periksa kotak masuk/spam atau coba lagi nanti.',
  email_restricted:
    'Layanan email belum mengizinkan pengiriman ke alamat ini. Hubungi admin AgriNara.',
};

type RoleKind = 'company' | 'supplier';

function SubmitButton({ label }: { label: string }) {
  const { pending } = useFormStatus();
  return (
    <button type="submit" className="auth-submit" disabled={pending}>
      {pending ? (
        <>
          <Loader2 size={18} className="animate-spin" aria-hidden />
          Memproses pendaftaran...
        </>
      ) : (
        label
      )}
    </button>
  );
}

export function RegisterPanel({
  initialKind,
  notice,
  available,
}: {
  initialKind: RoleKind;
  notice?: string;
  available: boolean;
}) {
  const [kind, setKind] = useState<RoleKind>(initialKind);
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const [passwordError, setPasswordError] = useState<string | null>(null);

  const [province, setProvince] = useState('');
  const [regency, setRegency] = useState('');
  const [district, setDistrict] = useState('');
  const [village, setVillage] = useState('');

  const reducedMotion = useReducedMotion();

  const provinces = Object.keys(INDONESIA_REGIONS);
  const regencies = province
    ? Object.keys(INDONESIA_REGIONS[province] ?? {})
    : [];
  const districts =
    province && regency
      ? Object.keys(INDONESIA_REGIONS[province]?.[regency] ?? {})
      : [];
  const villages =
    province && regency && district
      ? (INDONESIA_REGIONS[province]?.[regency]?.[district] ?? [])
      : [];

  function selectKind(nextKind: RoleKind) {
    if (nextKind === kind) return;
    setKind(nextKind);
    setPasswordError(null);
    if (typeof window !== 'undefined') {
      const url = new URL(window.location.href);
      url.searchParams.set('kind', nextKind);
      url.searchParams.delete('notice');
      window.history.replaceState({}, '', url.toString());
    }
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    const form = new FormData(event.currentTarget);
    const pass = String(form.get('password') ?? '');
    const confirm = String(form.get('confirmPassword') ?? '');
    if (pass.length < 8) {
      event.preventDefault();
      setPasswordError('Kata sandi minimal 8 karakter.');
      return;
    }
    if (pass !== confirm) {
      event.preventDefault();
      setPasswordError('Konfirmasi kata sandi tidak cocok.');
      return;
    }
    setPasswordError(null);
  }

  const isCompany = kind === 'company';
  const activeNotice =
    notice && Object.hasOwn(notices, notice) ? notices[notice] : null;

  return (
    <AuthSplitShell mode="register" wide>
      <div className="auth-header">
        <Link href="/" className="auth-brand-dark">
          <Sprout size={32} strokeWidth={2.4} aria-hidden />
          <span>AgriNara</span>
        </Link>
        <h1>
          Buat Akun <span>AgriNara</span>
        </h1>
        <p>
          {isCompany
            ? 'Daftar untuk mulai menjalin kemitraan pertanian dalam ekosistem yang terintegrasi.'
            : 'Daftar sebagai Mitra (Kios Tani) untuk menerima pesanan barang, mengelola pengiriman, dan menyelesaikan pembayaran.'}
        </p>
      </div>

      {notice === 'check_email' ? (
        <div className="auth-check-email" role="status">
          <CheckCircle2
            size={36}
            className="mx-auto mb-2 text-[#15741d]"
            aria-hidden
          />
          <h2>Periksa email Anda</h2>
          <p>
            Kami telah mengirim tautan verifikasi ke email Anda. Buka tautan
            tersebut untuk mengaktifkan dan melengkapi profil{' '}
            {isCompany ? 'perusahaan' : 'kios mitra'} Anda.
          </p>
          <Link href="/login" className="auth-submit mt-5">
            Kembali ke halaman masuk
          </Link>
        </div>
      ) : !available ? (
        <div role="status" className="auth-notice">
          <AlertCircle size={17} className="mt-0.5 shrink-0" aria-hidden />
          <span>{notices.unavailable}</span>
        </div>
      ) : (
        <>
          {activeNotice && (
            <div role="status" className="auth-notice">
              <AlertCircle size={17} className="mt-0.5 shrink-0" aria-hidden />
              <span>{activeNotice}</span>
            </div>
          )}

          <div className="auth-role-section">
            <span className="auth-section-label">Pilih Peran</span>
            <div
              className="auth-role-grid"
              role="radiogroup"
              aria-label="Pilih peran pendaftaran"
            >
              <button
                type="button"
                role="radio"
                aria-checked={isCompany}
                className={
                  isCompany ? 'auth-role-card is-active' : 'auth-role-card'
                }
                onClick={() => selectKind('company')}
              >
                {isCompany && (
                  <motion.span
                    layoutId="auth-role-badge"
                    className="auth-role-check"
                    aria-hidden="true"
                    transition={{ type: 'spring', stiffness: 420, damping: 28 }}
                  >
                    <Check size={13} strokeWidth={3} />
                  </motion.span>
                )}
                <Building2
                  size={30}
                  strokeWidth={1.9}
                  className="auth-role-icon is-company"
                  aria-hidden
                />
                <strong>Perusahaan</strong>
                <span className="auth-role-desc">
                  Pemilik kontrak, kelola modal, dan pantau kemitraan.
                </span>
              </button>

              <button
                type="button"
                role="radio"
                aria-checked={!isCompany}
                className={
                  !isCompany ? 'auth-role-card is-active' : 'auth-role-card'
                }
                onClick={() => selectKind('supplier')}
              >
                {!isCompany && (
                  <motion.span
                    layoutId="auth-role-badge"
                    className="auth-role-check"
                    aria-hidden="true"
                    transition={{ type: 'spring', stiffness: 420, damping: 28 }}
                  >
                    <Check size={13} strokeWidth={3} />
                  </motion.span>
                )}
                <Store
                  size={30}
                  strokeWidth={1.9}
                  className="auth-role-icon is-supplier"
                  aria-hidden
                />
                <strong>Mitra (Kios Tani)</strong>
                <span className="auth-role-desc">
                  Kelola pesanan, distribusi barang, dan penyelesaian
                  pembayaran.
                </span>
              </button>
            </div>
          </div>

          <AnimatePresence mode="wait" initial={false}>
            <motion.form
              key={kind}
              action={isCompany ? registerCompany : registerSupplier}
              onSubmit={handleSubmit}
              className="auth-form"
              initial={reducedMotion ? false : { opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={reducedMotion ? undefined : { opacity: 0, y: -6 }}
              transition={{ duration: 0.24, ease: EASE_OUT }}
            >
              {!isCompany && (
                <span className="auth-section-label -mb-1">
                  Data Kios Mitra
                </span>
              )}

              <div className="auth-grid-2">
                <div className="auth-input-wrap">
                  <span className="auth-input-icon" aria-hidden="true">
                    <User size={16} />
                  </span>
                  <input
                    className="auth-input"
                    name="fullName"
                    type="text"
                    autoComplete="name"
                    placeholder={
                      isCompany ? 'Nama Lengkap' : 'Nama Penanggung Jawab *'
                    }
                    aria-label={
                      isCompany ? 'Nama Lengkap' : 'Nama Penanggung Jawab'
                    }
                    maxLength={120}
                    required
                  />
                </div>

                <div className="auth-input-wrap">
                  <span className="auth-input-icon" aria-hidden="true">
                    {isCompany ? <Building2 size={16} /> : <Store size={16} />}
                  </span>
                  <input
                    className="auth-input"
                    name="organizationName"
                    type="text"
                    autoComplete="organization"
                    placeholder={
                      isCompany ? 'Nama Perusahaan / Kios' : 'Nama Kios Tani *'
                    }
                    aria-label={
                      isCompany ? 'Nama Perusahaan' : 'Nama Kios Tani'
                    }
                    maxLength={140}
                    required
                  />
                </div>

                <div className="auth-input-wrap">
                  <span className="auth-input-icon" aria-hidden="true">
                    <Mail size={16} />
                  </span>
                  <input
                    className="auth-input"
                    name="email"
                    type="email"
                    autoComplete="email"
                    placeholder={isCompany ? 'Email' : 'Email *'}
                    aria-label="Email"
                    maxLength={254}
                    required
                  />
                </div>

                <div className="auth-input-wrap">
                  <span className="auth-input-icon" aria-hidden="true">
                    <Phone size={16} />
                  </span>
                  <input
                    className="auth-input"
                    name="phone"
                    type="tel"
                    autoComplete="tel"
                    placeholder={
                      isCompany
                        ? 'Nomor Telepon'
                        : 'Nomor Telepon / WhatsApp *'
                    }
                    aria-label="Nomor Telepon"
                    maxLength={30}
                    required={!isCompany}
                  />
                </div>

                {!isCompany && (
                  <>
                    <div className="auth-input-wrap auth-col-span-2">
                      <span className="auth-input-icon" aria-hidden="true">
                        <MapPin size={16} />
                      </span>
                      <input
                        className="auth-input"
                        name="address"
                        type="text"
                        autoComplete="street-address"
                        placeholder="Alamat Lengkap Kios *"
                        aria-label="Alamat Lengkap Kios"
                        maxLength={200}
                        required
                      />
                    </div>

                    <div className="auth-input-wrap">
                      <span className="auth-input-icon" aria-hidden="true">
                        <Map size={16} />
                      </span>
                      <select
                        className="auth-select"
                        name="province"
                        aria-label="Provinsi"
                        value={province}
                        onChange={(event) => {
                          setProvince(event.target.value);
                          setRegency('');
                          setDistrict('');
                          setVillage('');
                        }}
                        required
                      >
                        <option value="">Provinsi *</option>
                        {provinces.map((item) => (
                          <option key={item} value={item}>
                            {item}
                          </option>
                        ))}
                      </select>
                      <ChevronDown
                        size={16}
                        className="auth-select-chevron"
                        aria-hidden
                      />
                    </div>

                    <div className="auth-input-wrap">
                      <span className="auth-input-icon" aria-hidden="true">
                        <Map size={16} />
                      </span>
                      <select
                        className="auth-select"
                        name="regency"
                        aria-label="Kota atau Kabupaten"
                        value={regency}
                        disabled={!province}
                        onChange={(event) => {
                          setRegency(event.target.value);
                          setDistrict('');
                          setVillage('');
                        }}
                        required
                      >
                        <option value="">Kota/Kabupaten *</option>
                        {regencies.map((item) => (
                          <option key={item} value={item}>
                            {item}
                          </option>
                        ))}
                      </select>
                      <ChevronDown
                        size={16}
                        className="auth-select-chevron"
                        aria-hidden
                      />
                    </div>

                    <div className="auth-input-wrap">
                      <span className="auth-input-icon" aria-hidden="true">
                        <Map size={16} />
                      </span>
                      <select
                        className="auth-select"
                        name="district"
                        aria-label="Kecamatan"
                        value={district}
                        disabled={!regency}
                        onChange={(event) => {
                          setDistrict(event.target.value);
                          setVillage('');
                        }}
                        required
                      >
                        <option value="">Kecamatan *</option>
                        {districts.map((item) => (
                          <option key={item} value={item}>
                            {item}
                          </option>
                        ))}
                      </select>
                      <ChevronDown
                        size={16}
                        className="auth-select-chevron"
                        aria-hidden
                      />
                    </div>

                    <div className="auth-input-wrap">
                      <span className="auth-input-icon" aria-hidden="true">
                        <Map size={16} />
                      </span>
                      <select
                        className="auth-select"
                        name="village"
                        aria-label="Kelurahan atau Desa"
                        value={village}
                        disabled={!district}
                        onChange={(event) => setVillage(event.target.value)}
                        required
                      >
                        <option value="">Kelurahan/Desa *</option>
                        {villages.map((item) => (
                          <option key={item} value={item}>
                            {item}
                          </option>
                        ))}
                      </select>
                      <ChevronDown
                        size={16}
                        className="auth-select-chevron"
                        aria-hidden
                      />
                    </div>
                  </>
                )}

                <div className="auth-input-wrap">
                  <span className="auth-input-icon" aria-hidden="true">
                    <Lock size={16} />
                  </span>
                  <input
                    className="auth-input has-toggle"
                    name="password"
                    type={showPassword ? 'text' : 'password'}
                    autoComplete="new-password"
                    placeholder={isCompany ? 'Kata Sandi' : 'Kata Sandi *'}
                    aria-label="Kata Sandi"
                    minLength={8}
                    maxLength={72}
                    onChange={() => passwordError && setPasswordError(null)}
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
                    {showPassword ? <Eye size={16} /> : <EyeOff size={16} />}
                  </button>
                </div>

                <div className="auth-input-wrap">
                  <span className="auth-input-icon" aria-hidden="true">
                    <Lock size={16} />
                  </span>
                  <input
                    className="auth-input has-toggle"
                    name="confirmPassword"
                    type={showConfirm ? 'text' : 'password'}
                    autoComplete="new-password"
                    placeholder={
                      isCompany
                        ? 'Konfirmasi Kata Sandi'
                        : 'Konfirmasi Kata Sandi *'
                    }
                    aria-label="Konfirmasi Kata Sandi"
                    minLength={8}
                    maxLength={72}
                    onChange={() => passwordError && setPasswordError(null)}
                    required
                  />
                  <button
                    type="button"
                    className="auth-eye-btn"
                    aria-label={
                      showConfirm
                        ? 'Sembunyikan konfirmasi kata sandi'
                        : 'Tampilkan konfirmasi kata sandi'
                    }
                    onClick={() => setShowConfirm((current) => !current)}
                  >
                    {showConfirm ? <Eye size={16} /> : <EyeOff size={16} />}
                  </button>
                </div>
              </div>

              {passwordError && (
                <p role="alert" className="auth-inline-error">
                  {passwordError}
                </p>
              )}

              {!isCompany && (
                <label className="auth-check-label mt-1">
                  <input type="checkbox" name="agreeTerms" value="1" required />
                  <span>
                    Saya menyetujui{' '}
                    <Link href="/ketentuan" className="auth-link">
                      Syarat dan Ketentuan
                    </Link>{' '}
                    serta{' '}
                    <Link href="/privasi" className="auth-link">
                      Kebijakan Privasi
                    </Link>{' '}
                    AgriNara.
                  </span>
                </label>
              )}

              <SubmitButton
                label={isCompany ? 'Daftar' : 'Daftar sebagai Mitra'}
              />
            </motion.form>
          </AnimatePresence>
        </>
      )}

      <p className="auth-footer-switch">
        Sudah punya akun?{' '}
        <Link href="/login" className="auth-link">
          Masuk sekarang
        </Link>
      </p>
    </AuthSplitShell>
  );
}
