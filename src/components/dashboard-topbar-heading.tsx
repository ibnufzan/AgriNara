'use client';

import { usePathname, useSearchParams } from 'next/navigation';
import {
  BarChart3,
  Bell,
  CalendarDays,
  ClipboardCheck,
  ClipboardList,
  Coins,
  Compass,
  FileCheck2,
  FileText,
  HardHat,
  HelpCircle,
  History,
  Home,
  Layers,
  LayoutGrid,
  Leaf,
  Package,
  Settings,
  ShoppingCart,
  Sparkles,
  Sprout,
  Store,
  Ticket,
  TicketCheck,
  Users,
  Wallet,
  type LucideIcon,
} from 'lucide-react';

type DashboardRole = 'company' | 'farmer' | 'officer' | 'supplier';

type HeadingInfo = {
  icon: LucideIcon;
  title: string;
  mobileTitle?: string;
  subtitle: string;
};

function resolveCompanyHeading(
  pathname: string,
  view: string | null,
  companyName?: string,
): HeadingInfo {
  const parts = pathname.split('/').filter(Boolean);
  // /company/[companyId]/[section]/[sub...]
  const section = parts[2] ?? '';
  const sub = parts[3] ?? '';

  if (!section) {
    return {
      icon: Home,
      title: companyName ? `Selamat Datang, ${companyName}!` : 'Ringkasan',
      mobileTitle: 'Ringkasan',
      subtitle:
        'Pantau pelaksanaan kemitraan, perkembangan budidaya, dan rekomendasi AI dalam satu dashboard.',
    };
  }
  if (section === 'contracts') {
    if (sub === 'new') {
      return {
        icon: FileText,
        title: 'Buat Kontrak Tani',
        subtitle:
          'Susun perjanjian kemitraan, lahan, rencana tanam, dan alokasi modal virtual.',
      };
    }
    if (sub) {
      return {
        icon: FileText,
        title: 'Detail Kontrak Kemitraan',
        subtitle:
          'Rincian perjanjian, progres budidaya, pengadaan, dan alokasi modal.',
      };
    }
    return {
      icon: FileText,
      title: 'Kontrak Kemitraan',
      subtitle:
        'Kelola kontrak budidaya, target panen, dan status persetujuan petani.',
    };
  }
  if (section === 'partners') {
    if (view === 'officers') {
      return {
        icon: HardHat,
        title: 'Petugas Lapangan',
        subtitle: 'Kelola petugas lapangan dan penugasan petani binaan.',
      };
    }
    if (view === 'suppliers') {
      return {
        icon: Store,
        title: 'Kios Mitra',
        subtitle:
          'Kelola kemitraan kios tani dan persetujuan akses pengadaan.',
      };
    }
    if (view === 'settings') {
      return {
        icon: Settings,
        title: 'Pengaturan',
        subtitle:
          'Profil perusahaan, kebijakan pengadaan, dan preferensi ruang kerja.',
      };
    }
    return {
      icon: Users,
      title: 'Petani Mitra',
      subtitle:
        'Kelola data petani mitra, lahan terdaftar, dan penugasan petugas.',
    };
  }
  if (section === 'operations') {
    if (view === 'procurement') {
      return {
        icon: ShoppingCart,
        title: 'Pengadaan',
        subtitle:
          'Pantau permintaan pengadaan sarana produksi, pesanan kios, dan voucher.',
      };
    }
    return {
      icon: Leaf,
      title: 'Monitoring Budidaya',
      subtitle:
        'Pantau perkembangan tanaman, peta lahan, laporan kebun, dan prakiraan cuaca.',
    };
  }
  if (section === 'escrow') {
    return {
      icon: Coins,
      title: 'Modal Kemitraan',
      subtitle:
        'Pengawasan alokasi, pencadangan, dan penyaluran modal virtual (Escrow Guard).',
    };
  }
  if (section === 'activity') {
    return {
      icon: Sparkles,
      title: 'AI Command Center',
      subtitle:
        'Pantau eksekusi Agentic AI, rekomendasi pengadaan, dan jejak tool calls.',
    };
  }
  if (section === 'reports') {
    return {
      icon: BarChart3,
      title: 'Laporan',
      subtitle:
        'Rekapitulasi dan analisis kinerja kemitraan, penggunaan modal, operasional, dan hasil budidaya.',
    };
  }
  if (section === 'notifications') {
    return {
      icon: Bell,
      title: 'Notifikasi',
      subtitle:
        'Pemberitahuan kontrak, pengadaan, laporan kebun, dan pengaturan push perangkat.',
    };
  }
  if (section === 'help') {
    return {
      icon: HelpCircle,
      title: 'Bantuan',
      subtitle: 'Panduan penggunaan platform dan informasi layanan AgriNara.',
    };
  }
  return {
    icon: Home,
    title: 'Ringkasan',
    subtitle: 'Dashboard operasional kemitraan AgriNara.',
  };
}

