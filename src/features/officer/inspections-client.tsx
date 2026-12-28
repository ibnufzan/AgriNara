'use client';

import Link from 'next/link';
import { useState } from 'react';
import {
  CalendarDays,
  ChevronLeft,
  ChevronRight,
  MapPin,
} from 'lucide-react';
import { RiskBadge } from '@/features/officer/badges';

export type SerializedInspectionEvent = {
  id: string;
  kind: 'risk' | 'harvest';
  isoDate: string;
  dayNumber: string;
  shortMonth: string;
  fullDateLabel: string;
  title: string;
  subtitle: string;
  risk?: string;
  href: string;
};

const monthFmt = new Intl.DateTimeFormat('id-ID', {
  month: 'long',
  year: 'numeric',
  timeZone: 'Asia/Jakarta',
});

function dateKeyFromParts(year: number, month: number, day: number) {
  const m = String(month + 1).padStart(2, '0');
  const d = String(day).padStart(2, '0');
  return `${year}-${m}-${d}`;
}

export function OfficerInspectionsClient({
  events,
  initialYear,
  initialMonth,
  todayIso,
}: {
  events: SerializedInspectionEvent[];
  initialYear: number;
  initialMonth: number;
  todayIso: string;
}) {
  const [cursorYear, setCursorYear] = useState(initialYear);
  const [cursorMonth, setCursorMonth] = useState(initialMonth);
  const [selectedIso, setSelectedIso] = useState<string | null>(null);

  const monthLabel = monthFmt.format(new Date(cursorYear, cursorMonth, 15));
  const daysInMonth = new Date(cursorYear, cursorMonth + 1, 0).getDate();
  const firstDayOffset = (new Date(cursorYear, cursorMonth, 1).getDay() + 6) % 7;

  const eventDates = new Set(events.map((ev) => ev.isoDate));

  function shiftMonth(delta: number) {
    const next = new Date(cursorYear, cursorMonth + delta, 1);
    setCursorYear(next.getFullYear());
    setCursorMonth(next.getMonth());
    setSelectedIso(null);
  }

  const visibleEvents = selectedIso
    ? events.filter((ev) => ev.isoDate === selectedIso)
    : events;

  return (
    <div className="grid gap-4 lg:grid-cols-[minmax(300px,0.92fr)_minmax(0,1.25fr)] lg:items-start">
      <section className="panel mb-0!">
        <div className="flex items-center justify-between gap-2 border-b border-[#dce5f0] pb-3.5">
          <button
            type="button"
            onClick={() => shiftMonth(-1)}
            aria-label="Bulan sebelumnya"
            className="officer-icon-btn"
          >
            <ChevronLeft size={16} aria-hidden="true" />
          </button>
          <h2 className="capitalize">{monthLabel}</h2>
          <button
            type="button"
            onClick={() => shiftMonth(1)}
            aria-label="Bulan berikutnya"
            className="officer-icon-btn"
          >
            <ChevronRight size={16} aria-hidden="true" />
          </button>
        </div>

        <div className="mt-4 grid grid-cols-7 gap-1 text-center text-xs sm:gap-1.5">
          {['Sen', 'Sel', 'Rab', 'Kam', 'Jum', 'Sab', 'Min'].map((d) => (
            <div key={d} className="pb-1.5 font-semibold text-[#3b4a58]">
              {d}
            </div>
          ))}
          {Array.from({ length: firstDayOffset }, (_, i) => (
            <div key={`pad-${i}`} />
          ))}
          {Array.from({ length: daysInMonth }, (_, i) => {
            const day = i + 1;
            const iso = dateKeyFromParts(cursorYear, cursorMonth, day);
            const hasEvent = eventDates.has(iso);
            const isToday = iso === todayIso;
            const isSelected = selectedIso === iso;
            return (
              <button
                key={day}
                type="button"
                onClick={() =>
                  setSelectedIso((prev) => (prev === iso ? null : iso))
                }
                aria-pressed={isSelected}
                aria-label={`${day} ${monthLabel}${hasEvent ? ', ada jadwal inspeksi' : ''}`}
                className={
                  'mx-auto flex h-9 w-9 cursor-pointer items-center justify-center rounded-full text-xs font-semibold tabular-nums transition sm:h-10 sm:w-10 ' +
                  (isSelected
                    ? 'bg-[#033724] text-white ring-2 ring-[#28a141] ring-offset-1'
                    : hasEvent
                      ? 'bg-[#16a34a] font-bold text-white hover:bg-[#118c27]'
                      : isToday
                        ? 'border border-[#118c27] bg-[#def8e2] font-bold text-[#08752a]'
                        : 'text-[#101719] hover:bg-[#edf3ef]')
                }
              >
                {day}
              </button>
            );
          })}
        </div>

        <div className="mt-4 flex flex-wrap items-center justify-between gap-2 border-t border-[#edf2f7] pt-3 text-xs text-[#3b4a58]">
          <div className="flex flex-wrap items-center gap-3">
            <span className="inline-flex items-center gap-1.5">
              <span className="h-2.5 w-2.5 rounded-full bg-[#16a34a]" />
              <span>Terjadwal</span>
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="h-2.5 w-2.5 rounded-full border border-[#118c27] bg-[#def8e2]" />
              <span>Hari ini</span>
            </span>
          </div>
          {selectedIso && (
            <button
              type="button"
              onClick={() => setSelectedIso(null)}
              className="cursor-pointer font-semibold text-[#08752a] hover:underline"
            >
              Tampilkan semua
            </button>
          )}
        </div>
      </section>

      <section className="panel mb-0!">
        <div className="flex flex-wrap items-start justify-between gap-2">
          <div>
            <h2>Jadwal Mendatang</h2>
            <small className="mt-0.5 block text-[#3b4a58]">
              {selectedIso
                ? `Menampilkan agenda pada tanggal terpilih (${visibleEvents.length} jadwal).`
                : 'Disusun dari target panen kontrak aktif dan tindak lanjut laporan berisiko.'}
            </small>
          </div>
          <span className="rounded-full bg-[#edf3ef] px-3 py-1 text-xs font-semibold text-[#3b4a58] tabular-nums">
            {visibleEvents.length} jadwal
          </span>
        </div>

        {!visibleEvents.length ? (
          <div className="empty py-10!">
            <CalendarDays
              size={26}
              aria-hidden="true"
              className="text-[#08a630]"
            />
            <p className="font-medium text-[#101719]">
              {selectedIso
                ? 'Tidak ada agenda pada tanggal ini.'
                : 'Belum ada jadwal kunjungan lapangan.'}
            </p>
            <small className="text-[#3b4a58]">
              {selectedIso
                ? 'Pilih tanggal bertanda hijau di kalender atau tampilkan semua jadwal.'
                : 'Prioritas inspeksi akan muncul otomatis saat kontrak aktif atau laporan berisiko tercatat.'}
            </small>
          </div>
        ) : (
          <ul className="mt-4 flex flex-col gap-3">
            {visibleEvents.map((ev) => {
              const isRisk = ev.kind === 'risk';
              return (
                <li key={ev.id} className="min-w-0">
                  <Link
                    href={ev.href}
                    className={
                      'officer-item-link flex w-full min-w-0 flex-wrap items-center gap-3 overflow-hidden rounded-xl border p-3 transition sm:flex-nowrap sm:gap-3.5 sm:p-3.5 ' +
                      (isRisk
                        ? 'border-[#f6d5c5] bg-[#fff7f2] hover:border-[#efb99d]'
                        : 'border-[#dce5f0] bg-[#f8fbfd] hover:border-[#bfe4c8] hover:bg-[#edf9f0]')
                    }
                  >
                    <div
                      className={
                        'flex h-12 w-12 shrink-0 flex-col items-center justify-center rounded-xl text-center leading-tight sm:h-14 sm:w-14 ' +
                        (isRisk
                          ? 'bg-[#fee2e2] text-[#9e351c]'
                          : 'bg-[#def8e2] text-[#08752a]')
                      }
                    >
                      <strong className="text-base font-bold tabular-nums">
                        {ev.dayNumber}
                      </strong>
                      <span className="text-[11px] font-semibold uppercase">
                        {ev.shortMonth}
                      </span>
                    </div>

                    <div className="min-w-0 flex-1">
                      <div className="text-[11.5px] font-semibold text-[#08752a]">
                        {ev.fullDateLabel}
                      </div>
                      <strong className="mt-0.5 block truncate text-sm text-[#101719]">
                        {ev.title}
                      </strong>
                      <div className="mt-1 flex min-w-0 items-start gap-1.5 text-xs leading-snug text-[#3b4a58]">
                        <MapPin
                          size={13}
                          aria-hidden="true"
                          className="mt-0.5 shrink-0 text-[#08752a]"
                        />
                        <span className="min-w-0 line-clamp-2 break-words">
                          {ev.subtitle}
                        </span>
                      </div>
                    </div>

                    <div className="flex shrink-0 items-center gap-2">
                      {ev.risk ? (
                        <RiskBadge risk={ev.risk} />
                      ) : (
                        <span className="rounded-full bg-[#def8e2] px-2.5 py-0.5 text-xs font-semibold text-[#08752a]">
                          Terjadwal
                        </span>
                      )}
                      <ChevronRight
                        size={16}
                        aria-hidden="true"
                        className="text-[#3b4a58]"
                      />
                    </div>
                  </Link>
                </li>
              );
            })}
          </ul>
        )}
      </section>
    </div>
  );
}
