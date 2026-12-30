import React, { useState, useEffect, useCallback, useRef } from 'react';
import {
  APIProvider,
  Map as GoogleMap,
  AdvancedMarker,
  Pin,
  InfoWindow,
  useAdvancedMarkerRef,
  useMap,
  useMapsLibrary,
} from '@vis.gl/react-google-maps';
import {
  Search,
  Navigation,
  MapPin,
  LocateFixed,
  Maximize2,
  X,
  Car,
  Footprints,
  Bike,
  TrainFront,
  ExternalLink,
  Loader2,
  AlertCircle,
  Route as RouteIcon,
} from 'lucide-react';
import { useAutocompleteSuggestions } from '../hooks/useAutocompleteSuggestions';
import { RouteLayer, RouteDetails, SupportedTravelMode } from './RouteLayer';
import { detectAndDispatchMapsQuotaError } from '../utils/mapsQuota';

const DEFAULT_CENTER: google.maps.LatLngLiteral = { lat: 28.6139, lng: 77.209 };

interface SelectedPlaceInfo {
  id: string;
  name: string;
  address: string;
  location: google.maps.LatLngLiteral;
  googleMapsURI?: string;
}

interface GoogleMapsAppProps {
  compact?: boolean;
  initialQuery?: string;
  initialMode?: 'search' | 'directions';
  onExpand?: () => void;
  onClose?: () => void;
  onClearInitialQuery?: () => void;
}

interface PlaceSearchInputProps {
  placeholder: string;
  value: string;
  onChange: (val: string) => void;
  onSelectPlace: (place: SelectedPlaceInfo, viewport?: google.maps.LatLngBounds | null) => void;
  compact?: boolean;
  icon?: 'search' | 'origin' | 'destination';
  onUseCurrentLocation?: () => void;
  locating?: boolean;
}

