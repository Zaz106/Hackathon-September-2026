"use client";

import { useEffect, useRef } from "react";
import * as L from "leaflet";
import "leaflet/dist/leaflet.css";
import type { Campus, CampusStatus } from "@/lib/api";
import "./CampusMap.css";

type Props = {
  campuses: Campus[];
  statuses: CampusStatus[];
  homeId: string;
  targetId?: string;
};

const COLOURS = { powered: "#22c55e", off: "#ef4444", unknown: "#64748b" };

export default function CampusMap({ campuses, statuses, homeId, targetId }: Props) {
  const containerRef = useRef<HTMLDivElement>(null);
  const mapRef = useRef<L.Map | null>(null);
  const markersRef = useRef<Map<string, L.CircleMarker>>(new Map());
  const lineRef = useRef<L.Polyline | null>(null);

  useEffect(() => {
    if (!containerRef.current || mapRef.current || campuses.length === 0) return;

    const markers = markersRef.current;
    const map = L.map(containerRef.current);
    L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
      attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors',
      maxZoom: 19,
    }).addTo(map);

    for (const c of campuses) {
      const marker = L.circleMarker([c.lat, c.lng], {
        radius: 12,
        weight: 2.5,
        color: "#ffffff",
        fillColor: COLOURS.unknown,
        fillOpacity: 1,
      }).addTo(map);
      marker.bindTooltip(c.name);
      markers.set(c.id, marker);
    }

    map.fitBounds(L.latLngBounds(campuses.map((c) => [c.lat, c.lng] as [number, number])), {
      padding: [40, 40],
    });
    mapRef.current = map;

    return () => {
      map.remove();
      mapRef.current = null;
      markers.clear();
      lineRef.current = null;
    };
  }, [campuses]);

  useEffect(() => {
    for (const c of campuses) {
      const marker = markersRef.current.get(c.id);
      if (!marker) continue;
      const status = statuses.find((s) => s.campusId === c.id);
      const fill = !status ? COLOURS.unknown : status.powered ? COLOURS.powered : COLOURS.off;
      const isHome = c.id === homeId;
      marker.setStyle({ fillColor: fill, color: isHome ? "#0f172a" : "#ffffff", weight: isHome ? 3 : 2.5 });

      const state = !status ? "" : status.powered ? "powered" : "off";
      const next = status?.nextChange ? `, next change ${status.nextChange}` : "";
      marker.setTooltipContent(`${c.name}${isHome ? " (you)" : ""} — ${state}${next}`);
    }
  }, [campuses, statuses, homeId]);

  useEffect(() => {
    const map = mapRef.current;
    if (!map) return;
    lineRef.current?.remove();
    lineRef.current = null;

    const home = campuses.find((c) => c.id === homeId);
    const target = campuses.find((c) => c.id === targetId);
    if (!home || !target) return;

    lineRef.current = L.polyline(
      [[home.lat, home.lng], [target.lat, target.lng]],
      { color: "#38bdf8", weight: 4, dashArray: "8 8" },
    ).addTo(map);
  }, [campuses, homeId, targetId]);

  return <div ref={containerRef} className="campus-map" />;
}
