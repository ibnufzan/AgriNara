'use client';

import Link from 'next/link';
import { useState } from 'react';
import {
  AlertTriangle,
  Bell,
  Blocks,
  Building2,
  CheckCircle2,
  ChevronRight,
  HardHat,
  HeartHandshake,
  Mail,
  MapPin,
  Plus,
  Search,
  ShieldCheck,
  Store,
  UserCheck,
  UsersRound,
  X,
} from 'lucide-react';
import { LocationSyncFields } from '@/components/maps/location-sync-fields';
import { Input } from '@/features/operations/fields';
import { AvatarUploader } from '@/features/operations/avatar-uploader';
import { OperationForm } from '@/features/operations/form';

export type FarmerViewItem = {
  id: string;
  name: string;
  address: string;
  status: 'active' | 'pending' | 'inactive';
  officerId: string | null;
  officerName: string | null;
  crops: string[];
  totalArea: number;
  parcels: Array<{ id: string; name: string; area: string; address: string }>;
};

export type OfficerViewItem = {
  id: string;
  name: string;
  email: string;
  status: 'active' | 'inactive';
  pending: boolean;
  approvalLimit: string | null;
  farmerCount: number;
};

export type KioskViewItem = {
  id: string;
  supplierId: string;
  name: string;
  address: string;
  phone: string | null;
  status: 'active' | 'pending' | 'inactive';
  totalProducts: number;
  lowStock: number;
  openRequests: number;
};

export type InvitationViewItem = {
  id: string;
  fullName: string;
  email: string;
  role: 'FARMER' | 'FIELD_OFFICER';
  statusLabel: string;
  accepted: boolean;
};

function initialsOf(name: string) {
  return (
    name
      .split(/\s+/)
      .slice(0, 2)
      .map((part) => part[0]?.toUpperCase() ?? '')
      .join('') || 'AN'
  );
}

function formatRupiah(value: string) {
  return new Intl.NumberFormat('id-ID', {
    style: 'currency',
    currency: 'IDR',
    maximumFractionDigits: 0,
  }).format(BigInt(value));
}

function StatusPill({
  status,
  pending,
}: {
  status: 'active' | 'pending' | 'inactive';
  pending?: boolean;
}) {
  if (pending || status === 'pending') {
    return (
      <span className="company-status company-status-amber">Menunggu</span>
    );
  }
  if (status === 'active') {
    return <span className="company-status company-status-green">Aktif</span>;
  }
  return (
    <span className="company-status company-status-neutral">Nonaktif</span>
  );
}

/* =========================================================================
   Screen #3: Petani Mitra
   ========================================================================= */
