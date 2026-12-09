"use client";
import "leaflet/dist/leaflet.css";
import { MapContainer, TileLayer, CircleMarker, Popup } from "react-leaflet";
import Link from "next/link";
import { config } from "@/lib/config";

export type Pin = { id: string; lat: number; lng: number; color: string; title: string; sub?: string; href?: string; external?: boolean; radius?: number; kind?: "place" };

export default function LeafletMap({ pins, height = 480, zoom, center }: { pins: Pin[]; height?: number | string; zoom?: number; center?: [number, number] }) {
  return (
    <MapContainer
      center={center ?? [config.map.lat, config.map.lng]}
      zoom={zoom ?? config.map.zoom}
      scrollWheelZoom={false}
      style={{ height, width: "100%", borderRadius: 16, zIndex: 0 }}
    >
      <TileLayer
        attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> &copy; <a href="https://carto.com/attributions">CARTO</a>'
        url="https://{s}.basemaps.cartocdn.com/rastertiles/voyager/{z}/{x}/{y}{r}.png"
      />
      {pins.map((p) => (
        <CircleMarker
          key={p.id}
          center={[p.lat, p.lng]}
          radius={p.radius ?? (p.kind === "place" ? 6 : 9)}
          pathOptions={p.kind === "place"
            ? { color: p.color, weight: 3, fillColor: "#fff", fillOpacity: 1 }
            : { color: "#fff", weight: 2, fillColor: p.color, fillOpacity: 0.95 }}
        >
          <Popup>
            <div style={{ minWidth: 160 }}>
              <strong>{p.title}</strong>
              {p.sub && <div style={{ color: "#6b625a", fontSize: 12, marginTop: 2 }}>{p.sub}</div>}
              {p.href && (
                <div style={{ marginTop: 6 }}>
                  {p.external ? <a href={p.href} target="_blank" rel="noreferrer">Directions →</a> : <Link href={p.href}>Open →</Link>}
                </div>
              )}
            </div>
          </Popup>
        </CircleMarker>
      ))}
    </MapContainer>
  );
}
