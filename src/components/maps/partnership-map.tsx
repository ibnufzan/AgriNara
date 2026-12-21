'use client';

import 'leaflet/dist/leaflet.css';
import { useEffect, useRef } from 'react';
import type L from 'leaflet';

export type MapFarmMarker = {
  id: string;
  name: string;
  latitude: number;
  longitude: number;
  subtitle?: string;
  badge?: string;
  href?: string;
};

function escapeHtml(text: string) {
  return text
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#39;');
}

export function PartnershipMap({
  farms,
  selectedId,
  onSelect,
  heightClass = 'h-[320px]',
  compact = false,
}: {
  farms: MapFarmMarker[];
  selectedId?: string | null;
  onSelect?: (farmId: string) => void;
  heightClass?: string;
  compact?: boolean;
}) {
  const containerRef = useRef<HTMLDivElement>(null);
  const mapRef = useRef<L.Map | null>(null);
  const layerRef = useRef<L.LayerGroup | null>(null);
  const leafletRef = useRef<typeof L | null>(null);
  const onSelectRef = useRef(onSelect);

  useEffect(() => {
    onSelectRef.current = onSelect;
  }, [onSelect]);

  useEffect(() => {
    let active = true;
    const container = containerRef.current;
    if (!container) return;

    import('leaflet').then((mod) => {
      if (!active || !container || mapRef.current) return;
      const Leaflet = mod.default;
      leafletRef.current = Leaflet;

      const defaultCenter: [number, number] = farms.length
        ? [farms[0].latitude, farms[0].longitude]
        : [-7.0051, 110.4381];

      const map = Leaflet.map(container, {
        center: defaultCenter,
        zoom: farms.length ? 12 : 8,
        zoomControl: false,
        scrollWheelZoom: !compact,
      });

      Leaflet.control.zoom({ position: 'bottomright' }).addTo(map);

      Leaflet.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', {
        maxZoom: 19,
        attribution:
          '&copy; <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener noreferrer">OpenStreetMap</a>',
      }).addTo(map);

      const group = Leaflet.layerGroup().addTo(map);
      mapRef.current = map;
      layerRef.current = group;

      renderMarkers(Leaflet, map, group, farms, selectedId ?? null, true);
    });

    return () => {
      active = false;
      if (mapRef.current) {
        mapRef.current.remove();
        mapRef.current = null;
        layerRef.current = null;
      }
    };
    // Map instance mounts once; marker updates are handled in the second effect.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  function renderMarkers(
    Leaflet: typeof L,
    map: L.Map,
    group: L.LayerGroup,
    items: MapFarmMarker[],
    currentId: string | null,
    fitAll: boolean,
  ) {
    group.clearLayers();
    if (!items.length) return;

    const bounds: [number, number][] = [];

    for (const farm of items) {
      if (!Number.isFinite(farm.latitude) || !Number.isFinite(farm.longitude)) {
        continue;
      }
      const isSelected = currentId === farm.id;
      bounds.push([farm.latitude, farm.longitude]);

      const icon = Leaflet.divIcon({
        className: 'agrinara-leaflet-pin-wrap',
        html: `<span style="
          display:flex;align-items:center;justify-content:center;
          width:${isSelected ? 34 : 28}px;height:${isSelected ? 34 : 28}px;
          border-radius:999px;
          border:2.5px solid ${isSelected ? '#ffffff' : '#118c27'};
          background:${isSelected ? '#118c27' : '#ffffff'};
          color:${isSelected ? '#ffffff' : '#08752a'};
          box-shadow:0 4px 10px rgba(4,45,29,0.32);
          font-weight:700;font-size:13px;
        ">●</span>`,
        iconSize: [isSelected ? 34 : 28, isSelected ? 34 : 28],
        iconAnchor: [isSelected ? 17 : 14, isSelected ? 17 : 14],
        popupAnchor: [0, -16],
      });

      const marker = Leaflet.marker([farm.latitude, farm.longitude], {
        icon,
        title: farm.name,
      });

      const popupLines = [
        `<strong style="color:#101719;font-size:13px;">${escapeHtml(farm.name)}</strong>`,
        farm.subtitle
          ? `<div style="color:#3b4a58;font-size:11.5px;margin-top:2px;">${escapeHtml(farm.subtitle)}</div>`
          : '',
        farm.badge
          ? `<div style="display:inline-block;margin-top:5px;padding:2px 8px;border-radius:999px;background:#def8e2;color:#08752a;font-size:11px;font-weight:600;">${escapeHtml(farm.badge)}</div>`
          : '',
        farm.href
          ? `<div style="margin-top:6px;"><a href="${escapeHtml(farm.href)}" style="color:#08752a;font-weight:600;font-size:11.5px;text-decoration:underline;">Buka detail lahan →</a></div>`
          : '',
      ].join('');

      marker.bindPopup(popupLines);
      marker.on('click', () => {
        onSelectRef.current?.(farm.id);
      });
      marker.addTo(group);
    }

    if (currentId && !fitAll) {
      const target = items.find((item) => item.id === currentId);
      if (target) {
        map.flyTo([target.latitude, target.longitude], Math.max(map.getZoom(), 13), {
          duration: 0.5,
        });
        return;
      }
    }

    if (bounds.length === 1) {
      map.setView(bounds[0], 13);
    } else if (bounds.length > 1) {
      map.fitBounds(bounds, { padding: [36, 36], maxZoom: 14 });
    }
  }

  useEffect(() => {
    const Leaflet = leafletRef.current;
    const map = mapRef.current;
    const group = layerRef.current;
    if (!Leaflet || !map || !group) return;
    renderMarkers(Leaflet, map, group, farms, selectedId ?? null, !selectedId);
  }, [farms, selectedId]);

  return (
    <div
      ref={containerRef}
      className={`relative z-0 w-full overflow-hidden rounded-xl border border-[#cce3d1] bg-[#edf5ef] ${heightClass}`}
      aria-label="Peta interaktif OpenStreetMap lokasi lahan kemitraan"
    />
  );
}
