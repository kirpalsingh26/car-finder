'use client';

import React, { useState, useEffect, Suspense } from 'react';
import { useSearchParams, useRouter } from 'next/navigation';
import {
  Search,
  SlidersHorizontal,
  Map,
  Grid,
  MapPin,
  Sparkles,
  RotateCcw,
  ArrowUpDown,
  Filter,
  X,
  Store,
} from 'lucide-react';
import CarCard from '@/components/CarCard';
import LocationPicker from '@/components/LocationPicker';
import MapResultsView from '@/components/MapResultsView';
import { searchCars, getNearbyDealers } from '@/lib/api';
import { CarListing, Dealer, SearchResponse } from '@/types';
import { formatINRLakh, formatINR } from '@/lib/format';

function SearchContent() {
  const searchParams = useSearchParams();
  const router = useRouter();

  // Search filter states from URL
  const [query, setQuery] = useState(searchParams.get('q') || '');
  const [make, setMake] = useState(searchParams.get('make') || '');
  const [fuelType, setFuelType] = useState(searchParams.get('fuel_type') || '');
  const [transmission, setTransmission] = useState(searchParams.get('transmission') || '');
  const [source, setSource] = useState(searchParams.get('source') || '');
  const [yearMin, setYearMin] = useState<number>(Number(searchParams.get('year_min')) || 2015);
  const [yearMax, setYearMax] = useState<number>(Number(searchParams.get('year_max')) || 2026);
  const [maxKm, setMaxKm] = useState<number>(Number(searchParams.get('km_max')) || 150000);
  const [maxPrice, setMaxPrice] = useState<number>(Number(searchParams.get('price_max')) || 10000000);
  const [sortBy, setSortBy] = useState(searchParams.get('sort_by') || 'best_match');
  const [radiusKm, setRadiusKm] = useState<number>(Number(searchParams.get('radius_km')) || 0); // 0 = all distances

  // User location
  const [cityName, setCityName] = useState(searchParams.get('city') || 'Delhi');
  const [userCoords, setUserCoords] = useState({
    lat: Number(searchParams.get('lat')) || 28.6139,
    lng: Number(searchParams.get('lng')) || 77.2090,
  });

  // UI view toggle: 'grid' | 'map' | 'split'
  const [viewMode, setViewMode] = useState<'grid' | 'map' | 'split'>('grid');
  const [showMobileFilter, setShowMobileFilter] = useState(false);

  // Data states
  const [searchData, setSearchData] = useState<SearchResponse | null>(null);
  const [dealers, setDealers] = useState<Dealer[]>([]);
  const [loading, setLoading] = useState(true);

  // Fetch results whenever filters or coordinates change
  useEffect(() => {
    async function executeSearch() {
      setLoading(true);
      try {
        const params: Record<string, any> = {
          q: query.trim() || undefined,
          make: make || undefined,
          fuel_type: fuelType || undefined,
          transmission: transmission || undefined,
          source: source || undefined,
          year_min: yearMin > 2015 ? yearMin : undefined,
          year_max: yearMax < 2026 ? yearMax : undefined,
          km_max: maxKm < 150000 ? maxKm : undefined,
          price_max: maxPrice < 100000 ? maxPrice : undefined,
          sort_by: sortBy,
          radius_km: radiusKm > 0 ? radiusKm : undefined,
          lat: userCoords.lat,
          lng: userCoords.lng,
          page_size: 40,
        };

        const [resultsRes, dealersRes] = await Promise.all([
          searchCars(params),
          getNearbyDealers(userCoords.lat, userCoords.lng, radiusKm),
        ]);

        setSearchData(resultsRes);
        setDealers(dealersRes);
      } catch (err) {
        console.error('Search failed:', err);
      } finally {
        setLoading(false);
      }
    }

    executeSearch();
  }, [
    query,
    make,
    fuelType,
    transmission,
    source,
    yearMin,
    yearMax,
    maxKm,
    maxPrice,
    sortBy,
    radiusKm,
    userCoords,
  ]);

  const handleLocationChange = (loc: { latitude: number; longitude: number; city: string }) => {
    setCityName(loc.city);
    setUserCoords({ lat: loc.latitude, lng: loc.longitude });
  };

  const handleResetFilters = () => {
    setQuery('');
    setMake('');
    setFuelType('');
    setTransmission('');
    setSource('');
    setYearMin(2015);
    setYearMax(2026);
    setMaxKm(150000);
    setMaxPrice(100000);
    setRadiusKm(0);
    setSortBy('best_match');
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
      {/* Top Search Bar & Header Controls */}
      <div className="glass-card rounded-3xl p-4 sm:p-6 shadow-sm border border-slate-200">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          {/* Main search keyword input */}
          <div className="relative flex-1">
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search by make, model, variant, body type... (e.g. Creta, Model Y, BMW, SUV)"
              className="w-full pl-11 pr-4 py-3 rounded-2xl bg-white border border-slate-200 focus:outline-none focus:ring-2 focus:ring-sky-500 text-sm font-medium text-slate-800 shadow-inner"
            />
            <Search className="w-5 h-5 text-slate-400 absolute left-3.5 top-3.5" />
            {query && (
              <button
                onClick={() => setQuery('')}
                className="absolute right-3.5 top-3.5 text-xs text-slate-400 hover:text-slate-600"
              >
                Clear
              </button>
            )}
          </div>

          {/* Location Picker & View Switcher */}
          <div className="flex items-center gap-3 self-end md:self-auto">
            <LocationPicker
              currentCity={cityName}
              onLocationChange={handleLocationChange}
            />

            {/* View Mode Toggle Buttons */}
            <div className="flex items-center bg-slate-100 p-1 rounded-2xl border border-slate-200">
              <button
                type="button"
                onClick={() => setViewMode('grid')}
                className={`p-2 rounded-xl text-xs font-semibold flex items-center gap-1.5 transition-all ${
                  viewMode === 'grid'
                    ? 'bg-white text-slate-900 shadow-sm'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
                title="Grid View"
              >
                <Grid className="w-4 h-4" />
                <span className="hidden sm:inline">Grid</span>
              </button>
              <button
                type="button"
                onClick={() => setViewMode('split')}
                className={`p-2 rounded-xl text-xs font-semibold flex items-center gap-1.5 transition-all ${
                  viewMode === 'split'
                    ? 'bg-white text-slate-900 shadow-sm'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
                title="Split Map + List"
              >
                <SlidersHorizontal className="w-4 h-4" />
                <span className="hidden sm:inline">Split</span>
              </button>
              <button
                type="button"
                onClick={() => setViewMode('map')}
                className={`p-2 rounded-xl text-xs font-semibold flex items-center gap-1.5 transition-all ${
                  viewMode === 'map'
                    ? 'bg-white text-slate-900 shadow-sm'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
                title="Full Map View"
              >
                <Map className="w-4 h-4" />
                <span className="hidden sm:inline">Map</span>
              </button>
            </div>
          </div>
        </div>

        {/* Quick Filter Tags Bar */}
        <div className="flex flex-wrap items-center justify-between gap-3 mt-4 pt-4 border-t border-slate-100">
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-xs font-bold text-slate-400 uppercase tracking-wider mr-1">
              Source:
            </span>
            {['', 'Cars24', 'Spinny', 'CarWale', 'Local Dealer'].map((src) => (
              <button
                key={src}
                type="button"
                onClick={() => setSource(src)}
                className={`px-3 py-1 rounded-full text-xs font-semibold transition-all ${
                  source === src
                    ? 'bg-slate-900 text-white shadow-sm'
                    : 'bg-white text-slate-600 border border-slate-200 hover:border-slate-300'
                }`}
              >
                {src === '' ? 'All Sources' : src === 'Local Dealer' ? '⭐ Local Dealer' : src}
              </button>
            ))}
          </div>

          {/* Sort By Dropdown */}
          <div className="flex items-center gap-2">
            <span className="text-xs font-bold text-slate-500 flex items-center gap-1">
              <ArrowUpDown className="w-3.5 h-3.5" /> Sort:
            </span>
            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value)}
              className="px-3 py-1.5 rounded-xl bg-white border border-slate-200 text-xs font-semibold text-slate-800 focus:outline-none focus:ring-2 focus:ring-sky-500 shadow-sm"
            >
              <option value="best_match">Best Match & Proximity</option>
              <option value="distance">Nearest Distance (km)</option>
              <option value="price_asc">Price: Low to High</option>
              <option value="price_desc">Price: High to Low</option>
              <option value="year_desc">Year: Newest First</option>
              <option value="km_asc">KM Driven: Lowest</option>
            </select>
          </div>
        </div>
      </div>

      {/* Main Results Body with Sidebar & Grid/Map Views */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* --- DESKTOP FILTER SIDEBAR --- */}
        <aside className="hidden lg:block lg:col-span-3 space-y-6">
          <div className="glass-card rounded-3xl p-6 space-y-6 border border-slate-200 sticky top-24">
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-bold text-slate-900 flex items-center gap-2">
                <Filter className="w-4 h-4 text-sky-600" />
                Refine Search
              </h3>
              <button
                type="button"
                onClick={handleResetFilters}
                className="text-xs text-sky-600 hover:text-sky-700 font-semibold flex items-center gap-1"
              >
                <RotateCcw className="w-3 h-3" />
                Reset
              </button>
            </div>

            {/* Fuel Type */}
            <div className="space-y-2">
              <label className="text-xs font-bold text-slate-700 uppercase tracking-wider block">
                Fuel Type
              </label>
              <div className="grid grid-cols-2 gap-1.5">
                {['', 'Petrol', 'Electric', 'Hybrid', 'Diesel'].map((fuel) => (
                  <button
                    key={fuel}
                    type="button"
                    onClick={() => setFuelType(fuel)}
                    className={`px-3 py-1.5 rounded-xl text-xs font-medium text-left transition-all ${
                      fuelType === fuel
                        ? 'bg-sky-600 text-white font-bold shadow-sm'
                        : 'bg-slate-50 hover:bg-slate-100 text-slate-700'
                    }`}
                  >
                    {fuel === '' ? 'All Fuels' : fuel}
                  </button>
                ))}
              </div>
            </div>

            {/* Transmission */}
            <div className="space-y-2">
              <label className="text-xs font-bold text-slate-700 uppercase tracking-wider block">
                Transmission
              </label>
              <div className="grid grid-cols-2 gap-1.5">
                {['', 'Automatic', 'Manual'].map((trans) => (
                  <button
                    key={trans}
                    type="button"
                    onClick={() => setTransmission(trans)}
                    className={`px-3 py-1.5 rounded-xl text-xs font-medium text-left transition-all ${
                      transmission === trans
                        ? 'bg-sky-600 text-white font-bold shadow-sm'
                        : 'bg-slate-50 hover:bg-slate-100 text-slate-700'
                    }`}
                  >
                    {trans === '' ? 'Any' : trans}
                  </button>
                ))}
              </div>
            </div>

            {/* Year Range */}
            <div className="space-y-2">
              <div className="flex justify-between text-xs font-bold text-slate-700">
                <span>Min Year:</span>
                <span className="text-sky-600">{yearMin}</span>
              </div>
              <input
                type="range"
                min="2016"
                max="2024"
                step="1"
                value={yearMin}
                onChange={(e) => setYearMin(Number(e.target.value))}
                className="w-full accent-sky-600"
              />
            </div>

            {/* Max KM Driven */}
            <div className="space-y-2">
              <div className="flex justify-between text-xs font-bold text-slate-700">
                <span>Max KM:</span>
                <span className="text-teal-600">
                  {maxKm < 150000 ? `${maxKm.toLocaleString()} km` : 'Any KM'}
                </span>
              </div>
              <input
                type="range"
                min="10000"
                max="150000"
                step="5000"
                value={maxKm}
                onChange={(e) => setMaxKm(Number(e.target.value))}
                className="w-full accent-teal-600"
              />
            </div>

            {/* Max Budget (INR) */}
            <div className="space-y-2">
              <div className="flex justify-between text-xs font-bold text-slate-700">
                <span>Max Budget:</span>
                <span className="text-sky-600 font-bold">
                  {maxPrice < 10000000 ? formatINRLakh(maxPrice) : 'Any Price'}
                </span>
              </div>
              <input
                type="range"
                min="500000"
                max="10000000"
                step="250000"
                value={maxPrice}
                onChange={(e) => setMaxPrice(Number(e.target.value))}
                className="w-full accent-sky-600"
              />
            </div>

            {/* Search Radius KM */}
            <div className="space-y-2">
              <div className="flex justify-between text-xs font-bold text-slate-700">
                <span>Search Radius:</span>
                <span className="text-indigo-600">{radiusKm > 0 ? `${radiusKm} km` : 'All distances'}</span>
              </div>
              <input
                type="range"
                min="0"
                max="250"
                step="25"
                value={radiusKm}
                onChange={(e) => setRadiusKm(Number(e.target.value))}
                className="w-full accent-indigo-600"
              />
            </div>
          </div>
        </aside>

        {/* --- RESULTS CONTENT AREA --- */}
        <main
          className={`${
            viewMode === 'split'
              ? 'lg:col-span-9'
              : viewMode === 'map'
              ? 'lg:col-span-12'
              : 'lg:col-span-9'
          } space-y-6`}
        >
          {/* Results Summary Bar */}
          <div className="flex items-center justify-between text-xs text-slate-500 px-1">
            <p>
              Showing{' '}
              <strong className="text-slate-900 font-bold">
                {searchData?.total || 0}
              </strong>{' '}
              used cars near <strong className="text-slate-900">{cityName}</strong>
            </p>
            {searchData?.facets?.sources && (
              <div className="hidden sm:flex items-center gap-3">
                {Object.entries(searchData.facets.sources).map(([src, count]) => (
                  <span key={src} className="text-[11px]">
                    {src}: <strong className="text-slate-700">{count}</strong>
                  </span>
                ))}
              </div>
            )}
          </div>

          {/* VIEW RENDERERS */}
          {viewMode === 'map' ? (
            <div className="h-[650px] w-full">
              <MapResultsView
                cars={searchData?.results || []}
                dealers={dealers}
                centerLat={userCoords.lat}
                centerLng={userCoords.lng}
                userLat={userCoords.lat}
                userLng={userCoords.lng}
              />
            </div>
          ) : viewMode === 'split' ? (
            <div className="grid grid-cols-1 xl:grid-cols-12 gap-6">
              {/* Left column: List of car cards */}
              <div className="xl:col-span-6 space-y-4 max-h-[750px] overflow-y-auto pr-2">
                {loading ? (
                  <div className="space-y-4">
                    {[1, 2, 3].map((n) => (
                      <div key={n} className="h-44 rounded-2xl bg-slate-200/70 animate-pulse" />
                    ))}
                  </div>
                ) : searchData?.results.length === 0 ? (
                  <div className="text-center py-12 glass-card rounded-2xl">
                    <p className="text-slate-600 font-bold">No matching listings found.</p>
                    <button
                      onClick={handleResetFilters}
                      className="mt-2 text-xs font-semibold text-sky-600 underline"
                    >
                      Reset filters
                    </button>
                  </div>
                ) : (
                  searchData?.results.map((car) => <CarCard key={car.id} car={car} />)
                )}
              </div>

              {/* Right column: Interactive Map */}
              <div className="xl:col-span-6 h-[500px] xl:h-[750px] sticky top-24">
                <MapResultsView
                  cars={searchData?.results || []}
                  dealers={dealers}
                  centerLat={userCoords.lat}
                  centerLng={userCoords.lng}
                  userLat={userCoords.lat}
                  userLng={userCoords.lng}
                />
              </div>
            </div>
          ) : (
            /* Standard Grid View */
            <div>
              {loading ? (
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                  {[1, 2, 3, 4, 5, 6].map((n) => (
                    <div key={n} className="h-80 rounded-2xl bg-slate-200/70 animate-pulse" />
                  ))}
                </div>
              ) : searchData?.results.length === 0 ? (
                <div className="text-center py-16 glass-card rounded-3xl space-y-4 max-w-lg mx-auto p-8 border border-slate-200">
                  <div className="w-14 h-14 rounded-2xl bg-gradient-to-tr from-sky-500 to-teal-500 text-white flex items-center justify-center mx-auto shadow-md">
                    <Search className="w-7 h-7" />
                  </div>
                  <h3 className="text-xl font-bold text-slate-900">No cars found matching specific filters</h3>
                  <p className="text-xs text-slate-500 leading-relaxed">
                    Some filters (like specific transmission or strict year limits) may be narrowing the results. Click below to view all aggregated inventory across all sources.
                  </p>
                  <div className="pt-2">
                    <button
                      onClick={handleResetFilters}
                      className="px-6 py-3 rounded-2xl text-xs font-bold bg-gradient-to-r from-sky-600 to-teal-600 hover:from-sky-700 hover:to-teal-700 text-white shadow-md active:scale-95 transition-all"
                    >
                      ✨ Show All Aggregated Cars (Reset Filters)
                    </button>
                  </div>
                </div>
              ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                  {searchData?.results.map((car) => (
                    <CarCard key={car.id} car={car} />
                  ))}
                </div>
              )}
            </div>
          )}
        </main>
      </div>
    </div>
  );
}

export default function SearchPage() {
  return (
    <Suspense
      fallback={
        <div className="max-w-7xl mx-auto px-4 py-16 text-center">
          <div className="w-8 h-8 rounded-full border-2 border-sky-500 border-t-transparent animate-spin mx-auto" />
        </div>
      }
    >
      <SearchContent />
    </Suspense>
  );
}