export function FarmersView({
  companyId,
  farmers,
  officers,
  invitations,
}: {
  companyId: string;
  farmers: FarmerViewItem[];
  officers: OfficerViewItem[];
  invitations: InvitationViewItem[];
}) {
  const [query, setQuery] = useState('');
  const [showAdd, setShowAdd] = useState(false);
  const [openId, setOpenId] = useState<string | null>(null);

  const activationUrl =
    '/api/v1/companies/current/invitations?companyId=' + companyId;
  const api = (action: string) =>
    '/api/v1/partners/' + action + '?companyId=' + companyId;

  const filtered = farmers.filter((item) => {
    const q = query.trim().toLowerCase();
    if (!q) return true;
    return (
      item.name.toLowerCase().includes(q) ||
      item.address.toLowerCase().includes(q) ||
      item.crops.some((crop) => crop.toLowerCase().includes(q))
    );
  });

  const pendingInvites = invitations.filter((item) => !item.accepted);

  return (
    <>
      <div className="title">
        <div>
          <h1>Petani Mitra</h1>
          <p>Kelola data petani yang tergabung dalam kemitraan.</p>
        </div>
      </div>

      <section className="panel">
        <div className="flex flex-wrap items-center gap-3">
          <div className="company-search-bar">
            <Search size={18} aria-hidden="true" />
            <input
              type="search"
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              aria-label="Cari nama petani, lokasi, atau komoditas"
              placeholder="Cari nama petani, lokasi..."
            />
          </div>
          <button
            type="button"
            className="primary shrink-0"
            aria-expanded={showAdd}
            onClick={() => setShowAdd((prev) => !prev)}
          >
            {showAdd ? (
              <X size={18} aria-hidden="true" />
            ) : (
              <Plus size={18} aria-hidden="true" />
            )}
            {showAdd ? 'Tutup Form' : 'Tambah Petani'}
          </button>
        </div>

        {showAdd && (
          <div className="mt-4 rounded-2xl border border-[#cce9d4] bg-[#f4fbf6] p-4">
            <h2 className="!text-base">Buat Akun Petani Baru</h2>
            <p className="mt-0.5 text-xs text-[#3b4a58]">
              Sistem akan menyiapkan profil petani dan mengirim tautan aktivasi
              ke email petani.
            </p>
            <OperationForm
              url={activationUrl}
              label="Buat akun dan kirim email"
              fixed={{ role: 'FARMER' }}
            >
              <div className="fields !my-1">
                <Input name="fullName" label="Nama lengkap" />
                <Input name="email" label="Email" type="email" />
                <div className="wide">
                  <Input name="address" label="Alamat / Kabupaten petani" />
                </div>
              </div>
            </OperationForm>
          </div>
        )}

        {!filtered.length ? (
          <div className="empty">
            <UsersRound
              size={30}
              aria-hidden="true"
              className="text-[#08a630]"
            />
            <p className="font-semibold text-[#101719]">
              {query
                ? 'Petani tidak ditemukan.'
                : 'Belum ada petani mitra terdaftar.'}
            </p>
            <small>
              {query
                ? 'Coba kata kunci nama atau lokasi lain.'
                : 'Klik Tambah Petani untuk mendaftarkan petani mitra pertama.'}
            </small>
          </div>
        ) : (
          <div className="mt-4 space-y-3">
            {filtered.map((farmer) => {
              const isOpen = openId === farmer.id;
              const areaText =
                farmer.totalArea > 0
                  ? `${farmer.totalArea.toLocaleString('id-ID', { maximumFractionDigits: 2 })} Ha`
                  : `${farmer.parcels.length} Lahan`;
              const cropText = farmer.crops.length
                ? farmer.crops.slice(0, 2).join(', ')
                : 'Belum ada komoditas';
              return (
                <div
                  key={farmer.id}
                  className="overflow-hidden rounded-2xl border border-[#dce5f0] bg-white transition-colors hover:border-[#bfe4c8]"
                >
                  <button
                    type="button"
                    aria-expanded={isOpen}
                    onClick={() => setOpenId(isOpen ? null : farmer.id)}
                    className="flex min-h-[76px] w-full cursor-pointer items-center justify-between gap-4 px-4 py-3 text-left"
                  >
                    <div className="flex min-w-0 items-center gap-3.5">
                      <span
                        className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full border border-[#bfe8c7] bg-[#eaf9ee] text-sm font-bold text-[#08752a]"
                        aria-hidden="true"
                      >
                        {initialsOf(farmer.name)}
                      </span>
                      <div className="min-w-0">
                        <strong className="block truncate text-[15px] font-bold text-[#101719]">
                          {farmer.name}
                        </strong>
                        <p className="mt-0.5 truncate text-xs text-[#3b4a58]">
                          {farmer.address} | {cropText} | {areaText}
                        </p>
                        {farmer.officerName && (
                          <span className="mt-1 inline-flex items-center gap-1 text-[11px] font-semibold text-[#08752a]">
                            <UserCheck size={12} aria-hidden="true" />
                            Petugas: {farmer.officerName}
                          </span>
                        )}
                      </div>
                    </div>

                    <div className="flex shrink-0 items-center gap-2.5">
                      <StatusPill status={farmer.status} />
                      <ChevronRight
                        size={18}
                        aria-hidden="true"
                        className={
                          'text-[#3b4a58] transition-transform ' +
                          (isOpen ? 'rotate-90' : '')
                        }
                      />
                    </div>
                  </button>

                  {isOpen && (
                    <div className="border-t border-[#e8eff5] bg-[#fafcfb] px-4 py-4">
                      <div className="grid gap-5 lg:grid-cols-2">
                        <div>
                          <h3 className="text-xs font-bold text-[#3b4a58]">
                            Lahan Terdaftar ({farmer.parcels.length})
                          </h3>
                          {farmer.parcels.length ? (
                            <ul className="mt-2 space-y-2">
                              {farmer.parcels.map((farm) => (
                                <li
                                  key={farm.id}
                                  className="flex items-start justify-between gap-2 rounded-xl border border-[#dce5f0] bg-white px-3 py-2 text-xs"
                                >
                                  <div>
                                    <strong className="block text-[#101719]">
                                      {farm.name}
                                    </strong>
                                    <span className="text-[#3b4a58]">
                                      {farm.address}
                                    </span>
                                  </div>
                                  <span className="shrink-0 font-semibold text-[#08752a] tabular-nums">
                                    {Number(farm.area).toLocaleString('id-ID', {
                                      maximumFractionDigits: 2,
                                    })}{' '}
                                    Ha
                                  </span>
                                </li>
                              ))}
                            </ul>
                          ) : (
                            <p className="mt-2 text-xs text-[#3b4a58]">
                              Belum ada lahan terdaftar untuk petani ini.
                            </p>
                          )}

                          {farmer.status !== 'inactive' && (
                            <details className="mt-3 rounded-xl border border-[#dce5f0] bg-white p-3">
                              <summary className="cursor-pointer text-xs font-semibold text-[#08752a]">
                                + Tambah lahan baru
                              </summary>
                              <OperationForm
                                url={api('farm')}
                                fixed={{ farmerId: farmer.id }}
                                label="Simpan lahan"
                              >
                                <div className="fields !my-1">
                                  <Input name="name" label="Nama lahan" />
                                  <Input name="area" label="Luas (ha)" />
                                  <LocationSyncFields addressLabel="Alamat / Nama Jalan Lahan" />
                                </div>
                              </OperationForm>
                            </details>
                          )}
                        </div>

                        <div className="space-y-4">
                          {farmer.status !== 'inactive' && (
                            <div className="rounded-xl border border-[#dce5f0] bg-white p-3.5">
                              <h3 className="text-xs font-bold text-[#3b4a58]">
                                Penugasan Petugas Lapangan
                              </h3>
                              <OperationForm
                                url={api('assign')}
                                fixed={{ farmerId: farmer.id }}
                                label="Simpan penugasan"
                              >
                                <label className="text-xs">
                                  Petugas utama
                                  <select
                                    name="officerId"
                                    defaultValue={farmer.officerId ?? ''}
                                  >
                                    <option value="">Belum ditugaskan</option>
                                    {officers
                                      .filter(
                                        (officer) =>
                                          officer.status === 'active' ||
                                          officer.pending,
                                      )
                                      .map((officer) => (
                                        <option
                                          key={officer.id}
                                          value={officer.id}
                                        >
                                          {officer.name}
                                        </option>
                                      ))}
                                  </select>
                                </label>
                              </OperationForm>
                            </div>
                          )}

                          {farmer.status !== 'pending' && (
                            <div className="rounded-xl border border-[#dce5f0] bg-white p-3.5">
                              <h3 className="text-xs font-bold text-[#3b4a58]">
                                Status Kemitraan
                              </h3>
                              <OperationForm
                                url={api('farmer-status')}
                                label={
                                  farmer.status === 'active'
                                    ? 'Nonaktifkan kemitraan'
                                    : 'Aktifkan kemitraan'
                                }
                                fixed={{
                                  farmerId: farmer.id,
                                  status:
                                    farmer.status === 'active'
                                      ? 'inactive'
                                      : 'active',
                                }}
                                confirm="Ubah status kemitraan petani?"
                              />
                            </div>
                          )}
                        </div>
                      </div>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </section>

      {pendingInvites.length > 0 && (
        <section className="panel">
          <h2>Undangan Aktivasi Petani ({pendingInvites.length})</h2>
          <div className="mt-3 space-y-2.5">
            {pendingInvites.map((item) => (
              <div
                key={item.id}
                className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[#dce5f0] bg-[#fafcfb] px-4 py-3"
              >
                <div>
                  <strong className="block text-sm text-[#101719]">
                    {item.fullName}
                  </strong>
                  <small className="text-xs text-[#3b4a58]">
                    {item.email} · {item.statusLabel}
                  </small>
                </div>
                <OperationForm
                  url={activationUrl}
                  label="Kirim ulang email"
                  fixed={{ resendId: item.id }}
                />
              </div>
            ))}
          </div>
        </section>
      )}
    </>
  );
}

/* =========================================================================
   Screen #4: Petugas Lapangan
   ========================================================================= */
export function OfficersView({
  companyId,
  officers,
  invitations,
}: {
  companyId: string;
  officers: OfficerViewItem[];
  invitations: InvitationViewItem[];
}) {
  const [query, setQuery] = useState('');
  const [showAdd, setShowAdd] = useState(false);
  const [openId, setOpenId] = useState<string | null>(null);

  const activationUrl =
    '/api/v1/companies/current/invitations?companyId=' + companyId;
  const api = (action: string) =>
    '/api/v1/partners/' + action + '?companyId=' + companyId;

  const filtered = officers.filter((item) => {
    const q = query.trim().toLowerCase();
    if (!q) return true;
    return (
      item.name.toLowerCase().includes(q) ||
      item.email.toLowerCase().includes(q)
    );
  });

  const pendingInvites = invitations.filter((item) => !item.accepted);

  return (
    <>
      <div className="title">
        <div>
          <h1>Petugas Lapangan</h1>
          <p>Kelola data dan penugasan petugas lapangan.</p>
        </div>
      </div>

      <section className="panel">
        <div className="flex flex-wrap items-center gap-3">
          <div className="company-search-bar">
            <Search size={18} aria-hidden="true" />
            <input
              type="search"
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              aria-label="Cari nama atau email petugas lapangan"
              placeholder="Cari nama petugas..."
            />
          </div>
          <button
            type="button"
            className="primary shrink-0"
            aria-expanded={showAdd}
            onClick={() => setShowAdd((prev) => !prev)}
          >
            {showAdd ? (
              <X size={18} aria-hidden="true" />
            ) : (
              <Plus size={18} aria-hidden="true" />
            )}
            {showAdd ? 'Tutup Form' : 'Tambah Petugas'}
          </button>
        </div>

        {showAdd && (
          <div className="mt-4 rounded-2xl border border-[#cce9d4] bg-[#f4fbf6] p-4">
            <h2 className="!text-base">Buat Akun Petugas Lapangan</h2>
            <p className="mt-0.5 text-xs text-[#3b4a58]">
              Petugas akan menerima email aktivasi untuk mulai memverifikasi
              laporan budidaya dan menyetujui pengadaan.
            </p>
            <OperationForm
              url={activationUrl}
              label="Buat akun dan kirim email"
              fixed={{ role: 'FIELD_OFFICER' }}
            >
              <div className="fields !my-1">
                <Input name="fullName" label="Nama lengkap" />
                <Input name="email" label="Email" type="email" />
              </div>
            </OperationForm>
          </div>
        )}

        {!filtered.length ? (
          <div className="empty">
            <HardHat
              size={30}
              aria-hidden="true"
              className="text-[#08a630]"
            />
            <p className="font-semibold text-[#101719]">
              {query
                ? 'Petugas lapangan tidak ditemukan.'
                : 'Belum ada petugas lapangan aktif.'}
            </p>
            <small>
              Tambahkan petugas lapangan untuk mendampingi petani mitra dan
              melakukan verifikasi lapangan.
            </small>
          </div>
        ) : (
          <div className="mt-4 space-y-3">
            {filtered.map((officer) => {
              const isOpen = openId === officer.id;
              return (
                <div
                  key={officer.id}
                  className="overflow-hidden rounded-2xl border border-[#dce5f0] bg-white transition-colors hover:border-[#bfe4c8]"
                >
                  <button
                    type="button"
                    aria-expanded={isOpen}
                    onClick={() => setOpenId(isOpen ? null : officer.id)}
                    className="flex min-h-[76px] w-full cursor-pointer items-center justify-between gap-4 px-4 py-3 text-left"
                  >
                    <div className="flex min-w-0 items-center gap-3.5">
                      <span
                        className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full border border-[#d6e4f7] bg-[#edf5fd] text-sm font-bold text-[#0061a8]"
                        aria-hidden="true"
                      >
                        {initialsOf(officer.name)}
                      </span>
                      <div className="min-w-0">
                        <strong className="block truncate text-[15px] font-bold text-[#101719]">
                          {officer.name}
                        </strong>
                        <p className="mt-0.5 truncate text-xs text-[#3b4a58]">
                          {officer.email} | {officer.farmerCount} Petani
                          {officer.approvalLimit
                            ? ` | Batas: ${formatRupiah(officer.approvalLimit)}`
                            : ''}
                        </p>
                      </div>
                    </div>

                    <div className="flex shrink-0 items-center gap-2.5">
                      <StatusPill
                        status={officer.status}
                        pending={officer.pending}
                      />
                      <ChevronRight
                        size={18}
                        aria-hidden="true"
                        className={
                          'text-[#3b4a58] transition-transform ' +
                          (isOpen ? 'rotate-90' : '')
                        }
                      />
                    </div>
                  </button>

                  {isOpen && (
                    <div className="border-t border-[#e8eff5] bg-[#fafcfb] px-4 py-4">
                      <h3 className="text-xs font-bold text-[#3b4a58]">
                        Pengaturan Status &amp; Batas Persetujuan
                      </h3>
                      <OperationForm
                        url={api('officer')}
                        label="Simpan pengaturan petugas"
                        fixed={{ memberId: officer.id }}
                      >
                        <div className="fields !my-1">
                          <label className="text-xs">
                            Status akun
                            <select
                              defaultValue={officer.status}
                              name="status"
                            >
                              <option value="active">Aktif</option>
                              <option value="inactive">Nonaktif</option>
                            </select>
                          </label>
                          <Input
                            name="limit"
                            label="Batas persetujuan pengadaan (Rp)"
                            required={false}
                            value={officer.approvalLimit ?? ''}
                          />
                        </div>
                      </OperationForm>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </section>

      {pendingInvites.length > 0 && (
        <section className="panel">
          <h2>Undangan Aktivasi Petugas ({pendingInvites.length})</h2>
          <div className="mt-3 space-y-2.5">
            {pendingInvites.map((item) => (
              <div
                key={item.id}
                className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[#dce5f0] bg-[#fafcfb] px-4 py-3"
              >
                <div>
                  <strong className="block text-sm text-[#101719]">
                    {item.fullName}
                  </strong>
                  <small className="text-xs text-[#3b4a58]">
                    {item.email} · {item.statusLabel}
                  </small>
                </div>
                <OperationForm
                  url={activationUrl}
                  label="Kirim ulang email"
                  fixed={{ resendId: item.id }}
                />
              </div>
            ))}
          </div>
        </section>
      )}
    </>
  );
}

/* =========================================================================
   Screen #8: Kios Mitra
   ========================================================================= */
export function SuppliersView({
  companyId,
  kiosks,
  totalLowStock,
  totalOpenRequests,
}: {
  companyId: string;
  kiosks: KioskViewItem[];
  totalLowStock: number;
  totalOpenRequests: number;
}) {
  const [showAdd, setShowAdd] = useState(false);
  const [openId, setOpenId] = useState<string | null>(null);

  const api = (action: string) =>
    '/api/v1/partners/' + action + '?companyId=' + companyId;

  const activeCount = kiosks.filter((item) => item.status === 'active').length;

  const kpis = [
    {
      label: 'Total Kios',
      value: kiosks.length,
      tone: 'green',
      icon: Store,
    },
    {
      label: 'Aktif',
      value: activeCount,
      tone: 'green',
      icon: CheckCircle2,
    },
    {
      label: 'Stok Menipis',
      value: totalLowStock,
      tone: 'amber',
      icon: AlertTriangle,
    },
    {
      label: 'Permintaan',
      value: totalOpenRequests,
      tone: 'blue',
      icon: HeartHandshake,
    },
  ] as const;

  return (
    <>
      <div className="title">
        <div>
          <h1>Kios Mitra</h1>
          <p>Kelola distribusi sarana produksi melalui kios mitra.</p>
        </div>
        <button
          type="button"
          className="primary shrink-0"
          aria-expanded={showAdd}
          onClick={() => setShowAdd((prev) => !prev)}
        >
          {showAdd ? (
            <X size={18} aria-hidden="true" />
          ) : (
            <Plus size={18} aria-hidden="true" />
          )}
          {showAdd ? 'Tutup Form' : 'Tambah Kios'}
        </button>
      </div>

      {/* 4 KPI cards matching Screen #8 */}
      <section className="company-metrics" aria-label="Ringkasan kios mitra">
        {kpis.map(({ label, value, tone, icon: Icon }) => (
          <div
            key={label}
            className={`company-metric company-metric-count tone-${tone}`}
          >
            <span className="company-metric-icon">
              <Icon size={23} aria-hidden="true" />
            </span>
            <span className="company-metric-copy">
              <span>{label}</span>
              <strong>{value}</strong>
            </span>
          </div>
        ))}
      </section>

      {showAdd && (
        <section className="panel !border-[#cce9d4] !bg-[#f4fbf6]">
          <h2 className="!text-base">Tambahkan Kios Mitra Terdaftar</h2>
          <p className="mt-0.5 text-xs text-[#3b4a58]">
            Masukkan email akun kios yang sudah terdaftar di AgriNara untuk
            menghubungkan kemitraan.
          </p>
          <OperationForm
            url={api('supplier-add')}
            label="Tambahkan kios terdaftar"
          >
            <Input name="email" label="Email akun kios" type="email" />
          </OperationForm>
        </section>
      )}

      <section className="panel">
        {!kiosks.length ? (
          <div className="empty">
            <Store size={30} aria-hidden="true" className="text-[#08a630]" />
            <p className="font-semibold text-[#101719]">
              Belum ada kios mitra yang terhubung.
            </p>
            <small>
              Klik Tambah Kios untuk menghubungkan kios sarana produksi dengan
              perusahaan Anda.
            </small>
          </div>
        ) : (
          <div className="space-y-3">
            {kiosks.map((kiosk) => {
              const isOpen = openId === kiosk.id;
              return (
                <div
                  key={kiosk.id}
                  className="overflow-hidden rounded-2xl border border-[#dce5f0] bg-white transition-colors hover:border-[#bfe4c8]"
                >
                  <button
                    type="button"
                    aria-expanded={isOpen}
                    onClick={() => setOpenId(isOpen ? null : kiosk.id)}
                    className="flex min-h-[76px] w-full cursor-pointer items-center justify-between gap-4 px-4 py-3 text-left"
                  >
                    <div className="flex min-w-0 items-center gap-3.5">
                      <span
                        className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl border border-[#cce9d4] bg-[#edf9f0] text-[#08752a]"
                        aria-hidden="true"
                      >
                        <Store size={22} />
                      </span>
                      <div className="min-w-0">
                        <strong className="block truncate text-[15px] font-bold text-[#101719]">
                          {kiosk.name}
                        </strong>
                        <p className="mt-0.5 flex flex-wrap items-center gap-2 text-xs text-[#3b4a58]">
                          <span className="inline-flex items-center gap-1">
                            <MapPin size={12} aria-hidden="true" />
                            {kiosk.address}
                          </span>
                          <span>· {kiosk.totalProducts} Produk</span>
                          {kiosk.lowStock > 0 && (
                            <span className="font-semibold text-[#8a5300]">
                              · {kiosk.lowStock} Stok menipis
                            </span>
                          )}
                        </p>
                      </div>
                    </div>

                    <div className="flex shrink-0 items-center gap-2.5">
                      <StatusPill status={kiosk.status} />
                      <ChevronRight
                        size={18}
                        aria-hidden="true"
                        className={
                          'text-[#3b4a58] transition-transform ' +
                          (isOpen ? 'rotate-90' : '')
                        }
                      />
                    </div>
                  </button>

                  {isOpen && (
                    <div className="border-t border-[#e8eff5] bg-[#fafcfb] px-4 py-4">
                      <div className="flex flex-wrap items-center justify-between gap-3">
                        <div className="text-xs text-[#3b4a58]">
                          <p>
                            <strong className="text-[#101719]">Alamat:</strong>{' '}
                            {kiosk.address}
                          </p>
                          {kiosk.phone && (
                            <p className="mt-1">
                              <strong className="text-[#101719]">
                                Telepon:
                              </strong>{' '}
                              {kiosk.phone}
                            </p>
                          )}
                          <p className="mt-1">
                            <strong className="text-[#101719]">
                              Permintaan berjalan:
                            </strong>{' '}
                            {kiosk.openRequests} pesanan
                          </p>
                        </div>

                        <OperationForm
                          url={api('supplier-status')}
                          label={
                            kiosk.status === 'active'
                              ? 'Nonaktifkan kios'
                              : 'Setujui kemitraan'
                          }
                          fixed={{
                            id: kiosk.id,
                            status:
                              kiosk.status === 'active' ? 'inactive' : 'active',
                          }}
                        />
                      </div>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </section>
    </>
  );
}

/* =========================================================================
   Screen #12: Pengaturan
   ========================================================================= */
export function SettingsView({
  companyId,
  company,
  admin,
  unreadCount,
  aiConfigured,
}: {
  companyId: string;
  company: {
    name: string;
    industry: string;
    email: string;
    phone: string | null;
    address: string;
    latitude: string | null;
    longitude: string | null;
  };
  admin: {
    fullName: string;
    email: string;
    avatarUrl: string | null;
  };
  unreadCount: number;
  aiConfigured: boolean;
}) {
  const [tab, setTab] = useState<
    'profile' | 'security' | 'notifications' | 'integrations'
  >('profile');
  const adminInitials =
    admin.fullName
      .split(/\s+/)
      .slice(0, 2)
      .map((part) => part[0]?.toUpperCase() ?? '')
      .join('') || 'AP';

  const api = (action: string) =>
    '/api/v1/partners/' + action + '?companyId=' + companyId;

  const navItems = [
    { key: 'profile', label: 'Profil Perusahaan', icon: Building2 },
    { key: 'security', label: 'Akun & Keamanan', icon: ShieldCheck },
    { key: 'notifications', label: 'Notifikasi', icon: Bell },
    { key: 'integrations', label: 'Integrasi Sistem', icon: Blocks },
  ] as const;

  return (
    <>
      <div className="title">
        <div>
          <h1>Pengaturan</h1>
          <p>Kelola profil perusahaan, akun, dan preferensi sistem.</p>
        </div>
      </div>

      <div className="grid gap-4 lg:grid-cols-[240px_minmax(0,1fr)] lg:items-start">
        <nav
          aria-label="Menu pengaturan"
          className="panel !mb-0 space-y-1 !p-3"
        >
          {navItems.map(({ key, label, icon: Icon }) => {
            const active = tab === key;
            return (
              <button
                key={key}
                type="button"
                aria-current={active ? 'page' : undefined}
                onClick={() => setTab(key)}
                className={
                  'flex min-h-[44px] w-full cursor-pointer items-center gap-3 rounded-xl px-3.5 py-2.5 text-left text-sm font-semibold transition-colors ' +
                  (active
                    ? 'bg-[#edf9f0] text-[#08752a]'
                    : 'text-[#3b4a58] hover:bg-[#f4f8fb] hover:text-[#101719]')
                }
              >
                <Icon
                  size={18}
                  aria-hidden="true"
                  className={active ? 'text-[#0a9b26]' : 'text-[#3b4a58]'}
                />
                <span>{label}</span>
              </button>
            );
          })}
        </nav>

        <section className="panel !mb-0">
          {tab === 'profile' && (
            <>
              <div className="flex items-start justify-between gap-4 border-b border-[#e8eff5] pb-4">
                <div>
                  <h2>Profil Perusahaan</h2>
                  <p className="mt-0.5 text-xs text-[#3b4a58]">
                    Informasi resmi perusahaan yang tampil di kontrak kemitraan
                    dan undangan mitra.
                  </p>
                </div>
                <span
                  className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl border border-[#cce9d4] bg-[#edf9f0] text-[#08752a]"
                  aria-hidden="true"
                >
                  <Building2 size={24} />
                </span>
              </div>

              <div className="mt-4">
                <AvatarUploader
                  layout="inline"
                  initialAvatarUrl={admin.avatarUrl}
                  initials={adminInitials}
                  name={admin.fullName}
                  subtitle={`${admin.fullName} · JPG, PNG, atau WebP · Maks. 2 MB`}
                />
              </div>

              <OperationForm url={api('profile')} label="Simpan Perubahan">
                <div className="fields !my-2">
                  <Input
                    name="name"
                    label="Nama Perusahaan"
                    value={company.name}
                  />
                  <Input
                    name="industry"
                    label="Industri"
                    value={company.industry}
                  />
                  <label>
                    Email Perusahaan
                    <input
                      value={company.email}
                      readOnly
                      className="!bg-[#f4f8fb] text-[#3b4a58]"
                    />
                  </label>
                  <Input
                    name="phone"
                    label="No. Telepon"
                    type="tel"
                    required={false}
                    value={company.phone ?? ''}
                  />
                  <LocationSyncFields
                    initialAddress={company.address}
                    initialLatitude={company.latitude ?? ''}
                    initialLongitude={company.longitude ?? ''}
                    addressLabel="Alamat / Nama Jalan Perusahaan"
                    coordsRequired={false}
                  />
                </div>
              </OperationForm>
            </>
          )}

          {tab === 'security' && (
            <div className="space-y-4">
              <div className="border-b border-[#e8eff5] pb-4">
                <h2>Akun &amp; Keamanan</h2>
                <p className="mt-0.5 text-xs text-[#3b4a58]">
                  Informasi sesi dan hak akses admin perusahaan yang sedang
                  aktif.
                </p>
              </div>
              <AvatarUploader
                layout="inline"
                initialAvatarUrl={admin.avatarUrl}
                initials={adminInitials}
                name={admin.fullName}
                subtitle={`${admin.fullName} · JPG, PNG, atau WebP · Maks. 2 MB`}
              />
              <dl className="fields !my-0">
                <div>
                  <dt>Nama Admin</dt>
                  <dd>{admin.fullName}</dd>
                </div>
                <div>
                  <dt>Email Login</dt>
                  <dd className="inline-flex items-center gap-1.5">
                    <Mail size={14} aria-hidden="true" />
                    {admin.email}
                  </dd>
                </div>
                <div>
                  <dt>Peran Ruang Kerja</dt>
                  <dd>Admin Perusahaan (COMPANY_ADMIN)</dd>
                </div>
                <div>
                  <dt>Status Akses</dt>
                  <dd>
                    <span className="company-status company-status-green">
                      Aktif &amp; Terverifikasi
                    </span>
                  </dd>
                </div>
              </dl>
              <div className="flex flex-wrap gap-3 border-t border-[#e8eff5] pt-4">
                <Link href="/workspace" className="secondary">
                  Pindah Ruang Kerja
                </Link>
              </div>
            </div>
          )}

          {tab === 'notifications' && (
            <div className="space-y-4">
              <div className="border-b border-[#e8eff5] pb-4">
                <h2>Notifikasi</h2>
                <p className="mt-0.5 text-xs text-[#3b4a58]">
                  Pantau pemberitahuan kontrak, laporan budidaya berisiko, dan
                  status pengadaan.
                </p>
              </div>
              <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[#dce5f0] bg-[#f8fbf9] p-4">
                <div>
                  <strong className="block text-sm text-[#101719]">
                    Kotak Masuk Notifikasi Perusahaan
                  </strong>
                  <p className="mt-0.5 text-xs text-[#3b4a58]">
                    Saat ini terdapat{' '}
                    <strong className="tabular-nums">{unreadCount}</strong>{' '}
                    notifikasi yang belum dibaca.
                  </p>
                </div>
                <Link
                  href={`/company/${companyId}/notifications`}
                  className="primary"
                >
                  Buka Notifikasi
                </Link>
              </div>
            </div>
          )}

          {tab === 'integrations' && (
            <div className="space-y-4">
              <div className="border-b border-[#e8eff5] pb-4">
                <h2>Integrasi Sistem</h2>
                <p className="mt-0.5 text-xs text-[#3b4a58]">
                  Status konektivitas layanan pendukung operasional AgriNara.
                </p>
              </div>
              <ul className="space-y-2.5">
                {[
                  {
                    name: 'Basis Data & Autentikasi (Supabase)',
                    desc: 'Penyimpanan kontrak, modal escrow, dan keamanan RLS aktif.',
                    ready: true,
                  },
                  {
                    name: 'Prakiraan Cuaca Lahan (Open-Meteo)',
                    desc: 'Data suhu, kelembapan, dan curah hujan berdasarkan koordinat kebun.',
                    ready: true,
                  },
                  {
                    name: 'Agentic AI Procurement (Gemini)',
                    desc: 'Analisis laporan lapangan dan penyusunan draf rekomendasi pengadaan.',
                    ready: aiConfigured,
                  },
                ].map((item) => (
                  <li
                    key={item.name}
                    className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[#dce5f0] bg-white p-3.5"
                  >
                    <div>
                      <strong className="block text-sm text-[#101719]">
                        {item.name}
                      </strong>
                      <p className="mt-0.5 text-xs text-[#3b4a58]">
                        {item.desc}
                      </p>
                    </div>
                    <span
                      className={
                        'company-status ' +
                        (item.ready
                          ? 'company-status-green'
                          : 'company-status-amber')
                      }
                    >
                      {item.ready ? 'Terhubung' : 'Belum dikonfigurasi'}
                    </span>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </section>
      </div>
    </>
  );
}
