'use client';

import { useState } from 'react';

export type OrderTrendRange = '7d' | '4w' | '3m';

export type OrderTrendSeries = {
  subtitle: string;
  labels: string[];
  values: number[];
  maxY: number;
  doneCount: number;
  procCount: number;
  waitCount: number;
  totalCount: number;
  segs: [number, number, number];
};

function buildSmoothPath(points: Array<{ x: number; y: number }>) {
  if (points.length < 2) return '';
  let d = `M ${points[0].x} ${points[0].y}`;
  for (let i = 0; i < points.length - 1; i++) {
    const p0 = points[i];
    const p1 = points[i + 1];
    const cx = (p0.x + p1.x) / 2;
    d += ` C ${cx} ${p0.y}, ${cx} ${p1.y}, ${p1.x} ${p1.y}`;
  }
  return d;
}

const RANGE_OPTIONS: Array<{ key: OrderTrendRange; label: string }> = [
  { key: '7d', label: '7 Hari' },
  { key: '4w', label: '4 Minggu' },
  { key: '3m', label: '3 Bulan' },
];

export function SupplierOrderTrendCard({
  series,
}: {
  series: Record<OrderTrendRange, OrderTrendSeries>;
}) {
  const [range, setRange] = useState<OrderTrendRange>('4w');
  const cur = series[range];

  const W = 440;
  const H = 165;
  const padL = 38;
  const padR = 16;
  const padT = 14;
  const padB = 28;
  const plotW = W - padL - padR;
  const plotH = H - padT - padB;

  const pts = cur.values.map((v, i) => ({
    x:
      padL +
      (cur.values.length === 1
        ? plotW / 2
        : (i / (cur.values.length - 1)) * plotW),
    y: padT + plotH - (v / cur.maxY) * plotH,
    v,
    label: cur.labels[i] ?? '',
  }));

  const linePath = buildSmoothPath(pts);
  const areaPath =
    pts.length >= 2
      ? `${linePath} L ${pts[pts.length - 1].x} ${padT + plotH} L ${pts[0].x} ${padT + plotH} Z`
      : '';

  // Semi-circle gauge (radius 58, half circumference = PI * 58)
  const halfC = Math.PI * 58;
  const seg1 = cur.totalCount > 0 ? (cur.segs[0] / 100) * halfC : 0;
  const seg2 = cur.totalCount > 0 ? (cur.segs[1] / 100) * halfC : 0;
  const seg3 = cur.totalCount > 0 ? (cur.segs[2] / 100) * halfC : 0;

  return (
    <section className="panel">
      <div className="flex flex-wrap items-start justify-between gap-2.5">
        <div>
          <h2>Tren Pesanan</h2>
          <p className="mt-0.5 text-xs text-[#3b4a58]">{cur.subtitle}</p>
        </div>
        <div
          className="supplier-range-pills"
          role="group"
          aria-label="Pilih rentang waktu tren pesanan"
        >
          {RANGE_OPTIONS.map((opt) => (
            <button
              key={opt.key}
              type="button"
              className="supplier-range-pill"
              aria-pressed={range === opt.key}
              onClick={() => setRange(opt.key)}
            >
              {opt.label}
            </button>
          ))}
        </div>
      </div>

      <div className="mt-3.5">
        {cur.totalCount === 0 ? (
          <div className="rounded-xl border border-[#dce5f0] bg-[#f4f8fb] p-5 text-sm text-[#3b4a58]">
            Belum ada pesanan masuk pada rentang waktu ini. Grafik tren akan
            muncul otomatis setelah pesanan tercatat.
          </div>
        ) : (
          <svg
            viewBox={`0 0 ${W} ${H}`}
            width="100%"
            role="img"
            aria-label="Grafik area tren jumlah pesanan"
          >
            <defs>
              <linearGradient
                id="supplierOrderTrendAreaGrad"
                x1="0"
                y1="0"
                x2="0"
                y2="1"
              >
                <stop offset="0%" stopColor="#28a141" stopOpacity="0.32" />
                <stop offset="100%" stopColor="#28a141" stopOpacity="0.02" />
              </linearGradient>
            </defs>
            {[0, 0.25, 0.5, 0.75, 1].map((frac) => {
              const y = padT + plotH - frac * plotH;
              const lbl = Math.round(cur.maxY * frac);
              return (
                <g key={frac}>
                  <line
                    x1={padL}
                    y1={y}
                    x2={W - padR}
                    y2={y}
                    stroke="#e6eef5"
                    strokeWidth="1"
                  />
                  <text
                    x={padL - 8}
                    y={y + 3.5}
                    textAnchor="end"
                    fontSize="10"
                    fill="#64748b"
                  >
                    {lbl}
                  </text>
                </g>
              );
            })}
            <path d={areaPath} fill="url(#supplierOrderTrendAreaGrad)" />
            <path
              d={linePath}
              fill="none"
              stroke="#118c27"
              strokeWidth="2.6"
              strokeLinecap="round"
            />
            {pts.map((p) => (
              <g key={p.label}>
                <circle
                  cx={p.x}
                  cy={p.y}
                  r="4.5"
                  fill="#ffffff"
                  stroke="#118c27"
                  strokeWidth="2.5"
                >
                  <title>
                    {p.label}: {p.v} pesanan
                  </title>
                </circle>
                <text
                  x={p.x}
                  y={H - 6}
                  textAnchor="middle"
                  fontSize="11"
                  fontWeight="600"
                  fill="#3b4a58"
                >
                  {p.label}
                </text>
              </g>
            ))}
          </svg>
        )}
      </div>

      {/* Semi-Circle Gauge composition */}
      <div className="mt-3.5 flex flex-wrap items-center justify-between gap-4 border-t border-[#dce5f0] pt-3.5">
        <div className="flex items-center gap-3.5">
          <svg
            width="152"
            height="88"
            viewBox="0 0 152 88"
            role="img"
            aria-label="Diagram setengah lingkaran komposisi status pesanan"
          >
            <path
              d="M 18 76 A 58 58 0 0 1 134 76"
              fill="none"
              stroke="#e6eef5"
              strokeWidth="14"
              strokeLinecap="round"
            />
            {seg1 > 0 && (
              <path
                d="M 18 76 A 58 58 0 0 1 134 76"
                fill="none"
                stroke="#16a34a"
                strokeWidth="14"
                strokeDasharray={`${seg1} 400`}
                strokeDashoffset="0"
              />
            )}
            {seg2 > 0 && (
              <path
                d="M 18 76 A 58 58 0 0 1 134 76"
                fill="none"
                stroke="#007bcf"
                strokeWidth="14"
                strokeDasharray={`${seg2} 400`}
                strokeDashoffset={-seg1}
              />
            )}
            {seg3 > 0 && (
              <path
                d="M 18 76 A 58 58 0 0 1 134 76"
                fill="none"
                stroke="#cf8100"
                strokeWidth="14"
                strokeDasharray={`${seg3} 400`}
                strokeDashoffset={-(seg1 + seg2)}
              />
            )}
            <text
              x="76"
              y="61"
              textAnchor="middle"
              fontSize="12"
              fontWeight="700"
              fill="#101719"
            >
              {cur.totalCount} Pesanan
            </text>
            <text
              x="76"
              y="76"
              textAnchor="middle"
              fontSize="10"
              fontWeight="600"
              fill="#3b4a58"
            >
              Total Periode
            </text>
          </svg>
        </div>

        <div className="grid min-w-[210px] flex-1 gap-2 text-xs">
          <div className="flex items-center justify-between gap-2">
            <span className="inline-flex items-center gap-2 text-[#3b4a58]">
              <span
                className="h-2.5 w-2.5 rounded-full bg-[#16a34a]"
                aria-hidden="true"
              />
              Selesai ({cur.segs[0]}%)
            </span>
            <strong className="text-[#101719] tabular-nums">
              {cur.doneCount} pesanan
            </strong>
          </div>
          <div className="flex items-center justify-between gap-2">
            <span className="inline-flex items-center gap-2 text-[#3b4a58]">
              <span
                className="h-2.5 w-2.5 rounded-full bg-[#007bcf]"
                aria-hidden="true"
              />
              Diproses &amp; Siap ({cur.segs[1]}%)
            </span>
            <strong className="text-[#101719] tabular-nums">
              {cur.procCount} pesanan
            </strong>
          </div>
          <div className="flex items-center justify-between gap-2">
            <span className="inline-flex items-center gap-2 text-[#3b4a58]">
              <span
                className="h-2.5 w-2.5 rounded-full bg-[#cf8100]"
                aria-hidden="true"
              />
              Menunggu ({cur.segs[2]}%)
            </span>
            <strong className="text-[#101719] tabular-nums">
              {cur.waitCount} pesanan
            </strong>
          </div>
        </div>
      </div>
    </section>
  );
}
