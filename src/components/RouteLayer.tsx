// Source: Google Maps Platform Code Assist
import React, { useEffect, useRef } from 'react';
import { useMapsLibrary, useMap } from '@vis.gl/react-google-maps';
import { detectAndDispatchMapsQuotaError } from '../utils/mapsQuota';

export type SupportedTravelMode = 'DRIVING' | 'WALKING' | 'BICYCLING' | 'TRANSIT';

export interface RouteDetails {
  distanceMeters: number;
  durationMillis: number;
}

interface RouteLayerProps {
  origin: string | google.maps.LatLngLiteral | null;
  destination: string | google.maps.LatLngLiteral | null;
  travelMode: SupportedTravelMode;
  onRouteStateChange?: (state: {
    loading: boolean;
    error: string | null;
    details: RouteDetails | null;
  }) => void;
}

type ComputeRoutesPromise = ReturnType<
  typeof google.maps.routes.Route.computeRoutes
>;

function serializeRouteEndpoint(
  value: string | google.maps.LatLngLiteral | null
): string {
  if (!value) return '';
  if (typeof value === 'string') return value.trim();
  if (value.lat != null && value.lng != null) {
    return `${value.lat},${value.lng}`;
  }
  return '';
}

export const RouteLayer: React.FC<RouteLayerProps> = ({
  origin,
  destination,
  travelMode,
  onRouteStateChange,
}) => {
  const map = useMap();
  const routesLib = useMapsLibrary('routes');

  const polylinesRef = useRef<google.maps.Polyline[]>([]);
  const lastFetchedKeyRef = useRef<string | null>(null);
  const inFlightRef = useRef<{
    key: string;
    promise: ComputeRoutesPromise;
  } | null>(null);

  const originRef = useRef(origin);
  const destinationRef = useRef(destination);
  const onRouteStateChangeRef = useRef(onRouteStateChange);

  useEffect(() => {
    originRef.current = origin;
    destinationRef.current = destination;
    onRouteStateChangeRef.current = onRouteStateChange;
  });

  const originKey = serializeRouteEndpoint(origin);
  const destinationKey = serializeRouteEndpoint(destination);

  useEffect(() => {
    if (!originKey || !destinationKey) {
      polylinesRef.current.forEach((p) => p.setMap(null));
      polylinesRef.current = [];
      lastFetchedKeyRef.current = null;
      inFlightRef.current = null;
      onRouteStateChangeRef.current?.({ loading: false, error: null, details: null });
      return;
    }

    if (!routesLib || !map) {
      polylinesRef.current.forEach((p) => p.setMap(null));
      return;
    }

    const requestKey = `${originKey}->${destinationKey}:${travelMode}`;
    if (lastFetchedKeyRef.current === requestKey) {
      polylinesRef.current.forEach((p) => {
        if (p.getMap() !== map) p.setMap(map);
      });
      return;
    }

    let cancelled = false;
    const reusesInFlight = inFlightRef.current?.key === requestKey;
    let activePromise: ComputeRoutesPromise;

    if (reusesInFlight && inFlightRef.current) {
      activePromise = inFlightRef.current.promise;
    } else {
      polylinesRef.current.forEach((p) => p.setMap(null));
      polylinesRef.current = [];
      lastFetchedKeyRef.current = null;

      if (!originRef.current || !destinationRef.current) return;

      const request: google.maps.routes.ComputeRoutesRequest = {
        origin: originRef.current,
        destination: destinationRef.current,
        travelMode: travelMode as google.maps.TravelMode,
        fields: ['path', 'distanceMeters', 'durationMillis', 'viewport', 'legs'],
      };

      activePromise = routesLib.Route.computeRoutes(request);
      inFlightRef.current = { key: requestKey, promise: activePromise };
    }

    onRouteStateChangeRef.current?.({ loading: true, error: null, details: null });

    activePromise
      .then(({ routes }) => {
        if (cancelled) return;
        if (inFlightRef.current?.key === requestKey) {
          inFlightRef.current = null;
        }
        lastFetchedKeyRef.current = requestKey;

        const primaryRoute = routes?.[0];
        if (!primaryRoute) {
          onRouteStateChangeRef.current?.({
            loading: false,
            error: 'No route found between these locations.',
            details: null,
          });
          return;
        }

        const newPolylines = primaryRoute.createPolylines();
        newPolylines.forEach((polyline: google.maps.Polyline) => {
          polyline.setOptions({
            strokeColor: '#FF0055',
            strokeOpacity: 0.9,
            strokeWeight: 5,
          });
          polyline.setMap(map);
        });
        polylinesRef.current = newPolylines;

        if (primaryRoute.viewport) {
          map.fitBounds(primaryRoute.viewport, 48);
        }

        onRouteStateChangeRef.current?.({
          loading: false,
          error: null,
          details: {
            distanceMeters: primaryRoute.distanceMeters ?? 0,
            durationMillis: primaryRoute.durationMillis ?? 0,
          },
        });
      })
      .catch((err: unknown) => {
        if (cancelled) return;
        if (inFlightRef.current?.key === requestKey) {
          inFlightRef.current = null;
        }
        lastFetchedKeyRef.current = requestKey;

        const isQuota = detectAndDispatchMapsQuotaError(err, 'routes.computeRoutes');
        onRouteStateChangeRef.current?.({
          loading: false,
          error: isQuota
            ? 'Google Maps Platform quota reached.'
            : err instanceof Error
            ? err.message
            : 'Unable to calculate route.',
          details: null,
        });
      });

    return () => {
      cancelled = true;
    };
  }, [routesLib, map, originKey, destinationKey, travelMode]);

  useEffect(() => {
    return () => {
      polylinesRef.current.forEach((p) => p.setMap(null));
      polylinesRef.current = [];
    };
  }, []);

  return null;
};
