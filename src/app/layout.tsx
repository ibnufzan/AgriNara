import type { Metadata, Viewport } from 'next';
import type { ReactNode } from 'react';
import { PwaRegistrar } from '@/components/pwa/pwa-registrar';
import { appBaseUrl } from '@/server/auth/config';
import './globals.css';

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  viewportFit: 'cover',
  themeColor: '#0b3d2c',
};

export const metadata: Metadata = {
  metadataBase: new URL(appBaseUrl()),
  applicationName: 'AgriNara',
  title: { default: 'AgriNara', template: '%s | AgriNara' },
  description:
    'Kelola kontrak tani, perkembangan kebun, dan pengadaan dalam satu platform.',
  appleWebApp: {
    capable: true,
    statusBarStyle: 'default',
    title: 'AgriNara',
  },
  formatDetection: {
    telephone: false,
  },
};

export default function RootLayout({
  children,
}: Readonly<{ children: ReactNode }>) {
  return (
    <html lang="id">
      <body>
        {children}
        <PwaRegistrar />
      </body>
    </html>
  );
}