function resolveFarmerHeading(
  pathname: string,
  userName?: string,
): HeadingInfo {
  const parts = pathname.split('/').filter(Boolean);
  // /farmer/dashboard/[section]/[sub...]
  const section = parts[2] ?? '';
  const sub = parts[3] ?? '';

  if (!section) {
    return {
      icon: Home,
      title: userName ? `Selamat Datang, ${userName}!` : 'Beranda Petani',
      mobileTitle: 'Ringkasan',
      subtitle:
        'Ringkasan kondisi lahan, prakiraan cuaca, jadwal tanam, dan modal kemitraan Anda.',
    };
  }
  if (section === 'contracts') {
    if (sub) {
      return {
        icon: FileText,
        title: 'Detail Kontrak Kemitraan',
        subtitle:
          'Rincian perjanjian, jadwal tanam, laporan kebun, dan alokasi modal.',
      };
    }
    return {
      icon: FileText,
      title: 'Kontrak Kemitraan',
      subtitle: 'Tinjau dan setujui kontrak kemitraan budidaya Anda.',
    };
  }
  if (section === 'schedule') {
    return {
      icon: Sprout,
      title: 'Budidaya',
      subtitle: 'Jadwal fase budidaya dan tahapan kegiatan kebun.',
    };
  }
  if (section === 'reports') {
    return {
      icon: ClipboardList,
      title: 'Laporan Budidaya',
      subtitle:
        'Kirim laporan perkembangan kebun dan pantau hasil verifikasi petugas.',
    };
  }
  if (section === 'escrow') {
    return {
      icon: Wallet,
      title: 'Modal Kemitraan',
      subtitle:
        'Transparansi alokasi, pencadangan, dan penggunaan modal virtual Anda.',
    };
  }
  if (section === 'vouchers') {
    return {
      icon: Ticket,
      title: 'Voucher',
      subtitle:
        'Daftar voucher digital sarana produksi siap tukar di kios mitra.',
    };
  }
  if (section === 'history') {
    return {
      icon: History,
      title: 'Riwayat',
      subtitle: 'Catatan riwayat laporan, pengadaan, dan transaksi kemitraan.',
    };
  }
  if (section === 'notifications') {
    return {
      icon: Bell,
      title: 'Notifikasi',
      subtitle:
        'Pemberitahuan kontrak baru, hasil verifikasi laporan, dan voucher siap diambil.',
    };
  }
  if (section === 'help') {
    return {
      icon: HelpCircle,
      title: 'Bantuan',
      subtitle: 'Panduan penggunaan AgriNara untuk petani mitra.',
    };
  }
  if (section === 'profile') {
    return {
      icon: Settings,
      title: 'Pengaturan',
      subtitle: 'Profil petani, informasi lahan, dan keamanan akun.',
    };
  }
  return {
    icon: Home,
    title: 'Beranda',
    subtitle: 'Dashboard petani mitra AgriNara.',
  };
}

function resolveOfficerHeading(pathname: string): HeadingInfo {
  const parts = pathname.split('/').filter(Boolean);
  // /officer/[companyId]/[section]/[sub...]
  const section = parts[2] ?? '';
  const sub = parts[3] ?? '';

  if (!section) {
    return {
      icon: LayoutGrid,
      title: 'Ringkasan',
      subtitle:
        'Ikhtisar verifikasi laporan, persetujuan pengadaan, dan lahan binaan.',
    };
  }
  if (section === 'farmers') {
    return {
      icon: Users,
      title: 'Petani Binaan',
      subtitle: 'Daftar petani dan lahan yang berada dalam pendampingan Anda.',
    };
  }
  if (section === 'monitoring') {
    return {
      icon: Sprout,
      title: 'Monitoring Budidaya',
      subtitle:
        'Pantau kondisi lapangan, peta lokasi kebun, dan fase pertumbuhan tanaman.',
    };
  }
  if (section === 'inspections') {
    return {
      icon: CalendarDays,
      title: 'Jadwal Inspeksi',
      subtitle: 'Agenda kunjungan dan pengecekan lapangan petani binaan.',
    };
  }
  if (section === 'verifications') {
    return {
      icon: ClipboardCheck,
      title: 'Verifikasi Laporan',
      subtitle:
        'Tinjau, verifikasi, atau minta revisi laporan budidaya petani.',
    };
  }
  if (section === 'approvals') {
    return {
      icon: FileCheck2,
      title: 'Persetujuan Pengadaan',
      subtitle:
        'Tinjau dan putuskan draf pengadaan (Human-in-the-Loop) sebelum eksekusi.',
    };
  }
  if (section === 'ai-insights') {
    return {
      icon: Compass,
      title: 'Insight AI AgriNara',
      subtitle: 'Rekomendasi dan analisis Agentic AI untuk lahan binaan Anda.',
    };
  }
  if (section === 'activity') {
    return {
      icon: History,
      title: 'Riwayat',
      subtitle: 'Log verifikasi, persetujuan, dan aktivitas lapangan Anda.',
    };
  }
  if (section === 'contracts' && sub) {
    return {
      icon: FileText,
      title: 'Detail Kontrak',
      subtitle: 'Rincian kontrak kemitraan, laporan, dan modal binaan.',
    };
  }
  if (section === 'notifications') {
    return {
      icon: Bell,
      title: 'Notifikasi',
      subtitle:
        'Pemberitahuan laporan masuk, draf pengadaan AI, dan peringatan lapangan.',
    };
  }
  if (section === 'help') {
    return {
      icon: HelpCircle,
      title: 'Bantuan',
      subtitle: 'Panduan operasional petugas lapangan AgriNara.',
    };
  }
  if (section === 'profile') {
    return {
      icon: Settings,
      title: 'Pengaturan',
      subtitle: 'Profil petugas lapangan dan keamanan akun.',
    };
  }
  return {
    icon: LayoutGrid,
    title: 'Ringkasan',
    subtitle: 'Dashboard petugas lapangan AgriNara.',
  };
}

