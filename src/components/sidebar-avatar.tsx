/* eslint-disable @next/next/no-img-element */
'use client';

import { useState, type ReactNode } from 'react';

export function SidebarAvatar({
  src,
  fallback,
}: {
  src: string | null | undefined;
  fallback: ReactNode;
}) {
  const [failedSrc, setFailedSrc] = useState<string | null>(null);
  const showImage = Boolean(src && failedSrc !== src);

  if (!showImage) return <>{fallback}</>;

  return (
    <img
      src={src!}
      alt=""
      onError={() => setFailedSrc(src ?? null)}
      className="h-full w-full object-cover"
    />
  );
}
