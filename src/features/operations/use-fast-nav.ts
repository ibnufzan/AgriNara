'use client';

import { useRouter } from 'next/navigation';
import { useCallback, useRef, useState } from 'react';

const WARM_TTL_MS = 35_000;

export function useFastNav(pathname: string, _hrefs: string[]) {
  void _hrefs;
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
      router.prefetch(href);
    },
    [pathname, router],
  );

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
