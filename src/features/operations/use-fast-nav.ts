'use client';

import { useRouter } from 'next/navigation';
import { useCallback, useRef, useState } from 'react';

export function useFastNav(pathname: string, _hrefs: string[]) {
  void _hrefs;
  const router = useRouter();
  const warmedRef = useRef<Set<string>>(new Set());
  const [pending, setPending] = useState<{
    from: string;
    target: string;
  } | null>(null);

  const warm = useCallback(
    (href: string) => {
      if (href === pathname || warmedRef.current.has(href)) return;
      warmedRef.current.add(href);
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
