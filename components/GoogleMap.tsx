"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import {
  GoogleMap,
  LoadScript,
  Marker,
  DirectionsRenderer,
  Circle,
} from "@react-google-maps/api";

interface MapLocation {
  lat: number;
  lng: number;
}

interface CustomOverlayProps {
  map: google.maps.Map | null;
  centerLocation: MapLocation | null;
}

const CustomOverlay: React.FC<CustomOverlayProps> = ({
  map,
  centerLocation,
}) => {
  if (!centerLocation) return null;

  return (
    <>
      <Circle
        center={centerLocation}
        radius={150}
        options={{
          strokeColor: "#FF6B6B",
          strokeOpacity: 0.6,
          strokeWeight: 3,
          fillColor: "#FF6B6B",
          fillOpacity: 0.15,
          clickable: false,
          zIndex: 1,
        }}
      />
      <Circle
        center={centerLocation}
        radius={80}
        options={{
          strokeColor: "#FF6B6B",
          strokeOpacity: 0.8,
          strokeWeight: 2,
          fillColor: "#FF6B6B",
          fillOpacity: 0.25,
          clickable: false,
          zIndex: 1,
        }}
      />
    </>
  );
};

const GoogleMapComponent: React.FC = () => {
  const [currentLocation, setCurrentLocation] = useState<MapLocation | null>(
    null
  );
  const [directionsResponse, setDirectionsResponse] =
    useState<google.maps.DirectionsResult | null>(null);
  const [directionsService, setDirectionsService] =
    useState<google.maps.DirectionsService | null>(null);
  const [map, setMap] = useState<google.maps.Map | null>(null);
  const [error, setError] = useState<string | null>(null);
  const mapRef = useRef<google.maps.Map | null>(null);

  // Get pinned location from environment variables
  const pinnedLocation: MapLocation | null = useMemo(() => {
    const lat = parseFloat(process.env.NEXT_PUBLIC_PIN_LAT || "");
    const lng = parseFloat(process.env.NEXT_PUBLIC_PIN_LONG || "");

    if (isNaN(lat) || isNaN(lng)) {
      return null;
    }

    return { lat, lng };
  }, []);

  // Default location
  const defaultLocation: MapLocation = useMemo(
    () => ({
      lat: 37.7749,
      lng: -122.4194,
    }),
    []
  );

  useEffect(() => {
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (position) => {
          setCurrentLocation({
            lat: position.coords.latitude,
            lng: position.coords.longitude,
          });
        },
        () => {
          // If geolocation fails, use default location
          setCurrentLocation(defaultLocation);
          setError("Geolocation unavailable. Using default location.");
        }
      );
    } else {
      setCurrentLocation(defaultLocation);
      setError("Geolocation not supported. Using default location.");
    }
  }, [defaultLocation]);

  useEffect(() => {
    if (!directionsService || !currentLocation || !pinnedLocation) return;

    const request: google.maps.DirectionsRequest = {
      origin: currentLocation,
      destination: pinnedLocation,
      travelMode: google.maps.TravelMode.WALKING,
    };

    directionsService.route(
      request,
      (
        result: google.maps.DirectionsResult | null,
        status: google.maps.DirectionsStatus
      ) => {
        if (status === google.maps.DirectionsStatus.OK && result) {
          setDirectionsResponse(result);
          setError(null); // Clear any previous errors
        } else {
          let errorMessage = `Directions request failed: ${status}`;
          if (status === google.maps.DirectionsStatus.REQUEST_DENIED) {
            errorMessage =
              "Directions API denied. Please enable Directions API in Google Cloud Console and ensure billing is enabled.";
          } else if (status === google.maps.DirectionsStatus.OVER_QUERY_LIMIT) {
            errorMessage =
              "Directions API quota exceeded. Please check your Google Cloud billing.";
          } else if (status === google.maps.DirectionsStatus.INVALID_REQUEST) {
            errorMessage =
              "Invalid directions request. Please check your locations.";
          } else if (status === google.maps.DirectionsStatus.ZERO_RESULTS) {
            errorMessage =
              "No walking route found between locations. They may be too far apart or separated by water. Try adjusting the destination coordinates.";
          } else if (status === google.maps.DirectionsStatus.NOT_FOUND) {
            errorMessage =
              "One or both locations could not be found. Please check the coordinates.";
          }
          setError(errorMessage);
        }
      }
    );
  }, [directionsService, currentLocation, pinnedLocation]);

  const onLoad = useCallback((map: google.maps.Map) => {
    mapRef.current = map;
    setMap(map);

    const service = new google.maps.DirectionsService();
    setDirectionsService(service);
  }, []);

  const onUnmount = useCallback(() => {
    mapRef.current = null;
    setMap(null);
  }, []);

  const mapCenter = useMemo(() => {
    if (currentLocation && pinnedLocation) {
      return {
        lat: (currentLocation.lat + pinnedLocation.lat) / 2,
        lng: (currentLocation.lng + pinnedLocation.lng) / 2,
      };
    }
    return currentLocation || defaultLocation;
  }, [currentLocation, pinnedLocation, defaultLocation]);

  const mapOptions = useMemo<google.maps.MapOptions>(
    () => ({
      disableDefaultUI: false,
      clickableIcons: true,
      scrollwheel: true,
      zoomControl: true,
      mapTypeControl: true,
      scaleControl: true,
      streetViewControl: true,
      rotateControl: true,
      fullscreenControl: true,
    }),
    []
  );

  const libraries: "places"[] = useMemo(() => ["places"], []);


  const [currentLocationIcon, setCurrentLocationIcon] = useState<
    google.maps.Symbol | undefined
  >(undefined);

  useEffect(() => {
    if (
      map &&
      typeof window !== "undefined" &&
      window.google?.maps?.SymbolPath
    ) {
      setCurrentLocationIcon({
        path: window.google.maps.SymbolPath.CIRCLE,
        scale: 8,
        fillColor: "#1976d2",
        fillOpacity: 1,
        strokeColor: "#ffffff",
        strokeWeight: 2,
      });
    }
  }, [map]);

  if (!process.env.NEXT_PUBLIC_GOOGLE_MAPS_API_KEY) {
    return (
      <div className="flex h-screen flex-col items-center justify-center gap-4">
        <h1 className="text-red-600">Error: Google Maps API Key Missing</h1>
        <p className="text-center">
          Please set NEXT_PUBLIC_GOOGLE_MAPS_API_KEY in your environment
          variables.
        </p>
      </div>
    );
  }

  if (!pinnedLocation) {
    return (
      <div className="flex h-screen flex-col items-center justify-center gap-4">
        <h1 className="text-red-600">Error: Pinned Location Missing</h1>
        <p className="text-center">
          Please set NEXT_PUBLIC_PIN_LAT and NEXT_PUBLIC_PIN_LONG in your
          environment variables.
        </p>
      </div>
    );
  }

  return (
    <div className="relative h-screen w-screen">
      <LoadScript
        googleMapsApiKey={process.env.NEXT_PUBLIC_GOOGLE_MAPS_API_KEY}
        libraries={libraries}
      >
        <GoogleMap
          mapContainerStyle={{ width: "100%", height: "100%" }}
          center={mapCenter}
          zoom={13}
          options={mapOptions}
          onLoad={onLoad}
          onUnmount={onUnmount}
        >
          {currentLocation && (
            <Marker
              position={currentLocation}
              label={{
                text: "You are here",
                color: "#1976d2",
                fontWeight: "bold",
              }}
              icon={currentLocationIcon}
            />
          )}

          <Marker
            position={pinnedLocation}
            label={{
              text: "Destination",
              color: "#d32f2f",
              fontWeight: "bold",
            }}
            icon={{
              url: "http://maps.google.com/mapfiles/ms/icons/red-dot.png",
            }}
          />

          {directionsResponse && (
            <DirectionsRenderer
              directions={directionsResponse}
              options={{
                polylineOptions: {
                  strokeColor: "#1976d2",
                  strokeWeight: 5,
                  strokeOpacity: 0.8,
                },
                suppressMarkers: false,
                preserveViewport: false,
              }}
            />
          )}

          {map && pinnedLocation && (
            <CustomOverlay map={map} centerLocation={pinnedLocation} />
          )}
        </GoogleMap>

        {error && (
          <div className="absolute left-1/2 top-2.5 z-[1000] max-w-[90%] -translate-x-1/2 rounded bg-orange-500 px-5 py-2.5 text-white shadow-md">
            {error}
          </div>
        )}

        <div className="absolute bottom-5 left-5 z-[1000] max-w-[300px] rounded-lg bg-white/95 p-4 shadow-lg">
          <h3 className="mb-2.5 text-base font-semibold">Map Controls Custom Drawing Overlay</h3>
          <ul className="m-0 list-none p-0 text-sm">
            <li className="mb-1.5">Blue marker: Your location</li>
            <li className="mb-1.5">Red marker: Destination</li>
            <li className="mb-1.5">Blue line: Walking route</li>
            <li className="mb-1.5">Red overlay: Custom drawing</li>
            <li>Use mouse wheel or controls to zoom</li>
          </ul>
        </div>
      </LoadScript>
    </div>
  );
};

export default GoogleMapComponent;
