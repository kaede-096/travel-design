import { useEffect, useRef, useState } from "react";
import L from "leaflet";
import gsap from "gsap";

const PH_META = {
  "batanes-cliffs": {
    lat: 20.4487,
    lng: 121.9708,
    shortLabel: "Vayang Rolling Hills",
    subLabel: "Basco, Batanes",
    side: "right",
  },
  "coron-palawan": {
    lat: 12.0022,
    lng: 120.2044,
    shortLabel: "Coron",
    subLabel: "Lagoons & wreck diving",
    side: "left",
  },
  "tagaytay-city": {
    lat: 14.1153,
    lng: 120.9621,
    shortLabel: "Tagaytay City",
    subLabel: "Taal ridge & bulalo",
    side: "right",
  },
  "zambales-coves": {
    lat: 15.05,
    lng: 120.05,
    shortLabel: "Zambales",
    subLabel: "Coves, surf & hikes",
    side: "left",
  },
  "siargao-lagoon": {
    lat: 9.8482,
    lng: 126.0458,
    shortLabel: "Siargao Island",
    subLabel: "Surf, lagoons & pools",
    side: "right",
  },
  
};

const PH_CENTER = [13.2, 122.0];
const PH_ZOOM = 6;
const WORLD_CENTER = [15, 30];
const WORLD_ZOOM = 2;

