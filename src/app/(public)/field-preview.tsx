'use client';
import { useState } from 'react';
import { ChevronLeft, ChevronRight, MapPin, Leaf } from 'lucide-react';

const farms = [
  {
    area: 'Kebun Cisarua',
    crop: 'Cabai merah',
    phase: 'Vegetatif',
    day: 28,
    duration: 100,
  },
  {
    area: 'Kebun Lembang',
    crop: 'Cabai merah',
    phase: 'Pembungaan',
    day: 46,
    duration: 105,
  },
  {
    area: 'Kebun Pangalengan',
    crop: 'Cabai merah',
    phase: 'Panen',
    day: 92,
    duration: 110,
  },
];

export function FieldPreview() {
  const [index, setIndex] = useState(0);
  const farm = farms[index];
  return (
    <aside className="sample" aria-label="Contoh data monitoring kebun">
      <div className="field-pin" aria-hidden>
        <MapPin size={22} />
      </div>
      <div className="glass">
        <div className="flex justify-between items-center gap-3">
          <span className="flex gap-2 items-center text-xs">
            <Leaf size={16} /> Simulasi kebun
          </span>
          <div className="flex gap-1">
            <button
              aria-label="Kebun sebelumnya"
              onClick={() =>
                setIndex((index + farms.length - 1) % farms.length)
              }
            >
              <ChevronLeft size={17} />
            </button>
            <button
              aria-label="Kebun berikutnya"
              onClick={() => setIndex((index + 1) % farms.length)}
            >
              <ChevronRight size={17} />
            </button>
          </div>
        </div>
        <div aria-live="polite">
          <p className="text-xl font-medium tracking-tight mt-2">{farm.area}</p>
          <p className="text-sm text-white/85">
            {farm.crop} · {farm.phase}
          </p>
          <div className="flex gap-4 items-center mt-4 text-xs">
            <div className="grow bg-white/25 rounded-full">
              <div
                className="growth"
                style={{ width: (100 * farm.day) / farm.duration + '%' }}
              />
            </div>
            Hari {farm.day} dari {farm.duration}
          </div>
        </div>
      </div>
    </aside>
  );
}
