"use client";

import { useEffect, useRef, useState } from "react";
import { api, json, type DeliveryAddress, type DeliveryLocation } from "./api";

export default function DeliveryLocationPicker({ value, onChange, prepareAutofill, disabled }: {
  value?: DeliveryLocation;
  onChange: (location: DeliveryLocation | undefined) => void;
  prepareAutofill: () => (address: DeliveryAddress) => number;
  disabled: boolean;
}) {
  const [phase, setPhase] = useState<"location" | "address">();
  const [message, setMessage] = useState("");
  const request = useRef(0);
  const lookup = useRef<AbortController | null>(null);
  useEffect(() => () => {
    request.current++;
    lookup.current?.abort();
  }, []);

  function locate() {
    if (!window.isSecureContext || !navigator.geolocation) {
      setMessage("Location sharing is unavailable here. You can continue with your typed address.");
      return;
    }
    const attempt = ++request.current;
    const apply = prepareAutofill();
    setPhase("location");
    setMessage("");
    navigator.geolocation.getCurrentPosition(async ({ coords }) => {
      if (attempt !== request.current) return;
      const location = { latitude: coords.latitude, longitude: coords.longitude, accuracy: coords.accuracy };
      onChange(location);
      setPhase("address");
      const controller = new AbortController();
      lookup.current = controller;
      try {
        const address = await api<DeliveryAddress>("delivery-address", {
          ...json("POST", location), signal: controller.signal,
        });
        if (attempt !== request.current) return;
        const filled = apply(address);
        setMessage(filled === 4
          ? "Address filled in. Review the house or flat number before placing your order."
          : filled
            ? "Some address fields were filled in. Review and complete the delivery address."
            : "Your typed address was kept. Check the details before placing your order.");
      } catch (error) {
        if (attempt === request.current) {
          setMessage(error instanceof Error ? error.message : "Enter your delivery address manually.");
        }
      } finally {
        if (attempt === request.current) {
          lookup.current = null;
          setPhase(undefined);
        }
      }
    }, (error) => {
      if (attempt !== request.current) return;
      setPhase(undefined);
      setMessage(error.code === 1
        ? "Location permission was denied. You can continue with your typed address."
        : "We couldn’t get your location. Try again or continue with your typed address.");
    }, { enableHighAccuracy: true, maximumAge: 0, timeout: 12000 });
  }

  return <fieldset className="delivery-location" disabled={disabled}>
    <legend>Delivery location (optional)</legend>
    <p>Use this when you’re at the delivery address. We send your coordinates to Geoapify for address suggestions and include the pin with your order.</p>
    <div className="location-actions">
      <button className="button button-outline" type="button" disabled={Boolean(phase)} onClick={locate}>
        {phase === "location" ? "Finding your location…" : phase === "address" ? "Looking up your address…" : value ? "Update location" : "Use my location"}
      </button>
      {value && <button className="text-link" type="button" onClick={() => {
        request.current++;
        lookup.current?.abort();
        lookup.current = null;
        setPhase(undefined);
        setMessage("");
        onChange(undefined);
      }}>Remove location</button>}
    </div>
    <div role="status">
      {value && <p>Delivery pin added. Estimated accuracy ±{Math.round(value.accuracy)} m.</p>}
      {message && <p>{message}</p>}
    </div>
    {value && <small className="location-attribution">Address lookup by <a href="https://www.geoapify.com/" target="_blank" rel="noopener">Geoapify</a> and <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener">OpenStreetMap contributors</a></small>}
  </fieldset>;
}
