'use client';

import { useEffect, useState } from 'react';
import { Bell, BellOff, BellRing, Send } from 'lucide-react';

function urlBase64ToUint8Array(base64String: string): Uint8Array<ArrayBuffer> {
  const padding = '='.repeat((4 - (base64String.length % 4)) % 4);
  const base64 = (base64String + padding)
    .replace(/-/g, '+')
    .replace(/_/g, '/');
  const raw = window.atob(base64);
  const buffer = new ArrayBuffer(raw.length);
  const output = new Uint8Array(buffer);
  for (let i = 0; i < raw.length; i += 1) {
    output[i] = raw.charCodeAt(i);
  }
  return output;
}

function isIosBrowserNotStandalone(): boolean {
  if (typeof window === 'undefined') return false;
  const ua = window.navigator.userAgent;
  const isIos = /iPad|iPhone|iPod/.test(ua);
  const nav = window.navigator as Navigator & { standalone?: boolean };
  const standalone =
    window.matchMedia('(display-mode: standalone)').matches ||
    nav.standalone === true;
  return isIos && !standalone;
}

type StatusState = {
  loading: boolean;
  supported: boolean;
  iosNeedsInstall: boolean;
  configured: boolean;
  publicKey: string | null;
  permission: NotificationPermission | 'unsupported';
  activeHere: boolean;
  deviceCount: number;
};