function resolveSupplierHeading(pathname: string): HeadingInfo {
  const parts = pathname.split('/').filter(Boolean);
  // /supplier/dashboard/[section]
  const section = parts[2] ?? '';

  if (!section) {
    return {
      icon: Home,
      title: 'Ringkasan',
      subtitle:
        'Pantau pesanan masuk, stok produk, validasi voucher, dan penyelesaian transaksi.',
    };
  }
  if (section === 'catalog') {
    return {
      icon: Package,
      title: 'Katalog Produk',
      subtitle: 'Kelola daftar sarana produksi, satuan, dan harga di kios Anda.',
    };
  }
  if (section === 'inventory') {
    return {
      icon: Layers,
      title: 'Persediaan',
      subtitle:
        'Pantau stok tersedia, stok tercadang pesanan, dan peringatan stok menipis.',
    };
  }
  if (section === 'orders') {
    return {
      icon: ClipboardList,
      title: 'Pesanan',
      subtitle: 'Konfirmasi, siapkan, dan pantau pesanan kemitraan masuk.',
    };
  }
  if (section === 'vouchers') {
    return {
      icon: TicketCheck,
      title: 'Validasi Voucher',
      subtitle:
        'Pindai atau masukkan kode voucher petani untuk serah terima barang.',
    };
  }
  if (section === 'settlements') {
    return {
      icon: Wallet,
      title: 'Penyelesaian Pembayaran',
      subtitle:
        'Rekap penyelesaian transaksi virtual (settlement) pesanan selesai.',
    };
  }
  if (section === 'history') {
    return {
      icon: History,
      title: 'Riwayat',
      subtitle:
        'Arsip riwayat pesanan, penyerahan barang, dan settlement kios.',
    };
  }
  if (section === 'notifications') {
    return {
      icon: Bell,
      title: 'Notifikasi',
      subtitle:
        'Pemberitahuan pesanan baru, peringatan stok menipis, dan settlement selesai.',
    };
  }
  if (section === 'help') {
    return {
      icon: HelpCircle,
      title: 'Bantuan',
      subtitle: 'Panduan operasional kios tani mitra AgriNara.',
    };
  }
  if (section === 'profile') {
    return {
      icon: Settings,
      title: 'Pengaturan',
      subtitle: 'Profil kios, kemitraan perusahaan, dan keamanan akun.',
    };
  }
  return {
    icon: Home,
    title: 'Ringkasan',
    subtitle: 'Dashboard kios mitra AgriNara.',
  };
}

export function DashboardTopbarHeading({
  role,
  userName,
}: {
  role: DashboardRole;
  userName?: string;
}) {
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const view = searchParams.get('view');

  const info =
    role === 'company'
      ? resolveCompanyHeading(pathname, view, userName)
      : role === 'farmer'
        ? resolveFarmerHeading(pathname, userName)
        : role === 'officer'
          ? resolveOfficerHeading(pathname)
          : resolveSupplierHeading(pathname);

  const Icon = info.icon;

  return (
    <div className="dash-top-heading">
      <span className="dash-top-icon" aria-hidden="true">
        <Icon size={23} strokeWidth={2.2} />
      </span>
      <div className="dash-top-copy">
        {info.mobileTitle ? (
          <h1>
            <span className="dash-title-desktop">{info.title}</span>
            <span className="dash-title-mobile">{info.mobileTitle}</span>
          </h1>
        ) : (
          <h1>{info.title}</h1>
        )}
        <p>{info.subtitle}</p>
      </div>
    </div>
  );
}
