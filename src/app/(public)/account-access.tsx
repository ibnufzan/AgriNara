import Image from 'next/image';
import Link from 'next/link';
import { ChevronRight, Factory, Store } from 'lucide-react';
import type { ReactNode } from 'react';

export function AccountAccess({ children }: { children: ReactNode }) {
  return (
    <section className="wrap account-access">
      <div className="account-photo">
        <Image
          src="/images/kebun.webp"
          fill
          alt=""
          sizes="(min-width: 900px) 42vw, 0px"
          className="object-cover object-[70%_center]"
        />
      </div>
      <div className="account-content">{children}</div>
    </section>
  );
}

const options = [
  {
    kind: 'company',
    icon: Factory,
    label: 'Daftar sebagai perusahaan (pabrik)',
    description: 'Kelola kontrak, petugas lapangan, dan petani mitra.',
  },
  {
    kind: 'supplier',
    icon: Store,
    label: 'Daftar sebagai kios',
    description: 'Tawarkan produk tani dan terima pesanan dari perusahaan mitra.',
  },
];

export function AccountOptions({ compact = false }: { compact?: boolean }) {
  return (
    <>
      <div className="grid gap-3">
        {options.map(({ kind, icon: Icon, label, description }) => (
          <Link
            className="account-option"
            href={'/register?kind=' + kind}
            key={kind}
          >
            <Icon aria-hidden size={22} />
            <span>
              <strong className="font-semibold">{label}</strong>
              {!compact && <span className="account-detail">{description}</span>}
            </span>
            <ChevronRight aria-hidden size={18} />
          </Link>
        ))}
      </div>
      <p className="account-help">
        <strong>Petugas lapangan atau petani?</strong> Aktifkan akun lewat
        tautan yang dikirim admin perusahaan ke email Anda.
      </p>
    </>
  );
}
