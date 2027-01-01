import React, { useEffect, useRef, useState } from 'react';
import { Box } from '@chakra-ui/react';
import { useNavigate } from 'react-router-dom';
import 'leaflet/dist/leaflet.css';
import { useLanguage } from '../i18n/LanguageContext';

function createPinIcon(L, isActive) {
  const fill = isActive ? '#1B4FD8' : '#0F213D';
  const size = isActive ? 30 : 24;
  return L.divIcon({
    className: 'garagefy-map-pin',
    html: `<div style="width:${size}px;height:${size}px;border-radius:9999px;background:${fill};border:2.5px solid #ffffff;box-shadow:0 3px 10px rgba(15,33,61,0.32);display:flex;align-items:center;justify-content:center;">
      <div style="width:7px;height:7px;border-radius:9999px;background:#ffffff;"></div>
    </div>`,
    iconSize: [size, size],
    iconAnchor: [size / 2, size / 2],
    popupAnchor: [0, -size / 2],
  });
}

function escapeHtml(str = '') {
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

const GarageMap = ({
  garages = [],
  focusedSlug = null,
  height = { base: '300px', md: '420px' },
  singleZoom = 13,
}) => {
  const mapElRef = useRef(null);
  const mapInstanceRef = useRef(null);
  const layerGroupRef = useRef(null);
  const leafletRef = useRef(null);
  const [mapReady, setMapReady] = useState(false);
  const navigate = useNavigate();
  const { t } = useLanguage();

  useEffect(() => {
    if (!mapElRef.current || mapInstanceRef.current) return undefined;
    let cancelled = false;

    import('leaflet').then((mod) => {
      if (cancelled || !mapElRef.current || mapInstanceRef.current) return;
      const L = mod.default || mod;
      leafletRef.current = L;

      const map = L.map(mapElRef.current, {
        center: [49.68, 6.14],
        zoom: 9,
        scrollWheelZoom: false,
      });

      L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', {
        attribution: '&copy; OpenStreetMap contributors',
        maxZoom: 19,
      }).addTo(map);

      layerGroupRef.current = L.layerGroup().addTo(map);
      mapInstanceRef.current = map;
      setMapReady(true);
    });

    return () => {
      cancelled = true;
      if (mapInstanceRef.current) {
        mapInstanceRef.current.remove();
        mapInstanceRef.current = null;
        layerGroupRef.current = null;
        setMapReady(false);
      }
    };
  }, []);

  useEffect(() => {
    const map = mapInstanceRef.current;
    const group = layerGroupRef.current;
    const L = leafletRef.current;
    if (!mapReady || !map || !group || !L) return;

    group.clearLayers();
    const valid = garages.filter(
      (g) => typeof g.lat === 'number' && typeof g.lng === 'number'
    );
    if (valid.length === 0) return;

    const bounds = [];
    valid.forEach((g) => {
      const isActive = focusedSlug && g.slug === focusedSlug;
      const marker = L.marker([g.lat, g.lng], {
        icon: createPinIcon(L, isActive),
        zIndexOffset: isActive ? 500 : 0,
      });

      const container = document.createElement('div');
      container.innerHTML = `
        <div style="min-width:190px;font-family:'DM Sans',sans-serif;">
          <div style="font-size:11px;font-weight:700;color:#0E8A5F;text-transform:uppercase;letter-spacing:0.03em;margin-bottom:3px;">
            ${escapeHtml(g.country)} · ${escapeHtml(g.town)}
          </div>
          <div style="font-size:14px;font-weight:700;color:#0F213D;margin-bottom:4px;line-height:1.25;">
            ${escapeHtml(g.name)}
          </div>
          <div style="font-size:12px;color:#42526B;margin-bottom:10px;line-height:1.35;">
            ${escapeHtml(g.address)}
          </div>
          <button type="button" data-garage-slug="${escapeHtml(g.slug)}"
            style="width:100%;padding:7px 10px;border-radius:6px;border:none;background:#1B4FD8;color:#ffffff;font-size:12px;font-weight:600;cursor:pointer;">
            ${escapeHtml(t('garagesViewProfile'))}
          </button>
        </div>
      `;

      const btn = container.querySelector('[data-garage-slug]');
      if (btn) {
        btn.addEventListener('click', () => {
          navigate(`/garages/${g.slug}`);
        });
      }

      marker.bindPopup(container);
      marker.addTo(group);
      if (isActive && valid.length === 1) {
        marker.openPopup();
      }
      bounds.push([g.lat, g.lng]);
    });

    if (valid.length === 1) {
      map.setView([valid[0].lat, valid[0].lng], singleZoom);
    } else if (bounds.length > 1) {
      map.fitBounds(bounds, { padding: [32, 32], maxZoom: 11 });
    }
  }, [mapReady, garages, focusedSlug, navigate, singleZoom, t]);

  return (
    <Box
      w="100%"
      h={height}
      borderRadius="xl"
      overflow="hidden"
      border="1px solid #E2E7EE"
      boxShadow="0 4px 16px rgba(15, 33, 61, 0.06)"
      bg="#EFF2F6"
      position="relative"
    >
      <div
        ref={mapElRef}
        className="garagefy-leaflet-map"
        aria-label={t('mapAriaLabel')}
      />
    </Box>
  );
};

export default GarageMap;
