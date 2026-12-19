'use client';

import React, { useState, useEffect, useRef } from 'react';
import { MapPin, Navigation, Loader2, Search, Crosshair } from 'lucide-react';
import { geocodeLocation, reverseGeocode } from '@/lib/api';

interface LocationPickerProps {
  currentCity?: string;
  onLocationChange: (loc: { latitude: number; longitude: number; city: string }) => void;
  autoDetect?: boolean;
}

const INDIAN_PRESETS = [
  'Delhi',
  'Mumbai',
  'Bengaluru',
  'Chandigarh',
  'Pune',
  'Hyderabad',
  'Noida',
  'Gurugram',
  'Chennai',
  'Kolkata'
];

export default function LocationPicker({
  currentCity = 'Delhi',
  onLocationChange,
  autoDetect = true
}: LocationPickerProps) {
  const [cityName, setCityName] = useState(currentCity);
  const [isLocating, setIsLocating] = useState(false);
  const [isAutoDetected, setIsAutoDetected] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [isSearching, setIsSearching] = useState(false);
  const [showInput, setShowInput] = useState(false);
  const [statusMsg, setStatusMsg] = useState<string | null>(null);
  const hasAutoDetectedRef = useRef(false);

  const detectLocation = (isInitial = false) => {
    if (!navigator.geolocation) {
      if (!isInitial) setStatusMsg('Geolocation is not supported by your browser');
      return;
    }

    setIsLocating(true);
    if (!isInitial) setStatusMsg('Acquiring GPS location...');

    navigator.geolocation.getCurrentPosition(
      async (pos) => {
        const lat = pos.coords.latitude;
        const lng = pos.coords.longitude;
        try {
          const rev = await reverseGeocode(lat, lng);
          const detectedCity = rev?.city || 'My Location';
          setCityName(detectedCity);
          setIsAutoDetected(true);
          onLocationChange({ latitude: lat, longitude: lng, city: detectedCity });
          setStatusMsg(`📍 Auto-detected: ${detectedCity}`);
          setTimeout(() => setStatusMsg(null), 4000);
        } catch {
          onLocationChange({ latitude: lat, longitude: lng, city: 'My Location' });
          setIsAutoDetected(true);
        } finally {
          setIsLocating(false);
        }
      },
      (err) => {
        setIsLocating(false);
        if (!isInitial) {
          setStatusMsg('GPS permission denied. Select your city below.');
          setShowInput(true);
        }
      },
      { timeout: 7000, enableHighAccuracy: true }
    );
  };

  useEffect(() => {
    if (autoDetect && !hasAutoDetectedRef.current && typeof window !== 'undefined') {
      hasAutoDetectedRef.current = true;
      detectLocation(true);
    }
  }, [autoDetect]);

  const handleManualSearch = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!searchQuery.trim()) return;

    setIsSearching(true);
    try {
      const res = await geocodeLocation(searchQuery);
      if (res && res.latitude && res.longitude) {
        const selected = res.city || searchQuery;
        setCityName(selected);
        setIsAutoDetected(false);
        onLocationChange({
          latitude: res.latitude,
          longitude: res.longitude,
          city: selected
        });
        setShowInput(false);
        setSearchQuery('');
        setStatusMsg(`Set to ${selected}`);
        setTimeout(() => setStatusMsg(null), 3000);
      } else {
        setStatusMsg('City not found. Please try another area.');
      }
    } catch {
      setStatusMsg('Geocoding service unavailable.');
    } finally {
      setIsSearching(false);
    }
  };

  return (
    <div className="relative inline-block">
      <div className="flex items-center gap-1.5">
        {/* Main City Pill */}
        <button
          type="button"
          onClick={() => setShowInput((prev) => !prev)}
          className="flex items-center gap-1.5 px-3 py-1.5 rounded-full glass-card hover:border-sky-300 text-xs font-semibold text-slate-800 transition-all shadow-sm group"
        >
          <MapPin className={`w-3.5 h-3.5 ${isAutoDetected ? 'text-emerald-600' : 'text-sky-600'}`} />
          <span className="truncate max-w-[130px]">{cityName}</span>
          {isAutoDetected && (
            <span className="px-1.5 py-0.2 rounded-full text-[9px] font-extrabold bg-emerald-100 text-emerald-800 border border-emerald-200">
              GPS
            </span>
          )}
          <span className="text-[10px] text-slate-400 group-hover:text-sky-600 underline">Change</span>
        </button>

        {/* GPS Auto-Detect Button */}
        <button
          type="button"
          onClick={() => detectLocation(false)}
          disabled={isLocating}
          title="Auto-Detect GPS Location"
          className="p-1.5 rounded-full bg-white hover:bg-emerald-50 text-emerald-700 border border-slate-200 shadow-sm transition-all active:scale-95 disabled:opacity-50 flex items-center justify-center"
        >
          {isLocating ? (
            <Loader2 className="w-3.5 h-3.5 animate-spin text-emerald-600" />
          ) : (
            <Crosshair className="w-3.5 h-3.5" />
          )}
        </button>
      </div>

      {/* Manual Input Dropdown */}
      {showInput && (
        <div className="absolute top-full left-0 mt-2 w-80 p-3.5 bg-white/95 backdrop-blur-xl border border-slate-200 rounded-2xl shadow-2xl z-50">
          <div className="flex items-center justify-between mb-2">
            <label className="text-xs font-bold text-slate-800">
              Choose or Detect Location
            </label>
            <button
              type="button"
              onClick={() => detectLocation(false)}
              className="text-[11px] font-bold text-emerald-700 hover:text-emerald-800 flex items-center gap-1 bg-emerald-50 px-2 py-0.5 rounded-md"
            >
              <Navigation className="w-3 h-3" />
              <span>Use Current GPS</span>
            </button>
          </div>

          <form onSubmit={handleManualSearch} className="space-y-2.5">
            <div className="flex items-center gap-1.5">
              <div className="relative flex-1">
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Enter city, locality or pincode..."
                  className="w-full pl-8 pr-3 py-2 text-xs rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-sky-500"
                  autoFocus
                />
                <Search className="w-3.5 h-3.5 text-slate-400 absolute left-2.5 top-2.5" />
              </div>
              <button
                type="submit"
                disabled={isSearching}
                className="px-3.5 py-2 rounded-xl text-xs font-bold bg-sky-600 hover:bg-sky-700 text-white disabled:opacity-50 shadow-sm"
              >
                {isSearching ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : 'Set'}
              </button>
            </div>

            {/* Indian City Presets */}
            <div className="pt-2 border-t border-slate-100">
              <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 block mb-1.5">
                Popular Indian Cities:
              </span>
              <div className="flex flex-wrap gap-1.5">
                {INDIAN_PRESETS.map((preset) => (
                  <button
                    key={preset}
                    type="button"
                    onClick={() => {
                      setSearchQuery(preset);
                      geocodeLocation(preset).then((res) => {
                        if (res) {
                          setCityName(preset);
                          setIsAutoDetected(false);
                          onLocationChange({
                            latitude: res.latitude,
                            longitude: res.longitude,
                            city: preset
                          });
                          setShowInput(false);
                        }
                      });
                    }}
                    className={`px-2.5 py-1 rounded-lg text-[11px] font-medium transition-all ${
                      cityName.toLowerCase() === preset.toLowerCase()
                        ? 'bg-sky-600 text-white font-bold'
                        : 'bg-slate-100 hover:bg-sky-100 text-slate-700'
                    }`}
                  >
                    {preset}
                  </button>
                ))}
              </div>
            </div>
          </form>
        </div>
      )}

      {statusMsg && (
        <div className="absolute top-full left-0 mt-1.5 text-[11px] font-semibold text-emerald-800 bg-emerald-50 px-2.5 py-1 rounded-lg border border-emerald-200 shadow-sm whitespace-nowrap z-40 animate-fade-in">
          {statusMsg}
        </div>
      )}
    </div>
  );
}

