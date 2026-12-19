'use client';

import React, { useState, useEffect } from 'react';
import { useParams, useRouter } from 'next/navigation';
import Link from 'next/link';
import {
  ArrowLeft,
  ShieldCheck,
  MapPin,
  Calendar,
  Fuel,
  Gauge,
  Sparkles,
  Phone,
  Mail,
  Share2,
  Heart,
  ChevronRight,
  CheckCircle2,
  Layers,
  Store,
} from 'lucide-react';
import { getCarDetails, getNewerVersionSuggestion } from '@/lib/api';
import { CarListing, NewerVersionSuggestion } from '@/types';
import { formatINRLakh, formatINR } from '@/lib/format';
import CarSpin3D from '@/components/CarSpin3D';
import NewerVersionModule from '@/components/NewerVersionModule';
import DealerContactModal from '@/components/DealerContactModal';

export default function CarDetailPage() {
  const params = useParams();
  const router = useRouter();
  const carId = params?.id ? String(params.id) : '';

  const [car, setCar] = useState<CarListing | null>(null);
  const [suggestion, setSuggestion] = useState<NewerVersionSuggestion | null>(null);
  const [activeImage, setActiveImage] = useState<string>('');
  const [activeTab, setActiveTab] = useState<'photos' | '3d'>('photos');
  const [isContactModalOpen, setIsContactModalOpen] = useState(false);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function loadCar() {
      if (!carId) return;
      try {
        setLoading(true);
        const [carData, suggestionData] = await Promise.all([
          getCarDetails(carId),
          getNewerVersionSuggestion(carId),
        ]);
        setCar(carData);
        setActiveImage(carData.image_url);
        setSuggestion(suggestionData);
      } catch (err) {
        console.error('Error fetching car:', err);
      } finally {
        setLoading(false);
      }
    }
    loadCar();
  }, [carId]);

  if (loading) {
    return (
      <div className="max-w-7xl mx-auto px-4 py-20 text-center space-y-4">
        <div className="w-10 h-10 rounded-full border-3 border-sky-600 border-t-transparent animate-spin mx-auto" />
        <p className="text-sm font-semibold text-slate-500">Loading car details & newer model suggestions...</p>
      </div>
    );
  }

  if (!car) {
    return (
      <div className="max-w-7xl mx-auto px-4 py-20 text-center space-y-4">
        <h2 className="text-2xl font-bold text-slate-900">Vehicle Not Found</h2>
        <p className="text-sm text-slate-500">This vehicle listing may have been sold or removed.</p>
        <Link
          href="/search"
          className="inline-block px-5 py-2.5 rounded-xl bg-sky-600 text-white font-bold text-sm"
        >
          &larr; Back to Car Search
        </Link>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      {/* Back Button & Breadcrumbs */}
      <div className="flex items-center justify-between">
        <button
          type="button"
          onClick={() => router.back()}
          className="inline-flex items-center gap-1.5 text-xs font-bold text-slate-600 hover:text-slate-900 glass-card px-3 py-1.5 rounded-xl transition-all"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Back to Search</span>
        </button>

        <div className="flex items-center gap-2 text-xs font-semibold text-slate-400">
          <span>Home</span>
          <ChevronRight className="w-3.5 h-3.5" />
          <span>{car.make}</span>
          <ChevronRight className="w-3.5 h-3.5" />
          <span className="text-slate-800 truncate max-w-[120px]">{car.model}</span>
        </div>
      </div>

      {/* --- TOP SECTION: TITLE, BADGES, PRICE --- */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-slate-200 pb-6">
        <div>
          <div className="flex flex-wrap items-center gap-2 mb-2">
            <span className="px-3 py-1 rounded-full text-xs font-bold bg-sky-100 text-sky-800 border border-sky-200 shadow-sm">
              {car.source === 'Local Dealer' ? '⭐ Verified Local Dealer' : `Source: ${car.source}`}
            </span>
            {car.is_verified && (
              <span className="inline-flex items-center gap-1 px-3 py-1 rounded-full text-xs font-bold bg-emerald-100 text-emerald-800 border border-emerald-200 shadow-sm">
                <ShieldCheck className="w-3.5 h-3.5" />
                Multi-Point Inspection Passed
              </span>
            )}
            <span className="text-xs font-semibold text-slate-500 flex items-center gap-1">
              <MapPin className="w-3.5 h-3.5 text-teal-600" />
              {car.locality || car.city}
            </span>
          </div>

          <h1 className="text-2xl sm:text-3xl lg:text-4xl font-black text-slate-950">
            {car.year} {car.make} {car.model}
          </h1>
          {car.variant && (
            <p className="text-sm sm:text-base text-slate-600 font-medium mt-1">
              {car.variant}
            </p>
          )}
        </div>

        <div className="text-left md:text-right space-y-1">
          <span className="text-xs font-bold text-slate-400 uppercase tracking-wider block">
            Aggregated Fair Price
          </span>
          <div className="text-3xl sm:text-4xl font-black text-slate-900">
            {formatINRLakh(car.price)}
          </div>
          <p className="text-xs text-slate-500 font-medium">
            Exact: {formatINR(car.price)}
          </p>
          <p className="text-xs text-emerald-600 font-semibold flex md:justify-end items-center gap-1">
            <CheckCircle2 className="w-3.5 h-3.5" /> Direct Dealer Price (No Middleman Commission)
          </p>
        </div>
      </div>

      {/* --- MEDIA & 3D VIEWER ROW --- */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* Left Column: Visuals (Photos vs 3D Spin Viewer) */}
        <div className="lg:col-span-8 space-y-4">
          {/* Visual Tab Switcher */}
          <div className="flex items-center gap-2 p-1 bg-slate-100 rounded-2xl w-fit border border-slate-200">
            <button
              type="button"
              onClick={() => setActiveTab('photos')}
              className={`px-4 py-2 rounded-xl text-xs font-bold transition-all ${
                activeTab === 'photos'
                  ? 'bg-white text-slate-900 shadow-sm'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              HD Gallery Photos
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('3d')}
              className={`px-4 py-2 rounded-xl text-xs font-bold transition-all flex items-center gap-1.5 ${
                activeTab === '3d'
                  ? 'bg-sky-600 text-white shadow-sm'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <Sparkles className="w-3.5 h-3.5" />
              Interactive 3D Spin Studio
            </button>
          </div>

          {activeTab === '3d' ? (
            <CarSpin3D carName={`${car.make} ${car.model}`} />
          ) : (
            <div className="space-y-3">
              <div className="h-80 sm:h-96 lg:h-[420px] rounded-3xl overflow-hidden bg-slate-100 border border-slate-200 relative group shadow-sm">
                <img
                  src={activeImage || car.image_url}
                  alt={car.title}
                  className="w-full h-full object-cover"
                />
              </div>

              {/* Gallery Thumbnails */}
              {car.gallery && car.gallery.length > 1 && (
                <div className="flex items-center gap-3 overflow-x-auto pb-2">
                  {car.gallery.map((img, idx) => (
                    <button
                      key={idx}
                      onClick={() => setActiveImage(img)}
                      className={`w-20 h-16 rounded-xl overflow-hidden shrink-0 border-2 transition-all ${
                        activeImage === img ? 'border-sky-600 ring-2 ring-sky-200' : 'border-slate-200 opacity-70'
                      }`}
                    >
                      <img src={img} alt="thumbnail" className="w-full h-full object-cover" />
                    </button>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* Highlights & Key Tech Specs */}
          <div className="glass-card rounded-3xl p-6 sm:p-8 space-y-6 border border-slate-200">
            <h3 className="text-base font-bold text-slate-900">Vehicle Overview & Specifications</h3>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
              <div className="bg-slate-50 p-4 rounded-2xl border border-slate-100 space-y-1">
                <span className="text-[11px] font-semibold text-slate-400 uppercase">Year</span>
                <p className="text-sm font-bold text-slate-900">{car.year}</p>
              </div>
              <div className="bg-slate-50 p-4 rounded-2xl border border-slate-100 space-y-1">
                <span className="text-[11px] font-semibold text-slate-400 uppercase">KM Driven</span>
                <p className="text-sm font-bold text-slate-900">{car.km_driven.toLocaleString()} km</p>
              </div>
              <div className="bg-slate-50 p-4 rounded-2xl border border-slate-100 space-y-1">
                <span className="text-[11px] font-semibold text-slate-400 uppercase">Fuel Type</span>
                <p className="text-sm font-bold text-slate-900">{car.fuel_type}</p>
              </div>
              <div className="bg-slate-50 p-4 rounded-2xl border border-slate-100 space-y-1">
                <span className="text-[11px] font-semibold text-slate-400 uppercase">Transmission</span>
                <p className="text-sm font-bold text-slate-900">{car.transmission}</p>
              </div>
              <div className="bg-slate-50 p-4 rounded-2xl border border-slate-100 space-y-1">
                <span className="text-[11px] font-semibold text-slate-400 uppercase">Body Style</span>
                <p className="text-sm font-bold text-slate-900">{car.body_type}</p>
              </div>
              <div className="bg-slate-50 p-4 rounded-2xl border border-slate-100 space-y-1">
                <span className="text-[11px] font-semibold text-slate-400 uppercase">Color</span>
                <p className="text-sm font-bold text-slate-900">{car.color || 'White'}</p>
              </div>
              <div className="bg-slate-50 p-4 rounded-2xl border border-slate-100 space-y-1">
                <span className="text-[11px] font-semibold text-slate-400 uppercase">Source Platform</span>
                <p className="text-sm font-bold text-slate-900">{car.source}</p>
              </div>
              <div className="bg-slate-50 p-4 rounded-2xl border border-slate-100 space-y-1">
                <span className="text-[11px] font-semibold text-slate-400 uppercase">Location</span>
                <p className="text-sm font-bold text-slate-900">{car.city}</p>
              </div>
            </div>
          </div>
        </div>

        {/* Right Column: Seller Information & Contact Actions */}
        <div className="lg:col-span-4 space-y-6">
          <div className="glass-card rounded-3xl p-6 sm:p-8 space-y-6 border border-slate-200 sticky top-24 shadow-lg">
            <div>
              <span className="text-xs font-bold text-slate-400 uppercase tracking-wider block mb-1">
                Seller Information
              </span>
              <h3 className="text-lg font-bold text-slate-900 flex items-center gap-2">
                <Store className="w-5 h-5 text-teal-600" />
                {car.dealer_name || `${car.source} Certified Partner`}
              </h3>
              <p className="text-xs text-slate-500 mt-1">{car.dealer_address || `${car.locality}, ${car.city}`}</p>
            </div>

            <div className="p-4 rounded-2xl bg-emerald-50/70 border border-emerald-200 text-xs text-emerald-900 space-y-2">
              <div className="flex items-center gap-2 font-bold">
                <ShieldCheck className="w-4 h-4 text-emerald-600 shrink-0" />
                <span>DreamCar Verified Guarantee</span>
              </div>
              <p className="text-[11px] text-emerald-800 leading-relaxed">
                Aggregated and checked against duplicate VIN records. Transparent dealer communication without middleman commissions.
              </p>
            </div>

            {/* Action Buttons */}
            <div className="space-y-3 pt-2">
              <button
                type="button"
                onClick={() => setIsContactModalOpen(true)}
                className="w-full py-4 rounded-2xl bg-gradient-to-r from-sky-600 via-teal-600 to-indigo-600 hover:from-sky-700 hover:to-indigo-700 text-white font-bold text-sm shadow-md shadow-sky-500/20 active:scale-95 transition-all flex items-center justify-center gap-2"
              >
                <Phone className="w-4 h-4" />
                <span>Contact Dealer / Book Test Drive</span>
              </button>

              <a
                href={car.listing_url || '#'}
                target="_blank"
                rel="noopener noreferrer"
                className="w-full py-3 rounded-2xl bg-slate-100 hover:bg-slate-200 text-slate-800 font-bold text-xs flex items-center justify-center gap-2 transition-colors"
              >
                <span>View Original Listing on {car.source}</span>
              </a>
            </div>
          </div>
        </div>
      </div>

      {/* --- "NEWER VERSION AVAILABLE" RECOMMENDATION MODULE --- */}
      {suggestion && suggestion.has_suggestion && (
        <section className="pt-4">
          <NewerVersionModule suggestion={suggestion} />
        </section>
      )}

      {/* Dealer Enquiry Modal */}
      <DealerContactModal
        car={car}
        isOpen={isContactModalOpen}
        onClose={() => setIsContactModalOpen(false)}
      />
    </div>
  );
}
