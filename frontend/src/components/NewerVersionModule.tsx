'use client';

import React from 'react';
import Link from 'next/link';
import { motion } from 'framer-motion';
import { Sparkles, ArrowRight, Check, TrendingUp, ShieldCheck, Zap } from 'lucide-react';
import { NewerVersionSuggestion } from '@/types';
import { formatINRLakh, formatINR } from '@/lib/format';

interface NewerVersionModuleProps {
  suggestion: NewerVersionSuggestion;
}

export default function NewerVersionModule({ suggestion }: NewerVersionModuleProps) {
  if (!suggestion.has_suggestion || !suggestion.suggested_car) {
    return null;
  }

  const current = suggestion.current_car;
  const newer = suggestion.suggested_car;

  const priceDiff = suggestion.price_difference || 0;
  const isHigherPrice = priceDiff > 0;

  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.98 }}
      animate={{ opacity: 1, scale: 1 }}
      className="p-6 sm:p-8 rounded-3xl bg-gradient-to-br from-sky-50 via-teal-50/50 to-indigo-50 border-2 border-sky-200/80 shadow-xl relative overflow-hidden"
    >
      {/* Decorative gradient glow */}
      <div className="absolute top-0 right-0 w-64 h-64 bg-sky-400/10 rounded-full blur-3xl pointer-events-none -mr-20 -mt-20" />

      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
        <div className="flex items-center gap-3">
          <div className="w-12 h-12 rounded-2xl bg-gradient-to-tr from-sky-600 to-teal-500 text-white flex items-center justify-center shadow-lg shadow-sky-500/30">
            <Sparkles className="w-6 h-6 animate-pulse" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <span className="px-2.5 py-0.5 rounded-full text-[10px] font-extrabold uppercase tracking-wider bg-sky-600 text-white shadow-sm">
                Smart Upgrade Match
              </span>
              <span className="text-xs font-bold text-teal-700">
                +{suggestion.year_difference} Year(s) Newer
              </span>
            </div>
            <h3 className="text-lg sm:text-xl font-black text-slate-900 mt-0.5">
              Newer Version of this {newer.make} {newer.model} Available
            </h3>
          </div>
        </div>

        <Link
          href={`/car/${newer.id}`}
          className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-slate-900 hover:bg-sky-600 text-white font-bold text-sm shadow-md transition-all active:scale-95 shrink-0"
        >
          <span>View Newer Version</span>
          <ArrowRight className="w-4 h-4" />
        </Link>
      </div>

      {/* Comparison Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 bg-white/80 backdrop-blur-md p-5 rounded-2xl border border-slate-200">
        {/* Current Car Summary */}
        <div className="space-y-3 opacity-75 border-b md:border-b-0 md:border-r border-slate-200 pb-4 md:pb-0 md:pr-6">
          <span className="text-xs font-bold text-slate-500 uppercase tracking-wider">
            Current Listing You Are Viewing
          </span>
          <div className="flex items-center gap-3">
            <div className="w-16 h-12 rounded-lg bg-slate-100 overflow-hidden shrink-0">
              <img
                src={current?.image_url}
                alt={current?.title}
                className="w-full h-full object-cover"
              />
            </div>
            <div>
              <h4 className="text-sm font-bold text-slate-800">{current?.title}</h4>
              <p className="text-xs text-slate-500">
                {current?.year} • {current?.km_driven.toLocaleString()} km • {current ? formatINRLakh(current.price) : ''}
              </p>
            </div>
          </div>
        </div>

        {/* Suggested Newer Car */}
        <div className="space-y-3">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-sky-600 uppercase tracking-wider flex items-center gap-1">
              <TrendingUp className="w-3.5 h-3.5" />
              Recommended Upgrade ({newer.year})
            </span>
            <span className="text-sm font-black text-slate-900">
              {formatINRLakh(newer.price)}
              <span className="text-xs font-medium text-slate-500 ml-1">
                ({isHigherPrice ? `+${formatINRLakh(priceDiff)}` : `-${formatINRLakh(Math.abs(priceDiff))}`})
              </span>
            </span>
          </div>

          <div className="flex items-center gap-3">
            <div className="w-16 h-12 rounded-lg bg-slate-100 overflow-hidden shrink-0 border-2 border-sky-500 shadow-sm">
              <img
                src={newer.image_url}
                alt={newer.title}
                className="w-full h-full object-cover"
              />
            </div>
            <div>
              <h4 className="text-sm font-bold text-slate-900">{newer.title}</h4>
              <p className="text-xs text-teal-700 font-medium">
                {newer.km_driven.toLocaleString()} km ({newer.source}) • {newer.transmission}
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Key Upgrades Bullets */}
      <div className="mt-6 pt-4 border-t border-sky-200/60">
        <h4 className="text-xs font-bold text-slate-800 uppercase tracking-wider mb-3 flex items-center gap-1.5">
          <Zap className="w-4 h-4 text-amber-500" />
          Why choose this newer edition:
        </h4>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
          {suggestion.key_upgrades.map((upgrade, idx) => (
            <div
              key={idx}
              className="flex items-start gap-2 text-xs font-semibold text-slate-700 bg-white/60 p-2 rounded-xl border border-sky-100"
            >
              <div className="w-4 h-4 rounded-full bg-emerald-100 text-emerald-700 flex items-center justify-center shrink-0 mt-0.5">
                <Check className="w-3 h-3" />
              </div>
              <span>{upgrade}</span>
            </div>
          ))}
        </div>
      </div>
    </motion.div>
  );
}
