'use client';

import 'leaflet/dist/leaflet.css';
import { useEffect, useRef, useState } from 'react';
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

type BasemapMode = 'street' | 'satellite';

const TILE_LAYERS: Record<
  BasemapMode,
  { url: string; attribution: string; fallbackUrl?: string }
> = {
  street: {
    url: 'https://tile.openstreetmap.org/{z}/{x}/{y}.png',
    fallbackUrl:
      'https://{s}.basemaps.cartocdn.com/rastertiles/voyager/{z}/{x}/{y}{r}.png',
    attribution:
      '&copy; <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener noreferrer">OpenStreetMap</a>',
  },
  satellite: {
    url: 'https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}',
    attribution: 'Tiles &copy; Esri &mdash; OpenStreetMap',
  },
};

function escapeHtml(text: string) {
  return text
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#39;');
}

function isMapAlive(map: L.Map | null): map is L.Map {
  if (!map) return false;
  const internal = map as L.Map & {
    _mapPane?: HTMLElement;
    _loaded?: boolean;
  };
  const el = map.getContainer();
  return Boolean(internal._loaded && internal._mapPane && el?.isConnected);
}

export function PartnershipMap({
  farms,
  selectedId,
  onSelect,
  heightClass = 'h-[320px]',
  compact = false,
  defaultBasemap = 'street',
}: {
  farms: MapFarmMarker[];
  selectedId?: string | null;
  onSelect?: (farmId: string) => void;
  heightClass?: string;
  compact?: boolean;
  defaultBasemap?: BasemapMode;
}) {
  const [basemap, setBasemap] = useState<BasemapMode>(defaultBasemap);
  const containerRef = useRef<HTMLDivElement>(null);
  const mapRef = useRef<L.Map | null>(null);
  const layerRef = useRef<L.LayerGroup | null>(null);
  const tileLayerRef = useRef<L.TileLayer | null>(null);
  const leafletRef = useRef<typeof L | null>(null);
  const onSelectRef = useRef(onSelect);

  useEffect(() => {
    onSelectRef.current = onSelect;
  }, [onSelect]);

  function mountTileLayer(
    Leaflet: typeof L,
    map: L.Map,
    mode: BasemapMode,
  ) {
    if (tileLayerRef.current) {
      map.removeLayer(tileLayerRef.current);
      tileLayerRef.current = null;
    }
    const spec = TILE_LAYERS[mode];
    let switchedToFallback = false;
    const tileLayer = Leaflet.tileLayer(spec.url, {
      maxZoom: 19,
      attribution: spec.attribution,
    });

    if (spec.fallbackUrl) {
      const fallbackUrl = spec.fallbackUrl;
      tileLayer.on('tileerror', () => {
        if (switchedToFallback || !isMapAlive(mapRef.current)) return;
        switchedToFallback = true;
        tileLayer.setUrl(fallbackUrl);
      });
    }

    tileLayer.addTo(map);
    tileLayerRef.current = tileLayer;
  }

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

    if (!isMapAlive(map)) return;

    if (currentId && !fitAll) {
      const target = items.find((item) => item.id === currentId);
      if (target) {
        map.stop();
        map.flyTo(
          [target.latitude, target.longitude],
          Math.max(map.getZoom(), 13),
          { duration: 0.45 },
        );
        return;
      }
    }

    if (bounds.length === 1) {
      map.setView(bounds[0], 13, { animate: false });
    } else if (bounds.length > 1) {
      map.fitBounds(bounds, {
        padding: [36, 36],
        maxZoom: 14,
        animate: false,
      });
    }
  }

  useEffect(() => {
    let active = true;
    let resizeObserver: ResizeObserver | null = null;
    const container = containerRef.current;
    if (!container) return;

    import('leaflet').then((mod) => {
      if (!active || !container || !container.isConnected || mapRef.current) {
        return;
      }
      const Leaflet = mod.default;
      leafletRef.current = Leaflet;

      const defaultCenter: [number, number] = farms.length
        ? [farms[0].latitude, farms[0].longitude]
        : [-6.58, 106.72];

      const map = Leaflet.map(container, {
        center: defaultCenter,
        zoom: farms.length ? 12 : 8,
        zoomControl: false,
        scrollWheelZoom: !compact,
        zoomAnimation: false,
        fadeAnimation: false,
      });

      Leaflet.control.zoom({ position: 'bottomright' }).addTo(map);
      mountTileLayer(Leaflet, map, basemap);

      const group = Leaflet.layerGroup().addTo(map);
      mapRef.current = map;
      layerRef.current = group;

      renderMarkers(Leaflet, map, group, farms, selectedId ?? null, true);

      if (typeof ResizeObserver !== 'undefined') {
        resizeObserver = new ResizeObserver(() => {
          if (!active || mapRef.current !== map || !isMapAlive(map)) return;
          try {
            map.invalidateSize({ animate: false, pan: false });
          } catch {
            // Ignore resize callbacks racing with unmount.
          }
        });
        resizeObserver.observe(container);
      }
    });

    return () => {
      active = false;
      resizeObserver?.disconnect();
      resizeObserver = null;
      const map = mapRef.current;
      mapRef.current = null;
      layerRef.current = null;
      tileLayerRef.current = null;
      if (map) {
        try {
          map.stop();
          map.off();
          map.remove();
        } catch {
          // Ignore teardown races if DOM node was already detached.
        }
      }
    };
    // Map instance mounts once; tile/marker updates run in dedicated effects.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    const Leaflet = leafletRef.current;
    const map = mapRef.current;
    if (!Leaflet || !isMapAlive(map)) return;
    mountTileLayer(Leaflet, map, basemap);
  }, [basemap]);

  useEffect(() => {
    const Leaflet = leafletRef.current;
    const map = mapRef.current;
    const group = layerRef.current;
    if (!Leaflet || !isMapAlive(map) || !group) return;
    renderMarkers(Leaflet, map, group, farms, selectedId ?? null, !selectedId);
  }, [farms, selectedId]);

  return (
    <div
      className={`relative isolate z-0 overflow-hidden rounded-xl border border-[#cce3d1] ${heightClass}`}
    >
      <div
        ref={containerRef}
        className="h-full w-full"
        aria-label="Peta interaktif OpenStreetMap lokasi lahan kemitraan"
      />
      <div
        className="absolute left-2.5 top-2.5 z-[500] inline-flex rounded-lg border border-[#dce5f0] bg-white/95 p-0.5 shadow-xs"
        role="group"
        aria-label="Pilih tampilan peta"
      >
        <button
          type="button"
          onClick={() => setBasemap('street')}
          aria-pressed={basemap === 'street'}
          className={
            'min-h-[28px] cursor-pointer rounded-md px-2.5 text-[11px] font-semibold ' +
            (basemap === 'street'
              ? 'bg-[#118c27] text-white'
              : 'text-[#3b4a58] hover:bg-[#edf9f0]')
          }
        >
          Peta
        </button>
        <button
          type="button"
          onClick={() => setBasemap('satellite')}
          aria-pressed={basemap === 'satellite'}
          className={
            'min-h-[28px] cursor-pointer rounded-md px-2.5 text-[11px] font-semibold ' +
            (basemap === 'satellite'
              ? 'bg-[#118c27] text-white'
              : 'text-[#3b4a58] hover:bg-[#edf9f0]')
          }
        >
          Satelit
        </button>
      </div>
    </div>
  );
}
