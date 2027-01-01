'use client';

import { useRouter } from 'next/navigation';
import { useCallback, useEffect, useRef, useState } from 'react';

const WARM_TTL_MS = 35_000;
const LOW_PRIORITY_SEGMENTS = ['/help', '/profile', '/activity', '/history'];

export function useFastNav(pathname: string, hrefs: string[]) {
  const router = useRouter();
  const warmedRef = useRef<Map<string, number>>(new Map());
  const [pending, setPending] = useState<{
    from: string;
    target: string;
  } | null>(null);

  const warm = useCallback(
    (href: string) => {
      if (href === pathname) return;
      const now = Date.now();
      const lastWarmed = warmedRef.current.get(href);
      if (lastWarmed !== undefined && now - lastWarmed < WARM_TTL_MS) return;
      warmedRef.current.set(href, now);
      router.prefetch(href, { kind: 'full' });
    },
    [pathname, router],
  );

  const hrefKey = hrefs.join('|');
  useEffect(() => {
    const targets = hrefKey
      .split('|')
      .filter(
        (href) =>
          href &&
          href !== pathname &&
          !LOW_PRIORITY_SEGMENTS.some((seg) => href.endsWith(seg)),
      )
      .slice(0, 6);
    if (!targets.length) return;

    const timers: number[] = [];
    targets.forEach((href, index) => {
      const id = window.setTimeout(() => {
        warm(href);
      }, 280 + index * 180);
      timers.push(id);
    });
    return () => {
      for (const id of timers) window.clearTimeout(id);
    };
  }, [hrefKey, pathname, warm]);

  const activePath =
    pending && pending.from === pathname ? pending.target : pathname;

  const isActive = useCallback(
    (href: string, exact?: boolean) =>
      exact
        ? activePath === href
        : activePath === href || activePath.startsWith(href + '/'),
    [activePath],
  );

  const markNavigating = useCallback(
    (href: string) => {
      if (href !== pathname) {
        setPending({ from: pathname, target: href });
      }
    },
    [pathname],
  );

  return { warm, isActive, markNavigating };
}
