import type { Metadata } from 'next';
import type { ReactNode } from 'react';
import './globals.css';

export const metadata: Metadata = {
  title: { default: 'AgriNara | Kemitraan Tani', template: '%s | AgriNara' },
  description:
    'Kelola kontrak tani, perkembangan kebun, dan pengadaan dalam satu platform.',
};

export default function RootLayout({
  children,
}: Readonly<{ children: ReactNode }>) {
  return (
    <html lang="id">
      <body>{children}</body>
    </html>
  );
}
