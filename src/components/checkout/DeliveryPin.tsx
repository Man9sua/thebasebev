"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import type { Map as LeafletMap, Marker } from "leaflet";
import "leaflet/dist/leaflet.css";
import styles from "./CheckoutPage.module.css";

export type Pin = { lat: number; lng: number };
export type PinAddress = { emirate?: string; area?: string; street?: string };

const DUBAI: Pin = { lat: 25.2048, lng: 55.2708 };
const UAE_BOUNDS: [[number, number], [number, number]] = [[22.5, 51.5], [26.5, 56.5]];
const EMIRATE_NAMES: Record<string, string> = {
  "dubai": "Dubai", "abu dhabi": "Abu Dhabi", "sharjah": "Sharjah", "ajman": "Ajman",
  "ras al khaimah": "Ras Al Khaimah", "fujairah": "Fujairah", "umm al quwain": "Umm Al Quwain",
};

function inUae(pin: Pin) {
  return pin.lat >= UAE_BOUNDS[0][0] && pin.lat <= UAE_BOUNDS[1][0] && pin.lng >= UAE_BOUNDS[0][1] && pin.lng <= UAE_BOUNDS[1][1];
}

// OpenStreetMap reverse lookup, only after the customer places or moves the pin.
async function lookup(pin: Pin, signal: AbortSignal): Promise<PinAddress> {
  const url = `https://nominatim.openstreetmap.org/reverse?format=jsonv2&zoom=18&addressdetails=1&accept-language=en&lat=${pin.lat}&lon=${pin.lng}`;
  const response = await fetch(url, { signal, headers: { Accept: "application/json" } });
  if (!response.ok) return {};
  const body = await response.json() as { address?: Record<string, string> };
  const address = body.address ?? {};
  const state = (address.state ?? address.city ?? "").replace(/\s+emirate$/i, "").toLowerCase();
  return {
    emirate: EMIRATE_NAMES[state],
    area: address.suburb ?? address.neighbourhood ?? address.quarter ?? address.city_district,
    street: [address.road, address.house_number, address.building].filter(Boolean).join(", ") || undefined,
  };
}

export function DeliveryPin({ value, onChange, onAddress, disabled }: {
  value: Pin | null;
  onChange: (pin: Pin | null) => void;
  onAddress?: (address: PinAddress) => void;
  disabled?: boolean;
}) {
  const mapNode = useRef<HTMLDivElement>(null);
  const map = useRef<LeafletMap | null>(null);
  const marker = useRef<Marker | null>(null);
  const lookupAbort = useRef<AbortController | null>(null);
  const [open, setOpen] = useState(Boolean(value));
  const [status, setStatus] = useState("");

  const resolve = useCallback((pin: Pin) => {
    if (!onAddress) return;
    lookupAbort.current?.abort();
    const controller = new AbortController();
    lookupAbort.current = controller;
    lookup(pin, controller.signal).then(address => { if (!controller.signal.aborted) onAddress(address); }).catch(() => {});
  }, [onAddress]);

  const place = useCallback((pin: Pin, fromUser: boolean) => {
    onChange(pin);
    if (fromUser) resolve(pin);
  }, [onChange, resolve]);

  // Leaflet loads only once the map is opened, so the checkout stays light.
  useEffect(() => {
    if (!open || !mapNode.current || map.current) return;
    let cancelled = false;
    void import("leaflet").then(L => {
      if (cancelled || !mapNode.current) return;
      const start = value ?? DUBAI;
      const instance = L.map(mapNode.current, { center: [start.lat, start.lng], zoom: value ? 16 : 11, maxBounds: UAE_BOUNDS, attributionControl: true, scrollWheelZoom: false });
      L.tileLayer("https://tile.openstreetmap.org/{z}/{x}/{y}.png", { maxZoom: 19, attribution: "&copy; OpenStreetMap" }).addTo(instance);
      const icon = L.divIcon({ className: styles.pinIcon, html: "<span></span>", iconSize: [28, 40], iconAnchor: [14, 40] });
      const pin = L.marker([start.lat, start.lng], { draggable: !disabled, icon, keyboard: true, title: "Delivery pin. Drag to the entrance." }).addTo(instance);
      pin.on("dragend", () => { const point = pin.getLatLng(); place({ lat: point.lat, lng: point.lng }, true); });
      instance.on("click", event => { pin.setLatLng(event.latlng); place({ lat: event.latlng.lat, lng: event.latlng.lng }, true); });
      map.current = instance;
      marker.current = pin;
      if (!value) place(start, false);
    });
    return () => { cancelled = true; };
  }, [open, value, disabled, place]);

  useEffect(() => () => { map.current?.remove(); map.current = null; lookupAbort.current?.abort(); }, []);

  useEffect(() => {
    if (!value || !marker.current || !map.current) return;
    const current = marker.current.getLatLng();
    if (Math.abs(current.lat - value.lat) > 1e-7 || Math.abs(current.lng - value.lng) > 1e-7) {
      marker.current.setLatLng([value.lat, value.lng]);
      map.current.setView([value.lat, value.lng], 16);
    }
  }, [value]);

  function locate() {
    setOpen(true);
    if (!("geolocation" in navigator)) { setStatus("Location is not available in this browser. Move the pin on the map."); return; }
    setStatus("Finding your location…");
    navigator.geolocation.getCurrentPosition(position => {
      const pin = { lat: position.coords.latitude, lng: position.coords.longitude };
      if (!inUae(pin)) { setStatus("Your location is outside the UAE. Move the pin to the delivery address."); return; }
      setStatus("Pin placed. Drag it to the exact entrance if needed.");
      place(pin, true);
    }, () => setStatus("Location access was declined. Move the pin on the map."), { enableHighAccuracy: true, timeout: 10_000, maximumAge: 60_000 });
  }

  return (
    <div className={styles.pin}>
      <div className={styles.pinActions}>
        <button type="button" className="ds-btn-secondary ds-btn-sm" onClick={locate} disabled={disabled}>Use my location</button>
        {!open && <button type="button" className={styles.textButton} onClick={() => setOpen(true)} disabled={disabled}>Pin on the map</button>}
        {value && <button type="button" className={styles.textButton} onClick={() => { onChange(null); setStatus(""); }} disabled={disabled}>Clear pin</button>}
      </div>
      {open && <div ref={mapNode} className={styles.map} role="application" aria-label="Delivery location map. Drag the pin to the entrance." />}
      <p className={styles.pinStatus} aria-live="polite">{status || (value ? "The driver gets this pin with your order." : "Optional. Helps the driver find the entrance.")}</p>
    </div>
  );
}
