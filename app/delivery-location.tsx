"use client";

import { useEffect, useRef, useState } from "react";
import type { DeliveryLocation } from "./api";

export default function DeliveryLocationPicker({ value, onChange, disabled }: {
  value?: DeliveryLocation;
  onChange: (location: DeliveryLocation | undefined) => void;
  disabled: boolean;
}) {
  const [locating, setLocating] = useState(false);
  const [message, setMessage] = useState("");
  const request = useRef(0);
  useEffect(() => () => { request.current++; }, []);

  function locate() {
    if (!window.isSecureContext || !navigator.geolocation) {
      setMessage("Location sharing is unavailable here. You can continue with your typed address.");
      return;
    }
    const attempt = ++request.current;
    setLocating(true);
    setMessage("");
    navigator.geolocation.getCurrentPosition(({ coords }) => {
      if (attempt !== request.current) return;
      onChange({ latitude: coords.latitude, longitude: coords.longitude, accuracy: coords.accuracy });
      setLocating(false);
    }, (error) => {
      if (attempt !== request.current) return;
      setLocating(false);
      setMessage(error.code === 1
        ? "Location permission was denied. You can continue with your typed address."
        : "We couldn’t get your location. Try again or continue with your typed address.");
    }, { enableHighAccuracy: true, maximumAge: 0, timeout: 12000 });
  }

  return <fieldset className="delivery-location" disabled={disabled}>
    <legend>Delivery location (optional)</legend>
    <p>Share your current location only if you’re at the delivery address. The pin is sent with your order.</p>
    <div className="location-actions">
      <button className="button button-outline" type="button" disabled={locating} onClick={locate}>
        {locating ? "Finding your location…" : value ? "Update location" : "Use my location"}
      </button>
      {value && <button className="text-link" type="button" onClick={() => {
        request.current++;
        setLocating(false);
        setMessage("");
        onChange(undefined);
      }}>Remove location</button>}
    </div>
    <div role="status">
      {value && <p>Delivery pin added. Estimated accuracy ±{Math.round(value.accuracy)} m.</p>}
      {message && <p>{message}</p>}
    </div>
  </fieldset>;
}
