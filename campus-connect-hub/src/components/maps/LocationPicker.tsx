import React, { useEffect, useRef } from "react";

type Props = {
  onSelect: (lat: number, lng: number, address: string) => void;
  initialLocation?: {
    lat: number;
    lng: number;
    address?: string;
  };
};

const defaultCenter = {
  lat: 13.0827,
  lng: 80.2707,
};

const LocationPicker: React.FC<Props> = ({ onSelect, initialLocation }) => {
  const mapRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  const map = useRef<google.maps.Map | null>(null);
  const marker = useRef<google.maps.Marker | null>(null);
  const geocoder = useRef<google.maps.Geocoder | null>(null);
  const placesService = useRef<google.maps.places.PlacesService | null>(null);

  useEffect(() => {
    if (!mapRef.current || !inputRef.current) return;
    if (!(window as any).google?.maps?.places) return;
    if (map.current) return;

    const center = initialLocation ?? defaultCenter;

    map.current = new google.maps.Map(mapRef.current, {
      center,
      zoom: 14,
    });

    marker.current = new google.maps.Marker({
      map: map.current,
      position: initialLocation
        ? { lat: initialLocation.lat, lng: initialLocation.lng }
        : undefined,
    });

    geocoder.current = new google.maps.Geocoder();
    placesService.current = new google.maps.places.PlacesService(map.current);

    if (initialLocation?.address) {
      inputRef.current.value = initialLocation.address;
    }

    // 🔍 AUTOCOMPLETE
    const autocomplete = new google.maps.places.Autocomplete(
      inputRef.current,
      { fields: ["geometry", "formatted_address"] }
    );

    autocomplete.bindTo("bounds", map.current);

    autocomplete.addListener("place_changed", () => {
      const place = autocomplete.getPlace();
      if (!place.geometry || !place.geometry.location) return;

      const lat = place.geometry.location.lat();
      const lng = place.geometry.location.lng();
      const address = place.formatted_address || "";

      map.current!.panTo({ lat, lng });
      marker.current!.setPosition({ lat, lng });
      inputRef.current!.value = address;

      onSelect(lat, lng, address);
    });

    // 🖱 MAP CLICK (POI + empty map)
    map.current.addListener("click", (e) => {
      const event = e as any; // ✅ FIX FOR TYPESCRIPT

      if (!event.latLng) return;

      const lat = event.latLng.lat();
      const lng = event.latLng.lng();

      marker.current!.setPosition({ lat, lng });

      // ✅ POI CLICK
      if (event.placeId) {
        event.stop();

        placesService.current!.getDetails(
          {
            placeId: event.placeId,
            fields: ["formatted_address"],
          },
          (place, status) => {
            if (
              status === google.maps.places.PlacesServiceStatus.OK &&
              place?.formatted_address
            ) {
              inputRef.current!.value = place.formatted_address;
              onSelect(lat, lng, place.formatted_address);
            }
          }
        );
        return;
      }

      // ✅ NORMAL MAP CLICK → reverse geocode
      geocoder.current!.geocode(
        { location: { lat, lng } },
        (results, status) => {
          if (status === "OK" && results?.[0]) {
            const address = results[0].formatted_address;
            inputRef.current!.value = address;
            onSelect(lat, lng, address);
          }
        }
      );
    });
  }, [onSelect, initialLocation]);

  return (
    <div className="space-y-2">
      <input
        ref={inputRef}
        placeholder="Search address"
        className="w-full rounded-md border px-3 py-2 text-sm"
      />
      <div
        ref={mapRef}
        className="h-[300px] w-full rounded-lg border"
      />
    </div>
  );
};

export default LocationPicker;