export default function DestinationMap({ destinations, savedIds, onSelect }) {
  const [hovered, setHovered] = useState(null);
  const [zoomPH, setZoomPH] = useState(true);

  const mapContainerRef = useRef(null);
  const mapInstanceRef = useRef(null);
  const markersLayerRef = useRef(null);
  const previewRef = useRef(null);

  useEffect(() => {
    if (!mapContainerRef.current || mapInstanceRef.current) return;

    const map = L.map(mapContainerRef.current, {
      center: PH_CENTER,
      zoom: PH_ZOOM,
      minZoom: 2,
      maxZoom: 18,
      zoomControl: true,
      attributionControl: true,
      worldCopyJump: true,
    });

    // English-labeled street map (no API key required)
    L.tileLayer(
      "https://server.arcgisonline.com/ArcGIS/rest/services/World_Street_Map/MapServer/tile/{z}/{y}/{x}",
      {
        maxZoom: 19,
        attribution: "Tiles &copy; Esri &mdash; Source: Esri, Garmin, USGS, OpenStreetMap contributors",
      }
    ).addTo(map);

    const layerGroup = L.layerGroup().addTo(map);
    mapInstanceRef.current = map;
    markersLayerRef.current = layerGroup;

    return () => {
      map.remove();
      mapInstanceRef.current = null;
      markersLayerRef.current = null;
    };
  }, []);

  useEffect(() => {
    const map = mapInstanceRef.current;
    if (!map) return;

    const prefersReduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (zoomPH) {
      map.flyTo(PH_CENTER, PH_ZOOM, {
        animate: !prefersReduced,
        duration: 1.0,
      });
    } else {
      map.flyTo(WORLD_CENTER, WORLD_ZOOM, {
        animate: !prefersReduced,
        duration: 1.0,
      });
    }
  }, [zoomPH]);

  useEffect(() => {
    const map = mapInstanceRef.current;
    const layerGroup = markersLayerRef.current;
    if (!map || !layerGroup) return;

    layerGroup.clearLayers();

    destinations.forEach((item) => {
      const meta = PH_META[item.id] || {
        lat: PH_CENTER[0],
        lng: PH_CENTER[1],
        shortLabel: item.name,
        subLabel: item.vibe,
        side: "right",
      };
      const isSaved = savedIds.includes(item.id);
      const isActive = false;

      // Label placement so nearby PH spots don't overlap
      let labelPosStyle = "left: 18px; top: 50%; transform: translateY(-50%); text-align: left;";
      if (meta.side === "left") {
        labelPosStyle = "right: 18px; top: 50%; transform: translateY(-50%); text-align: right;";
      } else if (meta.side === "bottom") {
        labelPosStyle = "left: 50%; top: 18px; transform: translateX(-50%); text-align: center;";
      }

      const iconColor = isActive || isSaved ? "#fcd34d" : "#ea580c";
      const ringColor = isActive ? "rgba(252, 211, 77, 0.45)" : "rgba(0, 0, 0, 0.45)";

      const labelHtml = zoomPH
        ? `
          <div style="
            position: absolute;
            ${labelPosStyle}
            pointer-events: none;
            white-space: nowrap;
            line-height: 1.2;
            text-shadow: 0 2px 6px rgba(0, 0, 0, 0.95), 0 0 10px rgba(0, 0, 0, 0.9);
          ">
            <div style="
              font-size: 12px;
              font-weight: 600;
              color: ${isActive ? "#fcd34d" : "#f5f5f4"};
              letter-spacing: 0.01em;
            ">${meta.shortLabel}</div>
            <div style="
              font-size: 10px;
              color: #cbd5e1;
              opacity: 0.92;
            ">${meta.subLabel}</div>
          </div>
        `
        : "";

      const icon = L.divIcon({
        className: "ph-custom-marker",
        html: `
          <div style="position: relative; width: 0; height: 0;">
            <div style="
              position: absolute;
              left: 0;
              top: 0;
              width: ${isActive ? "28px" : "24px"};
              height: ${isActive ? "28px" : "24px"};
              border-radius: 9999px;
              background: ${iconColor};
              border: 2px solid ${isActive ? "#ffffff" : "#0c0a09"};
              box-shadow: 0 0 0 4px ${ringColor}, 0 4px 12px rgba(0, 0, 0, 0.65);
              transform: translate(-50%, -50%);
              display: flex;
              align-items: center;
              justify-content: center;
              transition: all 180ms ease;
              cursor: pointer;
            ">
              <span style="
                width: 7px;
                height: 7px;
                border-radius: 9999px;
                background: #0c0a09;
              "></span>
            </div>
            ${labelHtml}
          </div>
        `,
        iconSize: [0, 0],
        iconAnchor: [0, 0],
      });

      const marker = L.marker([meta.lat, meta.lng], {
        icon,
        title: item.name,
        keyboard: true,
      });

      marker.on("mouseover", () => setHovered(item));
      marker.on("mouseout", () =>
        setHovered((curr) => (curr?.id === item.id ? null : curr))
      );
      marker.on("focus", () => setHovered(item));
      marker.on("click", () => onSelect(item));

      marker.addTo(layerGroup);
    });
  }, [destinations, savedIds, zoomPH, onSelect]);

  useEffect(() => {
    if (!hovered || !previewRef.current) return;
    const prefersReduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (prefersReduced) return;

    gsap.fromTo(
      previewRef.current,
      { opacity: 0, y: 12, scale: 0.96 },
      { opacity: 1, y: 0, scale: 1, duration: 0.22, ease: "power3.out" }
    );
  }, [hovered?.id]);

  return (
    <section
      aria-label="Interactive map focused on the Philippines"
      className="relative overflow-hidden rounded-2xl border border-stone-800/90 bg-stone-900/50 p-6"
    >
      <div className="mb-4 flex flex-wrap items-end justify-between gap-3">
        <div>
          <p className="text-[11px] uppercase tracking-[0.22em] text-amber-300">
            {zoomPH ? "Interactive Map · Philippines Focus" : "Interactive Map · World Overview"}
          </p>
          <h2 className="mt-1 text-lg font-medium text-stone-100">
            Hover or click a pin to inspect
          </h2>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setZoomPH(true)}
            aria-pressed={zoomPH}
            className={`rounded-full px-3.5 py-1.5 text-xs transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-300 ${
              zoomPH
                ? "bg-amber-300 font-medium text-stone-950"
                : "border border-stone-700 text-stone-300 hover:bg-stone-800"
            }`}
          >
            Focus PH
          </button>
          <button
            type="button"
            onClick={() => setZoomPH(false)}
            aria-pressed={!zoomPH}
            className={`rounded-full px-3.5 py-1.5 text-xs transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-300 ${
              !zoomPH
                ? "bg-amber-300 font-medium text-stone-950"
                : "border border-stone-700 text-stone-300 hover:bg-stone-800"
            }`}
          >
            Full World
          </button>
        </div>
      </div>

      <div className="relative h-[480px] w-full overflow-hidden rounded-xl border border-stone-800 bg-stone-950">
        <div ref={mapContainerRef} className="h-full w-full" />

        {hovered && (
          <div
            ref={previewRef}
            className="pointer-events-none absolute bottom-4 right-4 z-[500] w-64 overflow-hidden rounded-xl border border-stone-700/80 bg-stone-900/95 shadow-2xl backdrop-blur-md"
          >
            <img
              src={hovered.image}
              alt={hovered.name}
              className="h-36 w-full object-cover"
            />
            <div className="space-y-1 p-3.5">
              <p className="text-[10px] uppercase tracking-[0.18em] text-amber-300">
                {hovered.region} · {hovered.nights}
              </p>
              <p className="text-sm font-medium text-stone-50">{hovered.name}</p>
              <p className="line-clamp-2 text-[11px] leading-relaxed text-stone-400">
                {hovered.summary}
              </p>
            </div>
          </div>
        )}
      </div>
    </section>
  );
}