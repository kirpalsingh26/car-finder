'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { motion } from 'framer-motion';
import {
  Compass,
  Sparkles,
  ShieldCheck,
  Zap,
  MapPin,
  ArrowRight,
  TrendingUp,
  Layers,
  Store,
  CheckCircle,
} from 'lucide-react';
import Hero3DCar from '@/components/Hero3DCar';
import ProgressiveFilter from '@/components/ProgressiveFilter';
import LocationPicker from '@/components/LocationPicker';
import CarCard from '@/components/CarCard';
import { CarListing, Dealer } from '@/types';
import { searchCars, getNearbyDealers } from '@/lib/api';

export default function HomePage() {
  const [currentCity, setCurrentCity] = useState('Delhi');
  const [userCoords, setUserCoords] = useState({ lat: 28.6139, lng: 77.2090 });
  const [featuredCars, setFeaturedCars] = useState<CarListing[]>([]);
  const [nearbyDealers, setNearbyDealers] = useState<Dealer[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function loadData() {
      try {
        setLoading(true);
        const [carsRes, dealersRes] = await Promise.all([
          searchCars({ lat: userCoords.lat, lng: userCoords.lng, page_size: 6, radius_km: 150 }),
          getNearbyDealers(userCoords.lat, userCoords.lng, 150),
        ]);
        setFeaturedCars(carsRes.results || []);
        setNearbyDealers(dealersRes || []);
      } catch (err) {
        console.error('Error loading home data:', err);
      } finally {
        setLoading(false);
      }
    }
    loadData();
  }, [userCoords]);

  const handleLocationChange = (loc: { latitude: number; longitude: number; city: string }) => {
    setCurrentCity(loc.city);
    setUserCoords({ lat: loc.latitude, lng: loc.longitude });
  };

  return (
    <div className="space-y-24 pb-20 overflow-hidden">
      {/* --- HERO SECTION --- */}
      <section className="relative pt-8 sm:pt-14 pb-12 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto">
        {/* Soft background ambient gradient */}
        <div className="absolute top-1/4 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] sm:w-[900px] h-[400px] bg-gradient-to-tr from-sky-200/40 via-teal-100/30 to-indigo-100/40 rounded-full blur-3xl -z-10 pointer-events-none" />

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
          {/* Left Column: Headline & Value Proposition */}
          <div className="lg:col-span-6 space-y-6 text-center lg:text-left">
            <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full glass-card text-xs font-semibold text-slate-800 shadow-sm">
              <span className="flex h-2 w-2 rounded-full bg-emerald-500 animate-ping" />
              <span>Multi-Platform Used Car Aggregator</span>
              <span className="text-slate-300">|</span>
              <LocationPicker
                currentCity={currentCity}
                onLocationChange={handleLocationChange}
              />
            </div>

            <h1 className="text-4xl sm:text-5xl lg:text-6xl font-black tracking-tight text-slate-950 leading-[1.12]">
              Find your <span className="bg-gradient-to-r from-sky-600 via-teal-600 to-indigo-600 bg-clip-text text-transparent">dream car</span> nearby, at the true best price.
            </h1>

            <p className="text-base sm:text-lg text-slate-600 max-w-xl mx-auto lg:mx-0 leading-relaxed font-normal">
              One search connects all inventory from <strong>Cars24</strong>, <strong>Spinny</strong>, <strong>CarWale</strong>, and <strong>certified local dealerships</strong>, deduplicated and ranked by distance.
            </p>

            {/* Platform Badges */}
            <div className="pt-2 flex flex-wrap items-center justify-center lg:justify-start gap-3">
              <span className="text-xs font-bold text-slate-400 uppercase tracking-wider">
                Aggregating:
              </span>
              <span className="px-3 py-1 rounded-full text-xs font-bold bg-white text-orange-600 border border-orange-200 shadow-sm">
                Cars24
              </span>
              <span className="px-3 py-1 rounded-full text-xs font-bold bg-white text-amber-600 border border-amber-200 shadow-sm">
                Spinny
              </span>
              <span className="px-3 py-1 rounded-full text-xs font-bold bg-white text-blue-600 border border-blue-200 shadow-sm">
                CarWale
              </span>
              <span className="px-3 py-1 rounded-full text-xs font-bold bg-white text-teal-700 border border-teal-200 shadow-sm">
                ⭐ Local Dealers
              </span>
            </div>
          </div>

          {/* Right Column: 3D Car Visualizer Canvas */}
          <div className="lg:col-span-6 relative">
            <Hero3DCar />
          </div>
        </div>

        {/* Progressive Multi-Step Search Wizard */}
        <div className="mt-12 sm:mt-16">
          <ProgressiveFilter initialCity={currentCity} />
        </div>
      </section>

      {/* --- FEATURED NEARBY CARS SECTION --- */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8">
          <div>
            <div className="flex items-center gap-2 text-xs font-bold text-sky-600 uppercase tracking-wider mb-1">
              <Sparkles className="w-4 h-4" />
              <span>Hyperlocal Discoveries</span>
            </div>
            <h2 className="text-2xl sm:text-3xl font-black text-slate-900">
              Trending Matches Near {currentCity}
            </h2>
          </div>

          <Link
            href={`/search?lat=${userCoords.lat}&lng=${userCoords.lng}`}
            className="inline-flex items-center gap-2 text-sm font-bold text-sky-600 hover:text-sky-700 group"
          >
            <span>Explore All Aggregated Cars</span>
            <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
          </Link>
        </div>

        {loading ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {[1, 2, 3, 4, 5, 6].map((n) => (
              <div key={n} className="h-80 rounded-2xl bg-slate-200/60 animate-pulse" />
            ))}
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {featuredCars.map((car) => (
              <CarCard key={car.id} car={car} />
            ))}
          </div>
        )}
      </section>

      {/* --- HOW DREAMCAR FINDER WORKS --- */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center max-w-2xl mx-auto mb-12">
          <span className="text-xs font-bold text-sky-600 uppercase tracking-wider">
            Built for smart buyers
          </span>
          <h2 className="text-3xl font-black text-slate-900 mt-1">
            Why DreamCar Finder is Different
          </h2>
          <p className="text-slate-600 text-sm sm:text-base mt-2">
            No more switching tabs across 5 platforms or visiting disconnected dealer lots.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          <div className="glass-card rounded-3xl p-8 space-y-4 relative group hover:shadow-xl transition-all">
            <div className="w-12 h-12 rounded-2xl bg-sky-100 text-sky-600 flex items-center justify-center font-bold text-xl">
              <Layers className="w-6 h-6" />
            </div>
            <h3 className="text-lg font-bold text-slate-900">1. Cross-Platform Deduplication</h3>
            <p className="text-sm text-slate-600 leading-relaxed">
              Our RapidFuzz deduplication engine identifies duplicate listings across platforms so you never waste time looking at the same car twice.
            </p>
          </div>

          <div className="glass-card rounded-3xl p-8 space-y-4 relative group hover:shadow-xl transition-all">
            <div className="w-12 h-12 rounded-2xl bg-teal-100 text-teal-600 flex items-center justify-center font-bold text-xl">
              <MapPin className="w-6 h-6" />
            </div>
            <h3 className="text-lg font-bold text-slate-900">2. Proximity & Match Ranking</h3>
            <p className="text-sm text-slate-600 leading-relaxed">
              Every listing is ranked by physical distance from your current location with live interactive map views of dealership locations.
            </p>
          </div>

          <div className="glass-card rounded-3xl p-8 space-y-4 relative group hover:shadow-xl transition-all">
            <div className="w-12 h-12 rounded-2xl bg-indigo-100 text-indigo-600 flex items-center justify-center font-bold text-xl">
              <Zap className="w-6 h-6" />
            </div>
            <h3 className="text-lg font-bold text-slate-900">3. "Newer Version" Suggestion</h3>
            <p className="text-sm text-slate-600 leading-relaxed">
              For any car you view, our recommendation engine checks our aggregated database to suggest newer years and upgraded trims with direct price comparisons.
            </p>
          </div>
        </div>
      </section>

      {/* --- LOCAL DEALER DIRECTORY SHOWCASE --- */}
      {nearbyDealers.length > 0 && (
        <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="glass-card rounded-3xl p-8 sm:p-10 border border-teal-200/70 bg-gradient-to-r from-teal-50/50 via-white to-sky-50/50">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 mb-8">
              <div>
                <span className="text-xs font-bold uppercase tracking-wider text-teal-700 flex items-center gap-1.5">
                  <Store className="w-4 h-4" />
                  Verified Dealer Network
                </span>
                <h2 className="text-2xl sm:text-3xl font-black text-slate-900 mt-1">
                  Local Dealerships Near {currentCity}
                </h2>
                <p className="text-sm text-slate-600 mt-1">
                  Support independent local car dealerships with direct contact & verified inventories.
                </p>
              </div>

              <Link
                href="/dealer"
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-teal-700 hover:bg-teal-800 text-white font-bold text-sm shadow-md transition-all shrink-0 active:scale-95"
              >
                <span>Dealer Sign-Up & Listing</span>
                <ArrowRight className="w-4 h-4" />
              </Link>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              {nearbyDealers.map((dealer) => (
                <div
                  key={dealer.id}
                  className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm hover:border-teal-300 transition-all space-y-2"
                >
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold text-teal-700">⭐ {dealer.rating}</span>
                    <span className="text-[10px] font-semibold text-slate-500">
                      {dealer.distance_km} km away
                    </span>
                  </div>
                  <h4 className="text-sm font-bold text-slate-900 line-clamp-1">
                    {dealer.business_name}
                  </h4>
                  <p className="text-xs text-slate-500 line-clamp-1">{dealer.address}</p>
                  <p className="text-xs font-semibold text-sky-600 pt-1">📞 {dealer.phone}</p>
                </div>
              ))}
            </div>
          </div>
        </section>
      )}
    </div>
  );
}
