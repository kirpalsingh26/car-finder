'use client';

import React from 'react';
import Link from 'next/link';
import { motion } from 'framer-motion';
import { MapPin, Fuel, Gauge, Calendar, ShieldCheck, ArrowUpRight, Sparkles } from 'lucide-react';
import { CarListing } from '@/types';
import { formatINRLakh, formatINR } from '@/lib/format';

interface CarCardProps {
  car: CarListing;
  priority?: boolean;
}

export default function CarCard({ car }: CarCardProps) {
  const getSourceBadgeStyle = (source: string) => {
    switch (source?.toLowerCase()) {
      case 'cars24':
        return 'bg-orange-50 text-orange-700 border-orange-200';
      case 'spinny':
        return 'bg-amber-50 text-amber-700 border-amber-200';
      case 'carwale':
        return 'bg-blue-50 text-blue-700 border-blue-200';
      case 'local dealer':
        return 'bg-teal-50 text-teal-800 border-teal-200 font-bold';
      default:
        return 'bg-slate-50 text-slate-700 border-slate-200';
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 15 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3 }}
      whileHover={{ y: -4 }}
      className="glass-card rounded-2xl overflow-hidden group hover:shadow-xl transition-all duration-300 flex flex-col h-full bg-white border border-slate-200/90"
    >
      {/* Image & Badges */}
      <div className="relative h-48 sm:h-52 w-full overflow-hidden bg-slate-100">
        <img
          src={car.image_url}
          alt={car.title}
          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
          loading="lazy"
        />

        {/* Source Badge */}
        <div className="absolute top-3 left-3 flex items-center gap-1.5">
          <span
            className={`px-2.5 py-1 rounded-full text-[11px] font-semibold border backdrop-blur-md shadow-sm ${getSourceBadgeStyle(
              car.source
            )}`}
          >
            {car.source === 'Local Dealer' ? '⭐ Local Dealer' : car.source}
          </span>
          {car.is_verified && (
            <span className="p-1 rounded-full bg-emerald-500 text-white shadow-sm" title="Verified Inspection">
              <ShieldCheck className="w-3.5 h-3.5" />
            </span>
          )}
        </div>

        {/* Distance Badge */}
        {car.distance_km !== undefined && (
          <div className="absolute top-3 right-3">
            <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-semibold bg-white/90 backdrop-blur-md text-slate-800 border border-slate-200 shadow-sm">
              <MapPin className="w-3 h-3 text-teal-600" />
              {car.distance_km < 1 ? 'Within 1 km' : `${car.distance_km} km away`}
            </span>
          </div>
        )}

        {/* Match score if high */}
        {car.match_score && car.match_score >= 90 && (
          <div className="absolute bottom-3 left-3">
            <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded text-[10px] font-bold bg-sky-600 text-white shadow">
              <Sparkles className="w-3 h-3" />
              {car.match_score}% Match
            </span>
          </div>
        )}
      </div>

      {/* Content Section */}
      <div className="p-4 sm:p-5 flex-1 flex flex-col justify-between space-y-4">
        <div>
          {/* Year & Make/Model Header */}
          <div className="flex items-start justify-between gap-2">
            <div>
              <span className="text-xs font-semibold text-sky-600 uppercase tracking-wider">
                {car.year} • {car.body_type}
              </span>
              <h3 className="text-base sm:text-lg font-bold text-slate-900 line-clamp-1 group-hover:text-sky-600 transition-colors">
                {car.make} {car.model}
              </h3>
              {car.variant && (
                <p className="text-xs text-slate-500 line-clamp-1 font-medium -mt-0.5">
                  {car.variant}
                </p>
              )}
            </div>
            <div className="text-right">
              <span className="text-lg font-black text-slate-900 block leading-tight">
                {formatINRLakh(car.price)}
              </span>
              <span className="text-[10px] text-slate-400 block">
                {formatINR(car.price)}
              </span>
            </div>
          </div>

          {/* Quick Specs Grid */}
          <div className="grid grid-cols-3 gap-2 mt-4 pt-3 border-t border-slate-100 text-slate-600 text-xs">
            <div className="flex items-center gap-1.5 bg-slate-50 p-1.5 rounded-lg border border-slate-100">
              <Gauge className="w-3.5 h-3.5 text-teal-500 shrink-0" />
              <span className="truncate font-medium">{car.km_driven.toLocaleString()} km</span>
            </div>
            <div className="flex items-center gap-1.5 bg-slate-50 p-1.5 rounded-lg border border-slate-100">
              <Fuel className="w-3.5 h-3.5 text-sky-500 shrink-0" />
              <span className="truncate font-medium">{car.fuel_type}</span>
            </div>
            <div className="flex items-center gap-1.5 bg-slate-50 p-1.5 rounded-lg border border-slate-100">
              <span className="text-[10px] font-bold text-indigo-500">⚙️</span>
              <span className="truncate font-medium">{car.transmission}</span>
            </div>
          </div>
        </div>

        {/* Footer info & CTA */}
        <div className="pt-2 border-t border-slate-100 flex items-center justify-between">
          <div className="text-xs text-slate-500 flex items-center gap-1">
            <MapPin className="w-3.5 h-3.5 text-slate-400" />
            <span className="truncate max-w-[130px] font-medium">{car.locality || car.city}</span>
          </div>

          <Link
            href={`/car/${car.id}`}
            className="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl text-xs font-bold bg-slate-100 hover:bg-sky-600 hover:text-white text-slate-800 transition-all active:scale-95"
          >
            <span>View Details</span>
            <ArrowUpRight className="w-3.5 h-3.5" />
          </Link>
        </div>
      </div>
    </motion.div>
  );
}
