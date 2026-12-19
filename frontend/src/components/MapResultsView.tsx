'use client';

import React, { useEffect, useState } from 'react';
import dynamic from 'next/dynamic';
import { CarListing, Dealer } from '@/types';
import { MapPin, Navigation } from 'lucide-react';
import Link from 'next/link';
import { formatINRLakh, formatINR } from '@/lib/format';

// Dynamically import Leaflet map components without SSR
const MapContainer = dynamic(() => import('react-leaflet').then((m) => m.MapContainer), { ssr: false });
const TileLayer = dynamic(() => import('react-leaflet').then((m) => m.TileLayer), { ssr: false });
const Marker = dynamic(() => import('react-leaflet').then((m) => m.Marker), { ssr: false });
const Popup = dynamic(() => import('react-leaflet').then((m) => m.Popup), { ssr: false });

interface MapResultsViewProps {
  cars: CarListing[];
  dealers?: Dealer[];
  centerLat?: number;
  centerLng?: number;
  userLat?: number;
  userLng?: number;
}

export default function MapResultsView({
  cars,
  dealers = [],
  centerLat = 28.6139,
  centerLng = 77.2090,
  userLat,
  userLng,
}: MapResultsViewProps) {
  const [mounted, setMounted] = useState(false);
  const [L, setL] = useState<any>(null);

  useEffect(() => {
    import('leaflet').then((leaflet) => {
      setL(leaflet);
      setMounted(true);
    });
  }, []);

  if (!mounted || !L) {
    return (
      <div className="w-full h-full min-h-[450px] bg-slate-100 rounded-3xl flex items-center justify-center border border-slate-200">
        <div className="text-center space-y-2">
          <div className="w-8 h-8 rounded-full border-3 border-sky-500 border-t-transparent animate-spin mx-auto" />
          <p className="text-xs text-slate-500 font-medium">Loading interactive geo-map...</p>
        </div>
      </div>
    );
  }

  // Create custom icons using DivIcon
  const createCustomCarIcon = (price: number, source: string) => {
    const isDealer = source === 'Local Dealer';
    const bgClass = isDealer ? 'bg-teal-600' : 'bg-sky-600';
    const priceText = formatINRLakh(price);
    return L.divIcon({
      className: 'custom-car-pin',
      html: `
        <div class="px-2.5 py-1 rounded-full text-white text-[11px] font-bold ${bgClass} shadow-md border-2 border-white flex items-center gap-1 transform hover:scale-110 transition-transform whitespace-nowrap">
          <span>${isDealer ? '⭐' : '🚗'}</span>
          <span>${priceText}</span>
        </div>
      `,
      iconSize: [85, 26],
      iconAnchor: [42, 13],
    });
  };

  const userLocationIcon = L.divIcon({
    className: 'user-pin',
    html: `
      <div class="w-5 h-5 rounded-full bg-blue-600 border-3 border-white shadow-lg ring-4 ring-blue-300 animate-pulse"></div>
    `,
    iconSize: [20, 20],
    iconAnchor: [10, 10],
  });

  const dealerIcon = L.divIcon({
    className: 'dealer-pin',
    html: `
      <div class="px-2.5 py-1 rounded-lg bg-emerald-700 text-white text-[10px] font-extrabold shadow-lg border border-white flex items-center gap-1">
        <span>🏪</span>
        <span>Dealer</span>
      </div>
    `,
    iconSize: [65, 22],
    iconAnchor: [32, 11],
  });

  return (
    <div className="w-full h-full min-h-[500px] rounded-3xl overflow-hidden shadow-md border border-slate-200 relative">
      <MapContainer
        center={[centerLat, centerLng]}
        zoom={11}
        scrollWheelZoom={false}
        className="w-full h-full min-h-[500px]"
      >
        <TileLayer
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        />

        {/* User Location Marker */}
        {userLat && userLng && (
          <Marker position={[userLat, userLng]} icon={userLocationIcon}>
            <Popup>
              <div className="p-1 text-center">
                <span className="text-xs font-bold text-blue-600 flex items-center gap-1 justify-center">
                  <Navigation className="w-3.5 h-3.5" />
                  Your Detected Location
                </span>
              </div>
            </Popup>
          </Marker>
        )}

        {/* Car Listing Pins */}
        {cars.map((car) => (
          <Marker
            key={`car-${car.id}`}
            position={[car.latitude, car.longitude]}
            icon={createCustomCarIcon(car.price, car.source)}
          >
            <Popup>
              <div className="w-56 p-1 space-y-2">
                <div className="h-28 w-full rounded-lg overflow-hidden bg-slate-100">
                  <img
                    src={car.image_url}
                    alt={car.title}
                    className="w-full h-full object-cover"
                  />
                </div>
                <div>
                  <div className="flex items-center justify-between">
                    <span className="text-[10px] font-bold text-sky-600 uppercase">
                      {car.year} • {car.fuel_type}
                    </span>
                    <span className="text-xs font-black text-slate-900">
                      {formatINRLakh(car.price)}
                    </span>
                  </div>
                  <h4 className="text-xs font-bold text-slate-800 line-clamp-1">{car.title}</h4>
                  <p className="text-[11px] text-slate-500">
                    {car.km_driven.toLocaleString()} km • {car.distance_km} km away
                  </p>
                  <p className="text-[10px] text-teal-700 font-semibold mt-0.5">
                    Source: {car.source}
                  </p>
                </div>
                <Link
                  href={`/car/${car.id}`}
                  className="block w-full py-1.5 text-center text-xs font-bold bg-sky-600 text-white rounded-lg hover:bg-sky-700 transition-colors"
                >
                  View Details &rarr;
                </Link>
              </div>
            </Popup>
          </Marker>
        ))}

        {/* Independent Local Dealers */}
        {dealers.map((dealer) => (
          <Marker
            key={`dealer-${dealer.id}`}
            position={[dealer.latitude, dealer.longitude]}
            icon={dealerIcon}
          >
            <Popup>
              <div className="p-2 space-y-1 text-xs">
                <span className="px-2 py-0.5 rounded bg-emerald-100 text-emerald-800 font-bold text-[10px]">
                  Verified Local Dealer
                </span>
                <h4 className="font-bold text-slate-900">{dealer.business_name}</h4>
                <p className="text-slate-600">{dealer.address}</p>
                <p className="text-sky-600 font-medium">📞 {dealer.phone}</p>
                <div className="text-[11px] text-slate-500">
                  {dealer.distance_km} km away • ⭐ {dealer.rating} rating
                </div>
              </div>
            </Popup>
          </Marker>
        ))}
      </MapContainer>

      {/* Map Legend */}
      <div className="absolute top-4 right-4 z-[500] glass-card px-3 py-2 rounded-xl text-xs font-semibold text-slate-700 space-y-1.5 shadow-md">
        <div className="flex items-center gap-2">
          <span className="w-2.5 h-2.5 rounded-full bg-sky-600" />
          <span>Platform Listing</span>
        </div>
        <div className="flex items-center gap-2">
          <span className="w-2.5 h-2.5 rounded-full bg-teal-600" />
          <span>Local Dealer Car</span>
        </div>
        <div className="flex items-center gap-2">
          <span className="w-2.5 h-2.5 rounded-full bg-emerald-700" />
          <span>Dealer Location</span>
        </div>
      </div>
    </div>
  );
}
