import React, { useEffect, useRef } from 'react';

export default function CommunityMap({ issues = [] }) {
  const mapContainerRef = useRef(null);
  const mapInstanceRef = useRef(null);

  useEffect(() => {
    if (typeof window === 'undefined' || !mapContainerRef.current) return;

    let isMounted = true;

    // Dynamically load leaflet on the client side
    import('leaflet').then((module) => {
      if (!isMounted || !mapContainerRef.current) return;
      const L = module.default || module;

      // Avoid duplicate initialization
      if (mapInstanceRef.current) {
        mapInstanceRef.current.remove();
        mapInstanceRef.current = null;
      }

      try {
        const map = L.map(mapContainerRef.current, {
          center: [28.5360, 77.2415], // Ward 42 center (Greater Kailash / Kalkaji)
          zoom: 14,
          scrollWheelZoom: false
        });
        mapInstanceRef.current = map;

        L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
          attribution: '&copy; OpenStreetMap contributors'
        }).addTo(map);

        // Add markers for each community cluster
        issues.forEach((issue) => {
          const lat = issue.location?.lat || 28.5365;
          const lng = issue.location?.lng || 77.2415;

          const customIcon = L.divIcon({
            className: 'civic-map-marker',
            html: `
              <div style="
                background: ${issue.status === 'In Progress' ? '#1D4ED8' : '#0D9488'};
                color: white;
                width: 32px;
                height: 32px;
                border-radius: 50%;
                display: flex;
                align-items: center;
                justify-content: center;
                box-shadow: 0 4px 8px rgba(0,0,0,0.25);
                border: 2px solid white;
                font-size: 14px;
              ">
                👥
              </div>
            `,
            iconSize: [32, 32],
            iconAnchor: [16, 32],
            popupAnchor: [0, -32]
          });

          const marker = L.marker([lat, lng], { icon: customIcon }).addTo(map);

          marker.bindPopup(`
            <div style="font-family: Inter, sans-serif; font-size: 11px; max-width: 220px; padding: 2px;">
              <div style="font-weight: 800; color: #0B2545; font-size: 12px; margin-bottom: 4px;">${issue.title}</div>
              <div style="color: #64748B; margin-bottom: 6px;">${issue.location?.address || 'Ward 42, South Delhi'}</div>
              <div style="display: flex; align-items: center; justify-content: space-between; border-top: 1px solid #E2E8F0; padding-top: 4px;">
                <span style="color: #0D9488; font-weight: 700;">${issue.affectedCount} Citizens Affected</span>
                <span style="background: #EEF4F8; color: #134074; padding: 2px 6px; border-radius: 4px; font-weight: 600; font-size: 10px;">${issue.status}</span>
              </div>
            </div>
          `);
        });
      } catch (err) {
        console.warn('Map initialization note:', err);
      }
    });

    return () => {
      isMounted = false;
      if (mapInstanceRef.current) {
        mapInstanceRef.current.remove();
        mapInstanceRef.current = null;
      }
    };
  }, [issues]);

  return (
    <div className="w-full h-72 sm:h-80 rounded-2xl overflow-hidden border border-slate-200 shadow-2xs relative z-10">
      <div ref={mapContainerRef} className="w-full h-full" />
    </div>
  );
}
