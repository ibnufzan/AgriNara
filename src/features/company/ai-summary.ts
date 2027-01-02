export type ParsedInsight = {
  title: string;
  body: string;
};

function humanizeText(raw: string): string {
  return raw
    .replace(/\bmasih\s+SUBMITTED\s*\(belum\s+VERIFIED\)/gi, 'belum diperiksa petugas lapangan')
    .replace(/\bstatus(?:nya)?\s+SUBMITTED\b/gi, 'menunggu pemeriksaan petugas')
    .replace(/\bbelum\s+VERIFIED\b/gi, 'belum diverifikasi petugas')
    .replace(/\bSUBMITTED\b/g, 'menunggu pemeriksaan petugas')
    .replace(/\bVERIFIED\b/g, 'sudah terverifikasi')
    .replace(/\bberstatus\s+ACTIVE\b/gi, 'masih aktif')
    .replace(/\bACTIVE\b/g, 'aktif')
    .replace(/\bWAITING_APPROVAL\b/g, 'menunggu persetujuan')
    .replace(/\bgaris lurus\s*\(Haversine\)/gi, 'jarak perkiraan')
    .replace(/\s*\(Haversine\)/gi, '')
    .replace(/\bHaversine\b/gi, 'jarak perkiraan')
    .replace(/\bsesuai aturan platform\b/gi, 'hingga pemeriksaan selesai')
    .replace(/\bDraft pengadaan\b/g, 'Usulan pengadaan')
    .replace(/\bdraft pengadaan\b/g, 'usulan pengadaan')
    .replace(/\s{2,}/g, ' ')
    .trim();
}

function fallbackTitle(status: string, body: string): string {
  const lower = body.toLowerCase();

  const itemMatch = body.match(
    /(?:usulan|rencana)\s+pengadaan\s+([^.,;]{4,55}?)(?:\s+di\s+|\s+senilai\s+|\s+telah\s+|[.,;]|$)/i,
  );
  if (itemMatch?.[1]) {
    const label = itemMatch[1].trim();
    return `Usulan ${label.charAt(0).toUpperCase()}${label.slice(1)}`;
  }

  if (
    lower.includes('belum diperiksa petugas') ||
    lower.includes('belum diverifikasi') ||
    lower.includes('menunggu pemeriksaan')
  ) {
    return 'Menunggu Pemeriksaan Petugas';
  }

  if (lower.includes('hujan lebat') || lower.includes('genangan')) {
    return 'Peringatan Cuaca & Kondisi Kebun';
  }

  if (lower.includes('stok') && (lower.includes('tidak') || lower.includes('kosong'))) {
    return 'Stok Kios Belum Mencukupi';
  }

  if (status === 'WAITING_APPROVAL') return 'Usulan Pengadaan Siap Ditinjau';
  if (status === 'FAILED') return 'Analisis Perlu Diperiksa';
  if (status === 'RUNNING') return 'Sedang Menganalisis Kebun';
  return 'Ringkasan Analisis Kebun';
}

export function parseInsightSummary(
  rawSummary: string | null | undefined,
  status: string,
): ParsedInsight {
  const source = (rawSummary ?? '').trim();
  if (!source) {
    return {
      title: fallbackTitle(status, ''),
      body: 'Belum ada penjelasan tambahan dari hasil analisis.',
    };
  }

  const lines = source
    .split(/\r?\n+/)
    .map((line) => line.replace(/^(judul|penjelasan|ringkasan)\s*:\s*/i, '').trim())
    .filter(Boolean);

  if (lines.length >= 2) {
    const title = humanizeText(lines[0]).replace(/[.]+$/, '');
    const body = humanizeText(lines.slice(1).join(' '));
    return {
      title: title || fallbackTitle(status, body),
      body,
    };
  }

  const humanized = humanizeText(lines[0] ?? source);
  return {
    title: fallbackTitle(status, humanized),
    body: humanized,
  };
}