const PlaceSearchInput: React.FC<PlaceSearchInputProps> = ({
  placeholder,
  value,
  onChange,
  onSelectPlace,
  compact = false,
  icon = 'search',
  onUseCurrentLocation,
  locating = false,
}) => {
  const placesLib = useMapsLibrary('places');
  const [isOpen, setIsOpen] = useState(false);
  const [fetchingDetails, setFetchingDetails] = useState(false);
  const [detailError, setDetailError] = useState<string | null>(null);
  const containerRef = useRef<HTMLDivElement>(null);

  const { suggestions, isLoading, error, retry, resetSession } =
    useAutocompleteSuggestions(isOpen ? value : '');

  useEffect(() => {
    const handleOutside = (e: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setIsOpen(false);
      }
    };
    document.addEventListener('mousedown', handleOutside);
    return () => document.removeEventListener('mousedown', handleOutside);
  }, []);

  const handleSuggestionClick = useCallback(
    async (suggestion: google.maps.places.AutocompleteSuggestion) => {
      if (!placesLib || !suggestion.placePrediction) return;
      setFetchingDetails(true);
      setDetailError(null);
      setIsOpen(false);

      try {
        const place = suggestion.placePrediction.toPlace();
        await place.fetchFields({
          fields: ['id', 'displayName', 'formattedAddress', 'location', 'viewport', 'googleMapsURI'],
        });

        const loc = place.location;
        if (loc) {
          const lat = typeof loc.lat === 'function' ? loc.lat() : loc.lat;
          const lng = typeof loc.lng === 'function' ? loc.lng() : loc.lng;
          const name = place.displayName || suggestion.placePrediction.text?.text || 'Selected Place';
          onChange(name);
          onSelectPlace(
            {
              id: place.id || `${lat},${lng}`,
              name,
              address: place.formattedAddress || '',
              location: { lat, lng },
              googleMapsURI: place.googleMapsURI || undefined,
            },
            place.viewport || null
          );
        }
        resetSession();
      } catch (err: unknown) {
        const isQuota = detectAndDispatchMapsQuotaError(err, 'places.fetchFields');
        setDetailError(
          isQuota
            ? 'Google Maps Platform quota reached.'
            : 'Unable to load place details. Please try again.'
        );
      } finally {
        setFetchingDetails(false);
      }
    },
    [placesLib, onChange, onSelectPlace, resetSession]
  );

  return (
    <div ref={containerRef} className="relative w-full">
      <div
        className={`flex items-center gap-1.5 rounded-xl bg-slate-950/90 border border-slate-700/80 focus-within:border-rose-500/70 transition-colors shadow-lg backdrop-blur-md ${
          compact ? 'px-2.5 py-1.5' : 'px-3 py-2'
        }`}
      >
        {icon === 'origin' ? (
          <span className="w-2.5 h-2.5 rounded-full bg-emerald-400 ring-2 ring-emerald-500/30 shrink-0" />
        ) : icon === 'destination' ? (
          <MapPin className={`${compact ? 'w-3.5 h-3.5' : 'w-4 h-4'} text-rose-400 shrink-0`} />
        ) : (
          <Search className={`${compact ? 'w-3.5 h-3.5' : 'w-4 h-4'} text-slate-400 shrink-0`} />
        )}

        <input
          type="text"
          value={value}
          onChange={(e) => {
            onChange(e.target.value);
            setIsOpen(true);
            setDetailError(null);
          }}
          onFocus={() => setIsOpen(true)}
          placeholder={placeholder}
          className={`flex-1 min-w-0 bg-transparent text-slate-100 placeholder-slate-500 focus:outline-none ${
            compact ? 'text-[11px]' : 'text-xs'
          }`}
        />

        {(isLoading || fetchingDetails) && (
          <Loader2 className="w-3.5 h-3.5 text-rose-400 animate-spin shrink-0" />
        )}

        {value && !isLoading && !fetchingDetails && (
          <button
            type="button"
            onClick={() => {
              onChange('');
              setIsOpen(false);
              setDetailError(null);
              resetSession();
            }}
            className="text-slate-500 hover:text-slate-200 p-0.5 shrink-0"
            title="Clear"
          >
            <X className="w-3 h-3" />
          </button>
        )}

        {onUseCurrentLocation && (
          <button
            type="button"
            onClick={onUseCurrentLocation}
            disabled={locating}
            title="Use current device location"
            className="p-1 rounded-lg bg-slate-800/90 hover:bg-slate-700 text-cyan-300 border border-slate-700/80 transition-colors shrink-0 disabled:opacity-50"
          >
            {locating ? (
              <Loader2 className="w-3 h-3 animate-spin" />
            ) : (
              <LocateFixed className="w-3 h-3" />
            )}
          </button>
        )}
      </div>

      {(error || detailError) && (
        <div className="mt-1 px-2.5 py-1.5 rounded-lg bg-amber-950/90 border border-amber-500/40 text-[10px] text-amber-200 flex items-center justify-between gap-2 shadow-lg">
          <span className="flex items-center gap-1 min-w-0 truncate">
            <AlertCircle className="w-3 h-3 shrink-0 text-amber-400" />
            <span className="truncate">{detailError || 'Search unavailable right now.'}</span>
          </span>
          {error && (
            <button
              type="button"
              onClick={retry}
              className="text-amber-300 font-semibold underline shrink-0"
            >
              Retry
            </button>
          )}
        </div>
      )}

      {isOpen && suggestions.length > 0 && (
        <ul className="absolute left-0 right-0 mt-1 max-h-48 overflow-y-auto rounded-xl bg-[#0F101E]/95 border border-slate-700/90 shadow-2xl backdrop-blur-xl z-50 divide-y divide-slate-800/80">
          {suggestions.map((suggestion) => {
            const pred = suggestion.placePrediction;
            if (!pred) return null;
            const mainText = pred.mainText?.text || pred.text?.text || '';
            const secondaryText = pred.secondaryText?.text || '';
            return (
              <li key={pred.placeId || pred.text?.text}>
                <button
                  type="button"
                  onClick={() => {
                    void handleSuggestionClick(suggestion);
                  }}
                  className={`w-full text-left flex items-start gap-2 hover:bg-slate-800/80 transition-colors ${
                    compact ? 'px-2.5 py-1.5' : 'px-3 py-2'
                  }`}
                >
                  <MapPin className="w-3.5 h-3.5 text-rose-400 mt-0.5 shrink-0" />
                  <div className="min-w-0 flex-1">
                    <div className={`font-medium text-slate-100 truncate ${compact ? 'text-[11px]' : 'text-xs'}`}>
                      {mainText}
                    </div>
                    {secondaryText && (
                      <div className="text-[10px] text-slate-400 truncate">
                        {secondaryText}
                      </div>
                    )}
                  </div>
                </button>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
};

interface MapViewportControllerProps {
  targetLocation: google.maps.LatLngLiteral | null;
  targetViewport: google.maps.LatLngBounds | null;
}

const MapViewportController: React.FC<MapViewportControllerProps> = ({
  targetLocation,
  targetViewport,
}) => {
  const map = useMap();

  useEffect(() => {
    if (!map) return;
    if (targetViewport) {
      map.fitBounds(targetViewport, 48);
    } else if (targetLocation) {
      map.panTo(targetLocation);
      map.setZoom(14);
    }
  }, [map, targetLocation?.lat, targetLocation?.lng, targetViewport]);

  return null;
};

interface SelectedPlaceMarkerProps {
  place: SelectedPlaceInfo;
  onStartDirections: () => void;
}

const SelectedPlaceMarker: React.FC<SelectedPlaceMarkerProps> = ({
  place,
  onStartDirections,
}) => {
  const [markerRef, marker] = useAdvancedMarkerRef();
  const [infoOpen, setInfoOpen] = useState(true);

  useEffect(() => {
    setInfoOpen(true);
  }, [place.id]);

  return (
    <>
      <AdvancedMarker
        ref={markerRef}
        position={place.location}
        title={place.name}
        onClick={() => setInfoOpen(true)}
      >
        <Pin background="#FF0055" borderColor="#881337" glyphColor="#FFFFFF" />
      </AdvancedMarker>
      {infoOpen && marker && (
        <InfoWindow
          anchor={marker}
          maxWidth={220}
          onCloseClick={() => setInfoOpen(false)}
        >
          <div className="text-slate-900 p-0.5 space-y-1.5">
            <div className="font-semibold text-xs leading-snug">{place.name}</div>
            {place.address && (
              <p className="text-[10px] text-slate-600 leading-snug">{place.address}</p>
            )}
            <div className="flex items-center gap-2 pt-0.5">
              <button
                type="button"
                onClick={onStartDirections}
                className="inline-flex items-center gap-1 px-2 py-1 rounded-md bg-rose-600 hover:bg-rose-700 text-white text-[10px] font-semibold"
              >
                <Navigation className="w-2.5 h-2.5" />
                Directions
              </button>
              {place.googleMapsURI && (
                <a
                  href={place.googleMapsURI}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 text-[10px] font-medium text-blue-600 hover:underline"
                >
                  Open
                  <ExternalLink className="w-2.5 h-2.5" />
                </a>
              )}
            </div>
          </div>
        </InfoWindow>
      )}
    </>
  );
};

interface GoogleMapsInnerProps {
  compact: boolean;
  initialQuery?: string;
  initialMode?: 'search' | 'directions';
  onExpand?: () => void;
  onClose?: () => void;
  onClearInitialQuery?: () => void;
}

const GoogleMapsInner: React.FC<GoogleMapsInnerProps> = ({
  compact,
  initialQuery,
  initialMode = 'search',
  onExpand,
  onClose,
  onClearInitialQuery,
}) => {
  const [mode, setMode] = useState<'search' | 'directions'>(initialMode);
  const [searchQuery, setSearchQuery] = useState(initialQuery || '');
  const [selectedPlace, setSelectedPlace] = useState<SelectedPlaceInfo | null>(null);
  const [targetViewport, setTargetViewport] = useState<google.maps.LatLngBounds | null>(null);

  const [userLocation, setUserLocation] = useState<google.maps.LatLngLiteral | null>(null);
  const [locating, setLocating] = useState(false);
  const [geoNotice, setGeoNotice] = useState<string | null>(null);

  const [originText, setOriginText] = useState('');
  const [originPlace, setOriginPlace] = useState<SelectedPlaceInfo | null>(null);
  const [destText, setDestText] = useState(initialMode === 'directions' && initialQuery ? initialQuery : '');
  const [destPlace, setDestPlace] = useState<SelectedPlaceInfo | null>(null);
  const [travelMode, setTravelMode] = useState<SupportedTravelMode>('DRIVING');
  const [routeState, setRouteState] = useState<{
    loading: boolean;
    error: string | null;
    details: RouteDetails | null;
  }>({ loading: false, error: null, details: null });

  useEffect(() => {
    if (initialQuery) {
      if (initialMode === 'directions') {
        setMode('directions');
        setDestText(initialQuery);
      } else {
        setMode('search');
        setSearchQuery(initialQuery);
      }
      onClearInitialQuery?.();
    }
  }, [initialQuery, initialMode, onClearInitialQuery]);

  const handleUseCurrentLocation = useCallback((asOrigin = false) => {
    if (!navigator.geolocation) {
      setGeoNotice('Geolocation is not supported in this browser.');
      return;
    }
    setLocating(true);
    setGeoNotice(null);
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        const coords: google.maps.LatLngLiteral = {
          lat: pos.coords.latitude,
          lng: pos.coords.longitude,
        };
        setUserLocation(coords);
        setTargetViewport(null);
        if (asOrigin) {
          setOriginText('Current Location');
          setOriginPlace({
            id: 'current-location',
            name: 'Current Location',
            address: `${coords.lat.toFixed(4)}, ${coords.lng.toFixed(4)}`,
            location: coords,
          });
        }
        setLocating(false);
      },
      () => {
        setGeoNotice('Location permission denied. You can still search any place manually.');
        setLocating(false);
      },
      { enableHighAccuracy: true, timeout: 8000 }
    );
  }, []);

  const handleRouteStateChange = useCallback(
    (state: { loading: boolean; error: string | null; details: RouteDetails | null }) => {
      setRouteState(state);
    },
    []
  );

  const handleStartDirectionsToSelected = useCallback(() => {
    if (!selectedPlace) return;
    setMode('directions');
    setDestText(selectedPlace.name);
    setDestPlace(selectedPlace);
    if (userLocation && !originPlace) {
      setOriginText('Current Location');
      setOriginPlace({
        id: 'current-location',
        name: 'Current Location',
        address: `${userLocation.lat.toFixed(4)}, ${userLocation.lng.toFixed(4)}`,
        location: userLocation,
      });
    }
  }, [selectedPlace, userLocation, originPlace]);

  const formatDuration = (millis: number) => {
    const mins = Math.round(millis / 60000);
    if (mins < 60) return `${mins} min`;
    const hrs = Math.floor(mins / 60);
    const rem = mins % 60;
    return rem > 0 ? `${hrs} hr ${rem} min` : `${hrs} hr`;
  };

  const activeOrigin = originPlace?.location ?? (originText.trim() || null);
  const activeDestination = destPlace?.location ?? (destText.trim() || null);

  return (
    <div className="relative w-full h-full flex flex-col bg-[#0A0B14] overflow-hidden">
      {/* Top Overlay Controls */}
      <div className={`z-20 bg-[#0D0E1B]/95 border-b border-slate-800/80 ${compact ? 'p-2 space-y-1.5' : 'p-3 space-y-2.5'}`}>
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={() => setMode('search')}
              className={`inline-flex items-center gap-1 rounded-lg font-semibold transition-colors ${
                compact ? 'px-2 py-1 text-[10px]' : 'px-2.5 py-1.5 text-xs'
              } ${
                mode === 'search'
                  ? 'bg-rose-500/20 text-rose-200 border border-rose-500/40'
                  : 'bg-slate-900 text-slate-400 hover:text-white border border-slate-800'
              }`}
            >
              <Search className="w-3 h-3" />
              Search
            </button>
            <button
              type="button"
              onClick={() => setMode('directions')}
              className={`inline-flex items-center gap-1 rounded-lg font-semibold transition-colors ${
                compact ? 'px-2 py-1 text-[10px]' : 'px-2.5 py-1.5 text-xs'
              } ${
                mode === 'directions'
                  ? 'bg-rose-500/20 text-rose-200 border border-rose-500/40'
                  : 'bg-slate-900 text-slate-400 hover:text-white border border-slate-800'
              }`}
            >
              <RouteIcon className="w-3 h-3" />
              Directions
            </button>
          </div>

          <div className="flex items-center gap-1">
            {onExpand && (
              <button
                type="button"
                onClick={onExpand}
                title="Expand Google Maps"
                className="p-1.5 rounded-lg bg-slate-800/90 hover:bg-slate-700 text-slate-200 border border-slate-700 transition-colors"
              >
                <Maximize2 className="w-3.5 h-3.5" />
              </button>
            )}
            {onClose && !compact && (
              <button
                type="button"
                onClick={onClose}
                title="Close Google Maps"
                className="p-1.5 rounded-lg bg-slate-800/90 hover:bg-slate-700 text-slate-200 border border-slate-700 transition-colors"
              >
                <X className="w-4 h-4" />
              </button>
            )}
          </div>
        </div>

        {mode === 'search' ? (
          <PlaceSearchInput
            placeholder="Search any place or address..."
            value={searchQuery}
            onChange={setSearchQuery}
            onSelectPlace={(place, viewport) => {
              setSelectedPlace(place);
              setTargetViewport(viewport || null);
            }}
            compact={compact}
            icon="search"
            onUseCurrentLocation={() => handleUseCurrentLocation(false)}
            locating={locating}
          />
        ) : (
          <div className="space-y-1.5">
            <PlaceSearchInput
              placeholder="Starting point..."
              value={originText}
              onChange={(val) => {
                setOriginText(val);
                if (!val) setOriginPlace(null);
              }}
              onSelectPlace={(place) => setOriginPlace(place)}
              compact={compact}
              icon="origin"
              onUseCurrentLocation={() => handleUseCurrentLocation(true)}
              locating={locating}
            />
            <PlaceSearchInput
              placeholder="Destination..."
              value={destText}
              onChange={(val) => {
                setDestText(val);
                if (!val) setDestPlace(null);
              }}
              onSelectPlace={(place) => setDestPlace(place)}
              compact={compact}
              icon="destination"
            />
            <div className="flex items-center gap-1 pt-0.5">
              {(
                [
                  { id: 'DRIVING', label: 'Drive', Icon: Car },
                  { id: 'WALKING', label: 'Walk', Icon: Footprints },
                  { id: 'BICYCLING', label: 'Bike', Icon: Bike },
                  { id: 'TRANSIT', label: 'Transit', Icon: TrainFront },
                ] as const
              ).map(({ id, label, Icon }) => (
                <button
                  key={id}
                  type="button"
                  onClick={() => setTravelMode(id)}
                  className={`flex-1 flex items-center justify-center gap-1 rounded-lg border font-medium transition-colors ${
                    compact ? 'py-1 text-[9px]' : 'py-1.5 text-[11px]'
                  } ${
                    travelMode === id
                      ? 'bg-cyan-500/20 text-cyan-200 border-cyan-500/40'
                      : 'bg-slate-900/90 text-slate-400 hover:text-slate-200 border-slate-800'
                  }`}
                >
                  <Icon className="w-3 h-3" />
                  <span>{label}</span>
                </button>
              ))}
            </div>
          </div>
        )}

        {geoNotice && (
          <div className="text-[10px] text-amber-300 bg-amber-950/60 border border-amber-500/30 rounded-lg px-2 py-1 flex items-center justify-between gap-2">
            <span className="truncate">{geoNotice}</span>
            <button type="button" onClick={() => setGeoNotice(null)} className="text-amber-400 shrink-0">
              <X className="w-3 h-3" />
            </button>
          </div>
        )}
      </div>

      {/* Explicit-Height Map Container (CF2) */}
      <div className={`relative flex-1 w-full ${compact ? 'min-h-[320px]' : 'min-h-[420px]'}`}>
        <GoogleMap
          mapId="DEMO_MAP_ID"
          defaultCenter={DEFAULT_CENTER}
          defaultZoom={12}
          gestureHandling="greedy"
          disableDefaultUI={true}
          zoomControl={true}
          streetViewControl={!compact}
          mapTypeControl={false}
          fullscreenControl={false}
          internalUsageAttributionIds={['gmp_mcp_codeassist_v1_aistudio']}
          className="w-full h-full"
        >
          <MapViewportController
            targetLocation={selectedPlace?.location ?? userLocation}
            targetViewport={targetViewport}
          />

          {userLocation && (
            <AdvancedMarker position={userLocation} title="Your Location">
              <div className="w-4 h-4 rounded-full bg-cyan-400 border-2 border-white shadow-lg ring-4 ring-cyan-400/30" />
            </AdvancedMarker>
          )}

          {mode === 'search' && selectedPlace && (
            <SelectedPlaceMarker
              place={selectedPlace}
              onStartDirections={handleStartDirectionsToSelected}
            />
          )}

          {mode === 'directions' && originPlace && (
            <AdvancedMarker position={originPlace.location} title={originPlace.name}>
              <Pin background="#10B981" borderColor="#065F46" glyphColor="#FFFFFF" />
            </AdvancedMarker>
          )}

          {mode === 'directions' && destPlace && (
            <AdvancedMarker position={destPlace.location} title={destPlace.name}>
              <Pin background="#FF0055" borderColor="#881337" glyphColor="#FFFFFF" />
            </AdvancedMarker>
          )}

          {mode === 'directions' && (
            <RouteLayer
              origin={activeOrigin}
              destination={activeDestination}
              travelMode={travelMode}
              onRouteStateChange={handleRouteStateChange}
            />
          )}
        </GoogleMap>

        {/* Bottom Route Summary Card */}
        {mode === 'directions' && (routeState.loading || routeState.error || routeState.details) && (
          <div className="absolute bottom-3 left-3 right-3 z-20 rounded-xl bg-[#0D0E1B]/95 border border-slate-700/80 backdrop-blur-xl px-3 py-2 shadow-2xl">
            {routeState.loading ? (
              <div className="flex items-center gap-2 text-xs text-slate-300">
                <Loader2 className="w-3.5 h-3.5 animate-spin text-rose-400" />
                <span>Calculating route...</span>
              </div>
            ) : routeState.error ? (
              <div className="flex items-center gap-2 text-[11px] text-amber-300">
                <AlertCircle className="w-3.5 h-3.5 shrink-0" />
                <span>{routeState.error}</span>
              </div>
            ) : routeState.details ? (
              <div className="flex items-center justify-between gap-2">
                <div>
                  <div className="text-xs font-bold text-white">
                    {formatDuration(routeState.details.durationMillis)}
                  </div>
                  <div className="text-[10px] text-slate-400">
                    {(routeState.details.distanceMeters / 1000).toFixed(1)} km • {travelMode.charAt(0) + travelMode.slice(1).toLowerCase()}
                  </div>
                </div>
                <span className="px-2 py-1 rounded-lg bg-rose-500/15 border border-rose-500/30 text-[10px] font-semibold text-rose-300">
                  Route Ready
                </span>
              </div>
            ) : null}
          </div>
        )}
      </div>
    </div>
  );
};

export const GoogleMapsApp: React.FC<GoogleMapsAppProps> = (props) => {
  const apiKey = import.meta.env.VITE_GOOGLE_MAPS_API_KEY as string | undefined;

  if (!apiKey) {
    return (
      <div className="w-full h-full flex flex-col items-center justify-center p-6 text-center bg-[#0A0B14] text-slate-300 gap-3">
        <MapPin className="w-8 h-8 text-rose-400" />
        <div>
          <h4 className="text-sm font-semibold text-white">Google Maps Unavailable</h4>
          <p className="text-xs text-slate-400 mt-1 max-w-xs">
            Configure the <code className="font-mono text-rose-300">VITE_GOOGLE_MAPS_API_KEY</code> environment variable to enable the interactive map.
          </p>
        </div>
      </div>
    );
  }

  return (
    <APIProvider apiKey={apiKey} libraries={['marker', 'places', 'routes']}>
      <GoogleMapsInner
        compact={Boolean(props.compact)}
        initialQuery={props.initialQuery}
        initialMode={props.initialMode}
        onExpand={props.onExpand}
        onClose={props.onClose}
        onClearInitialQuery={props.onClearInitialQuery}
      />
    </APIProvider>
  );
};
