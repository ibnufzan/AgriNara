'use client';

import { useEffect, useState } from 'react';
import { Download, Share, X } from 'lucide-react';

interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: 'accepted' | 'dismissed'; platform: string }>;
}

const DISMISS_KEY = 'agrinara:pwa-install-dismissed-until';
const DISMISS_MS = 7 * 24 * 60 * 60 * 1000;

function isStandaloneMode(): boolean {
  if (typeof window === 'undefined') return false;
  const nav = window.navigator as Navigator & { standalone?: boolean };
  return (
    window.matchMedia('(display-mode: standalone)').matches ||
    nav.standalone === true
  );
}

function isIosSafari(): boolean {
  if (typeof window === 'undefined') return false;
  const ua = window.navigator.userAgent;
  const isIos = /iPad|iPhone|iPod/.test(ua);
  const isSafari = /Safari/.test(ua) && !/CriOS|FxiOS|EdgiOS|OPiOS/.test(ua);
  return isIos && isSafari;
}

function isDismissed(): boolean {
  try {
    const raw = window.localStorage.getItem(DISMISS_KEY);
    if (!raw) return false;
    return Number(raw) > Date.now();
  } catch {
    return false;
  }
}

export function PwaRegistrar() {
  const [deferredPrompt, setDeferredPrompt] =
    useState<BeforeInstallPromptEvent | null>(null);
  const [showIosTip, setShowIosTip] = useState(false);
  const [installing, setInstalling] = useState(false);

  useEffect(() => {
    if ('serviceWorker' in navigator) {
      navigator.serviceWorker
        .register('/sw.js', { scope: '/', updateViaCache: 'none' })
        .catch(() => {
          // Ignore registration errors on unsupported origins (e.g. non-HTTPS).
        });
    }

    if (isStandaloneMode() || isDismissed()) return;

    const onBeforeInstall = (event: Event) => {
      event.preventDefault();
      setDeferredPrompt(event as BeforeInstallPromptEvent);
    };

    const onInstalled = () => {
      setDeferredPrompt(null);
      setShowIosTip(false);
    };

    window.addEventListener('beforeinstallprompt', onBeforeInstall);
    window.addEventListener('appinstalled', onInstalled);

    let iosTimer: number | undefined;
    if (isIosSafari()) {
      iosTimer = window.setTimeout(() => setShowIosTip(true), 1200);
    }

    return () => {
      window.removeEventListener('beforeinstallprompt', onBeforeInstall);
      window.removeEventListener('appinstalled', onInstalled);
      if (iosTimer !== undefined) window.clearTimeout(iosTimer);
    };
  }, []);

  function dismiss() {
    try {
      window.localStorage.setItem(DISMISS_KEY, String(Date.now() + DISMISS_MS));
    } catch {
      // Ignore storage errors in private browsing mode.
    }
    setDeferredPrompt(null);
    setShowIosTip(false);
  }

  async function handleInstall() {
    if (!deferredPrompt || installing) return;
    setInstalling(true);
    try {
      await deferredPrompt.prompt();
      const choice = await deferredPrompt.userChoice;
      if (choice.outcome === 'accepted') {
        setDeferredPrompt(null);
      } else {
        dismiss();
      }
    } finally {
      setInstalling(false);
    }
  }

  if (!deferredPrompt && !showIosTip) return null;

  return (
    <aside
      aria-label="Pasang aplikasi AgriNara"
      className="fixed right-4 bottom-4 left-4 z-50 mx-auto flex max-w-sm items-start gap-3 rounded-2xl border border-[#1d5b44] bg-[#0b3d2c] p-3.5 text-white shadow-[0_14px_34px_rgba(7,38,27,0.34)] sm:right-5 sm:left-auto"
      style={{
        bottom: 'calc(1rem + env(safe-area-inset-bottom))',
      }}
    >
      <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#14533d] text-[#d1f787]">
        {deferredPrompt ? (
          <Download size={18} aria-hidden="true" />
        ) : (
          <Share size={18} aria-hidden="true" />
        )}
      </div>

      <div className="min-w-0 flex-1">
        <p className="text-sm font-semibold leading-snug text-white">
          Pasang aplikasi AgriNara
        </p>
        {deferredPrompt ? (
          <>
            <p className="mt-0.5 text-xs leading-relaxed text-[#cce4d6]">
              Akses dashboard lebih cepat langsung dari layar utama perangkat.
            </p>
            <div className="mt-2.5 flex items-center gap-2">
              <button
                type="button"
                onClick={handleInstall}
                disabled={installing}
                className="inline-flex min-h-9 items-center justify-center rounded-full bg-[#d1f787] px-3.5 py-1.5 text-xs font-semibold text-[#08291d] transition hover:bg-[#defb9e] disabled:opacity-60 cursor-pointer"
              >
                {installing ? 'Memasang...' : 'Pasang sekarang'}
              </button>
              <button
                type="button"
                onClick={dismiss}
                className="inline-flex min-h-9 items-center justify-center rounded-full px-2.5 py-1.5 text-xs font-medium text-[#cce4d6] transition hover:text-white cursor-pointer"
              >
                Nanti
              </button>
            </div>
          </>
        ) : (
          <p className="mt-0.5 text-xs leading-relaxed text-[#cce4d6]">
            Ketuk tombol <strong className="text-white">Bagikan</strong> di
            Safari lalu pilih{' '}
            <strong className="text-white">Tambah ke Layar Utama</strong>.
          </p>
        )}
      </div>

      <button
        type="button"
        onClick={dismiss}
        aria-label="Tutup ajakan pasang aplikasi"
        className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg text-[#a9ccb8] transition hover:bg-[#14533d] hover:text-white cursor-pointer"
      >
        <X size={16} aria-hidden="true" />
      </button>
    </aside>
  );
}
