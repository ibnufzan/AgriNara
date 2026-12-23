import type { ReactNode } from 'react';
import './auth.css';

export default function AuthLayout({ children }: { children: ReactNode }) {
  return (
    <div className="auth-root">
      <a
        className="sr-only focus:not-sr-only focus:fixed focus:top-4 focus:left-4 focus:z-50 focus:rounded-lg focus:bg-white focus:px-4 focus:py-2 focus:text-sm focus:font-semibold focus:text-[#103b2b] focus:shadow-lg"
        href="#auth-form"
      >
        Lewati ke formulir
      </a>
      <main id="auth-form">{children}</main>
    </div>
  );
}
