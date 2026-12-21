'use client';

import { useRouter } from 'next/navigation';
import { useCallback, useEffect, useRef, useState } from 'react';

export function useFastNav(pathname: string, hrefs: string[]) {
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

  const hrefKey = hrefs.join('|');
  useEffect(() => {
    const targets = hrefKey.split('|').filter((href) => href && href !== pathname);
    const timers: ReturnType<typeof setTimeout>[] = [];
    targets.forEach((href, index) => {
      const timer = setTimeout(
        () => {
          if (!warmedRef.current.has(href)) {
            warmedRef.current.add(href);
            router.prefetch(href);
          }
        },
        350 + index * 180,
      );
      timers.push(timer);
    });
    return () => {
      for (const timer of timers) clearTimeout(timer);
    };
  }, [hrefKey, pathname, router]);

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