export function PushNotificationCard({
  testHref = '/workspace',
}: {
  testHref?: string;
}) {
  const [state, setState] = useState<StatusState>({
    loading: true,
    supported: false,
    iosNeedsInstall: false,
    configured: false,
    publicKey: null,
    permission: 'unsupported',
    activeHere: false,
    deviceCount: 0,
  });
  const [busy, setBusy] = useState<'enable' | 'disable' | 'test' | null>(null);
  const [feedback, setFeedback] = useState<{
    tone: 'ok' | 'err';
    text: string;
  } | null>(null);

  useEffect(() => {
    let cancelled = false;

    async function load() {
      const iosNeedsInstall = isIosBrowserNotStandalone();
      const supported =
        typeof window !== 'undefined' &&
        'serviceWorker' in navigator &&
        'PushManager' in window &&
        'Notification' in window;

      if (!supported) {
        await Promise.resolve();
        if (cancelled) return;
        setState({
          loading: false,
          supported: false,
          iosNeedsInstall,
          configured: false,
          publicKey: null,
          permission: 'unsupported',
          activeHere: false,
          deviceCount: 0,
        });
        return;
      }

      try {
        const registration = await navigator.serviceWorker.register('/sw.js', {
          scope: '/',
          updateViaCache: 'none',
        });
        const existing = await registration.pushManager.getSubscription();
        const query = existing?.endpoint
          ? '?endpoint=' + encodeURIComponent(existing.endpoint)
          : '';

        const res = await fetch('/api/v1/push/subscriptions' + query, {
          cache: 'no-store',
        });
        const body = await res.json();
        const data = body?.data;

        if (cancelled) return;
        setState({
          loading: false,
          supported: true,
          iosNeedsInstall,
          configured: Boolean(data?.configured),
          publicKey: data?.publicKey ?? null,
          permission: Notification.permission,
          activeHere: Boolean(existing && data?.currentEndpointActive),
          deviceCount: Number(data?.deviceCount ?? 0),
        });
      } catch {
        if (cancelled) return;
        setState((prev) => ({
          ...prev,
          loading: false,
          supported,
          iosNeedsInstall,
          permission:
            'Notification' in window ? Notification.permission : 'unsupported',
        }));
      }
    }

    void load();
    return () => {
      cancelled = true;
    };
  }, []);

  async function handleEnable() {
    if (!state.supported || !state.publicKey || busy) return;
    setBusy('enable');
    setFeedback(null);
    try {
      const permission = await Notification.requestPermission();
      if (permission !== 'granted') {
        setState((prev) => ({ ...prev, permission }));
        setFeedback({
          tone: 'err',
          text:
            permission === 'denied'
              ? 'Izin notifikasi diblokir browser. Buka pengaturan situs di address bar untuk mengizinkan.'
              : 'Izin notifikasi belum disetujui.',
        });
        return;
      }

      const registration = await navigator.serviceWorker.ready;
      let subscription = await registration.pushManager.getSubscription();
      if (!subscription) {
        subscription = await registration.pushManager.subscribe({
          userVisibleOnly: true,
          applicationServerKey: urlBase64ToUint8Array(state.publicKey),
        });
      }

      const serialized = subscription.toJSON();
      const res = await fetch('/api/v1/push/subscriptions', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          endpoint: serialized.endpoint,
          keys: serialized.keys,
        }),
      });
      const body = await res.json();
      if (!res.ok || !body?.success) {
        throw new Error(
          body?.error?.message ?? 'Gagal menyimpan langganan notifikasi.',
        );
      }

      setState((prev) => ({
        ...prev,
        permission: 'granted',
        activeHere: true,
        deviceCount: Number(body.data?.deviceCount ?? prev.deviceCount + 1),
      }));
      setFeedback({
        tone: 'ok',
        text: 'Notifikasi push aktif di perangkat ini. Anda bisa menekan tombol uji untuk memeriksa.',
      });
    } catch (error) {
      setFeedback({
        tone: 'err',
        text:
          error instanceof Error
            ? error.message
            : 'Gagal mengaktifkan notifikasi push.',
      });
    } finally {
      setBusy(null);
    }
  }

  async function handleDisable() {
    if (busy) return;
    setBusy('disable');
    setFeedback(null);
    try {
      const registration = await navigator.serviceWorker.ready;
      const subscription = await registration.pushManager.getSubscription();
      const endpoint = subscription?.endpoint;
      if (subscription) {
        await subscription.unsubscribe();
      }
      if (endpoint) {
        const res = await fetch('/api/v1/push/subscriptions', {
          method: 'DELETE',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ endpoint }),
        });
        const body = await res.json();
        setState((prev) => ({
          ...prev,
          activeHere: false,
          deviceCount: Number(body?.data?.deviceCount ?? 0),
        }));
      } else {
        setState((prev) => ({ ...prev, activeHere: false }));
      }
      setFeedback({
        tone: 'ok',
        text: 'Notifikasi push dimatikan di perangkat ini.',
      });
    } catch {
      setFeedback({
        tone: 'err',
        text: 'Gagal mematikan notifikasi push.',
      });
    } finally {
      setBusy(null);
    }
  }

  async function handleTest() {
    if (busy) return;
    setBusy('test');
    setFeedback(null);
    try {
      const res = await fetch('/api/v1/push/test', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ href: testHref }),
      });
      const body = await res.json();
      if (!res.ok || !body?.success) {
        throw new Error(
          body?.error?.message ?? 'Gagal mengirim uji notifikasi.',
        );
      }
      const delivered = Number(body.data?.delivered ?? 0);
      const removed = Number(body.data?.removed ?? 0);
      if (delivered > 0) {
        setFeedback({
          tone: 'ok',
          text: `Uji notifikasi terkirim ke ${delivered} perangkat.`,
        });
      } else if (removed > 0) {
        setState((prev) => ({ ...prev, activeHere: false }));
        setFeedback({
          tone: 'err',
          text: 'Langganan lama kedaluwarsa dan sudah dibersihkan. Silakan aktifkan ulang.',
        });
      } else {
        setFeedback({
          tone: 'err',
          text: 'Server push tidak mengembalikan konfirmasi kirim. Coba aktifkan ulang.',
        });
      }
    } catch (error) {
      setFeedback({
        tone: 'err',
        text:
          error instanceof Error
            ? error.message
            : 'Gagal mengirim uji notifikasi.',
      });
    } finally {
      setBusy(null);
    }
  }

  return (
    <section
      className="panel push-card mb-4"
      aria-label="Pengaturan notifikasi push perangkat"
    >
      <div className="flex flex-col gap-3.5 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex min-w-0 flex-1 items-start gap-3">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#eaf6ee] text-[#08752a]">
            {state.activeHere ? (
              <BellRing size={19} aria-hidden="true" />
            ) : (
              <Bell size={19} aria-hidden="true" />
            )}
          </div>
          <div className="min-w-0 flex-1">
            <div className="flex flex-wrap items-center gap-2">
              <h2 className="text-sm font-semibold text-[#101719]">
                Notifikasi Push Perangkat
              </h2>
              {!state.loading && state.activeHere && (
                <span className="inline-flex items-center rounded-full bg-[#e3f7e8] px-2.5 py-0.5 text-xs font-semibold text-[#0b6b28]">
                  Aktif
                  {state.deviceCount > 0
                    ? ` · ${state.deviceCount} perangkat`
                    : ''}
                </span>
              )}
              {!state.loading && !state.activeHere && state.supported && (
                <span className="inline-flex items-center rounded-full bg-[#eef3f7] px-2.5 py-0.5 text-xs font-medium text-[#475868]">
                  Nonaktif di perangkat ini
                </span>
              )}
            </div>
            <p className="mt-1 text-xs leading-relaxed text-[#3b4a58]">
              {state.loading
                ? 'Memeriksa dukungan notifikasi push perangkat...'
                : state.iosNeedsInstall
                  ? 'Di iPhone/iPad, pasang AgriNara ke Layar Utama terlebih dahulu (Bagikan → Tambah ke Layar Utama) agar notifikasi push dapat diaktifkan.'
                  : !state.supported
                    ? 'Browser ini belum mendukung Web Push Notification.'
                    : !state.configured
                      ? 'Notifikasi push belum dikonfigurasi di server (kunci VAPID belum diisi).'
                      : state.permission === 'denied'
                        ? 'Izin notifikasi diblokir pada browser ini. Izinkan notifikasi di pengaturan situs lalu muat ulang halaman.'
                        : 'Terima pemberitahuan langsung di HP atau desktop saat kontrak, laporan kebun, persetujuan, atau voucher diperbarui.'}
            </p>
          </div>
        </div>

        {!state.loading &&
          state.supported &&
          state.configured &&
          !state.iosNeedsInstall && (
            <div className="flex flex-wrap items-center gap-2">
              {state.activeHere ? (
                <>
                  <button
                    type="button"
                    onClick={handleTest}
                    disabled={busy !== null}
                    className="inline-flex min-h-9 cursor-pointer items-center gap-1.5 rounded-full border border-[#bfe3c8] bg-[#edf9f0] px-3.5 py-1.5 text-xs font-semibold text-[#08752a] transition hover:bg-[#dff4e5] hover:no-underline disabled:opacity-60"
                  >
                    <Send size={13} aria-hidden="true" />
                    <span>
                      {busy === 'test' ? 'Mengirim...' : 'Kirim uji push'}
                    </span>
                  </button>
                  <button
                    type="button"
                    onClick={handleDisable}
                    disabled={busy !== null}
                    className="inline-flex min-h-9 cursor-pointer items-center gap-1.5 rounded-full border border-[#d0dce6] bg-white px-3.5 py-1.5 text-xs font-medium text-[#3b4a58] transition hover:bg-[#f4f7fa] hover:no-underline disabled:opacity-60"
                  >
                    <BellOff size={13} aria-hidden="true" />
                    <span>
                      {busy === 'disable' ? 'Mematikan...' : 'Matikan'}
                    </span>
                  </button>
                </>
              ) : (
                <button
                  type="button"
                  onClick={handleEnable}
                  disabled={busy !== null || state.permission === 'denied'}
                  className="inline-flex min-h-9 items-center gap-1.5 rounded-full bg-[#08a630] px-4 py-1.5 text-xs font-semibold text-white transition hover:bg-[#078e29] disabled:opacity-60 cursor-pointer"
                >
                  <BellRing size={14} aria-hidden="true" />
                  <span>
                    {busy === 'enable'
                      ? 'Mengaktifkan...'
                      : 'Aktifkan notifikasi push'}
                  </span>
                </button>
              )}
            </div>
          )}
      </div>

      {feedback && (
        <p
          role="status"
          className={
            feedback.tone === 'ok'
              ? 'mt-3 rounded-xl border border-[#c6ebd0] bg-[#effaf2] px-3 py-2 text-xs font-medium text-[#0b6b28]'
              : 'mt-3 rounded-xl border border-[#f5c7c7] bg-[#fff3f3] px-3 py-2 text-xs font-medium text-[#9f1d1d]'
          }
        >
          {feedback.text}
        </p>
      )}
    </section>
  );
}
