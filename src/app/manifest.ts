import type { MetadataRoute } from 'next';

export default function manifest(): MetadataRoute.Manifest {
  return {
    id: '/',
    name: 'AgriNara — Kemitraan & Operasional Tani',
    short_name: 'AgriNara',
    description:
      'Kelola kontrak tani, perkembangan kebun, dan pengadaan dalam satu platform.',
    start_url: '/',
    scope: '/',
    display: 'standalone',
    orientation: 'any',
    background_color: '#f8faf7',
    theme_color: '#0b3d2c',
    lang: 'id',
    categories: ['business', 'productivity'],
    icons: [
      {
        src: '/icons/icon-192x192.png',
        sizes: '192x192',
        type: 'image/png',
        purpose: 'any',
      },
      {
        src: '/icons/icon-512x512.png',
        sizes: '512x512',
        type: 'image/png',
        purpose: 'any',
      },
      {
        src: '/icons/icon-maskable-192x192.png',
        sizes: '192x192',
        type: 'image/png',
        purpose: 'maskable',
      },
      {
        src: '/icons/icon-maskable-512x512.png',
        sizes: '512x512',
        type: 'image/png',
        purpose: 'maskable',
      },
    ],
    shortcuts: [
      {
        name: 'Ruang Kerja',
        short_name: 'Dashboard',
        description: 'Buka dashboard sesuai peran akun Anda.',
        url: '/workspace',
        icons: [{ src: '/icons/icon-192x192.png', sizes: '192x192' }],
      },
      {
        name: 'Masuk Akun',
        short_name: 'Masuk',
        description: 'Masuk ke akun AgriNara Anda.',
        url: '/login',
        icons: [{ src: '/icons/icon-192x192.png', sizes: '192x192' }],
      },
    ],
  };
}
