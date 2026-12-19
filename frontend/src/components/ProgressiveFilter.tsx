'use client';

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Search,
  Fuel,
  Gauge,
  Calendar,
  DollarSign,
  ArrowRight,
  Sparkles,
  CheckCircle2,
  SlidersHorizontal,
  ChevronRight,
} from 'lucide-react';
import { formatINRLakh, formatINR } from '@/lib/format';

export default function ProgressiveFilter({ initialCity = 'Delhi' }: { initialCity?: string }) {
  const router = useRouter();

  // Step state: 0 = Quick Search / Make, 1 = Fuel Type, 2 = Transmission, 3 = Year Range, 4 = KM Driven & Price
  const [currentStep, setCurrentStep] = useState(0);

  const [searchQuery, setSearchQuery] = useState('');
  const [selectedFuel, setSelectedFuel] = useState<string>('');
  const [selectedTransmission, setSelectedTransmission] = useState<string>('');
  const [yearRange, setYearRange] = useState<[number, number]>([2019, 2025]);
  const [maxKm, setMaxKm] = useState<number>(60000);
  const [maxPrice, setMaxPrice] = useState<number>(5000000); // 50 Lakhs

  const fuelOptions = [
    { label: 'All Fuels', value: '' },
    { label: 'Petrol', value: 'Petrol', icon: '⛽' },
    { label: 'Electric EV', value: 'Electric', icon: '⚡' },
    { label: 'Hybrid', value: 'Hybrid', icon: '🔋' },
    { label: 'Diesel', value: 'Diesel', icon: '🛢️' },
  ];

  const transmissionOptions = [
    { label: 'All Transmissions', value: '' },
    { label: 'Automatic (AT/DCT/CVT)', value: 'Automatic', desc: 'Effortless city driving' },
    { label: 'Manual (MT)', value: 'Manual', desc: 'Direct driver control' },
  ];

  const handleExecuteSearch = () => {
    const params = new URLSearchParams();
    if (searchQuery.trim()) params.set('q', searchQuery.trim());
    if (selectedFuel) params.set('fuel_type', selectedFuel);
    if (selectedTransmission) params.set('transmission', selectedTransmission);
    if (yearRange[0]) params.set('year_min', String(yearRange[0]));
    if (yearRange[1]) params.set('year_max', String(yearRange[1]));
    if (maxKm) params.set('km_max', String(maxKm));
    if (maxPrice && maxPrice < 10000000) params.set('price_max', String(maxPrice));

    router.push(`/search?${params.toString()}`);
  };

  const steps = [
    { title: 'Search Model', subtitle: 'Type car make, model or variant' },
    { title: 'Fuel Type', subtitle: 'Choose preferred powertrain' },
    { title: 'Transmission', subtitle: 'Select gearbox type' },
    { title: 'Year Range', subtitle: 'Filter by manufacturing year' },
    { title: 'Usage & Budget', subtitle: 'Max odometer reading & price' },
  ];

  return (
    <div className="w-full max-w-4xl mx-auto glass-card rounded-3xl p-6 sm:p-8 relative shadow-2xl">
      {/* Step Indicators */}
      <div className="flex items-center justify-between mb-8 overflow-x-auto pb-2 scrollbar-none">
        {steps.map((step, idx) => {
          const isActive = idx === currentStep;
          const isDone = idx < currentStep;
          return (
            <div
              key={idx}
              onClick={() => setCurrentStep(idx)}
              className={`flex items-center gap-2 cursor-pointer transition-all ${
                isActive ? 'opacity-100 scale-105' : isDone ? 'opacity-80' : 'opacity-40'
              }`}
            >
              <div
                className={`w-7 h-7 rounded-full flex items-center justify-center text-xs font-bold transition-all ${
                  isActive
                    ? 'bg-sky-600 text-white shadow-md shadow-sky-500/30 ring-4 ring-sky-100'
                    : isDone
                    ? 'bg-emerald-500 text-white'
                    : 'bg-slate-200 text-slate-600'
                }`}
              >
                {isDone ? <CheckCircle2 className="w-4 h-4" /> : idx + 1}
              </div>
              <div className="hidden sm:block text-left">
                <p className="text-xs font-bold text-slate-800 leading-tight">{step.title}</p>
                <p className="text-[10px] text-slate-400 leading-tight">{step.subtitle}</p>
              </div>
              {idx < steps.length - 1 && (
                <ChevronRight className="w-4 h-4 text-slate-300 mx-1 hidden sm:block" />
              )}
            </div>
          );
        })}
      </div>

      {/* Interactive Step Content */}
      <AnimatePresence mode="wait">
        {currentStep === 0 && (
          <motion.div
            key="step0"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            transition={{ duration: 0.25 }}
            className="space-y-6"
          >
            <div className="relative">
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && setCurrentStep(1)}
                placeholder="What car are you looking for? (e.g. Creta SX, Tesla Model Y, BMW X3, RAV4...)"
                className="w-full pl-13 pr-32 py-4 rounded-2xl bg-white border-2 border-slate-200 focus:border-sky-500 focus:ring-4 focus:ring-sky-100 text-base sm:text-lg text-slate-900 shadow-inner transition-all placeholder:text-slate-400"
                autoFocus
              />
              <Search className="w-6 h-6 text-sky-500 absolute left-4.5 top-4.5" />
              <button
                type="button"
                onClick={() => setCurrentStep(1)}
                className="absolute right-3 top-2.5 bottom-2.5 px-5 rounded-xl bg-sky-600 hover:bg-sky-700 text-white font-semibold text-sm flex items-center gap-1.5 shadow-sm active:scale-95 transition-all"
              >
                <span>Next</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>

            {/* Quick Popular Model Chips */}
            <div>
              <span className="text-xs font-semibold text-slate-400 uppercase tracking-wider block mb-2">
                Popular Searches in India:
              </span>
              <div className="flex flex-wrap gap-2">
                {['Hyundai Creta', 'Tata Nexon EV', 'Mahindra XUV700', 'Mahindra Thar', 'Toyota Fortuner', 'BMW X3', 'Kia Seltos', 'Grand Vitara'].map((car) => (
                  <button
                    key={car}
                    type="button"
                    onClick={() => {
                      setSearchQuery(car);
                      setCurrentStep(1);
                    }}
                    className="px-3.5 py-1.5 rounded-full text-xs font-semibold bg-slate-100 hover:bg-sky-50 hover:text-sky-700 text-slate-700 border border-slate-200 transition-all hover:border-sky-300 shadow-sm"
                  >
                    {car}
                  </button>
                ))}
              </div>
            </div>
          </motion.div>
        )}

        {currentStep === 1 && (
          <motion.div
            key="step1"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            className="space-y-6"
          >
            <h3 className="text-sm font-bold text-slate-800">Select Fuel / Powertrain:</h3>
            <div className="grid grid-cols-2 sm:grid-cols-5 gap-3">
              {fuelOptions.map((opt) => (
                <button
                  key={opt.value}
                  type="button"
                  onClick={() => {
                    setSelectedFuel(opt.value);
                    setCurrentStep(2);
                  }}
                  className={`p-4 rounded-2xl border-2 text-center transition-all flex flex-col items-center justify-center gap-2 ${
                    selectedFuel === opt.value
                      ? 'border-sky-600 bg-sky-50 text-sky-900 shadow-md ring-2 ring-sky-200'
                      : 'border-slate-200 bg-white hover:border-slate-300 text-slate-700'
                  }`}
                >
                  <span className="text-2xl">{opt.icon || '🚗'}</span>
                  <span className="text-xs font-bold">{opt.label}</span>
                </button>
              ))}
            </div>
          </motion.div>
        )}

        {currentStep === 2 && (
          <motion.div
            key="step2"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            className="space-y-6"
          >
            <h3 className="text-sm font-bold text-slate-800">Select Gearbox / Transmission:</h3>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              {transmissionOptions.map((opt) => (
                <button
                  key={opt.value}
                  type="button"
                  onClick={() => {
                    setSelectedTransmission(opt.value);
                    setCurrentStep(3);
                  }}
                  className={`p-5 rounded-2xl border-2 text-left transition-all ${
                    selectedTransmission === opt.value
                      ? 'border-sky-600 bg-sky-50 text-sky-900 shadow-md ring-2 ring-sky-200'
                      : 'border-slate-200 bg-white hover:border-slate-300 text-slate-700'
                  }`}
                >
                  <div className="flex items-center justify-between mb-1">
                    <span className="text-sm font-bold">{opt.label}</span>
                    <Gauge className="w-4 h-4 text-sky-500" />
                  </div>
                  <p className="text-xs text-slate-500">{opt.desc || 'Any transmission type'}</p>
                </button>
              ))}
            </div>
          </motion.div>
        )}

        {currentStep === 3 && (
          <motion.div
            key="step3"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            className="space-y-6"
          >
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-bold text-slate-800">Manufacturing Year Range:</h3>
              <span className="text-sm font-bold text-sky-600">
                {yearRange[0]} — {yearRange[1]}
              </span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-2">
                <label className="text-xs font-semibold text-slate-500">Minimum Year:</label>
                <input
                  type="range"
                  min="2016"
                  max="2024"
                  step="1"
                  value={yearRange[0]}
                  onChange={(e) =>
                    setYearRange([Math.min(Number(e.target.value), yearRange[1]), yearRange[1]])
                  }
                  className="w-full accent-sky-600"
                />
                <span className="text-xs font-bold text-slate-700">{yearRange[0]}</span>
              </div>
              <div className="space-y-2">
                <label className="text-xs font-semibold text-slate-500">Maximum Year:</label>
                <input
                  type="range"
                  min="2018"
                  max="2025"
                  step="1"
                  value={yearRange[1]}
                  onChange={(e) =>
                    setYearRange([yearRange[0], Math.max(Number(e.target.value), yearRange[0])])
                  }
                  className="w-full accent-sky-600"
                />
                <span className="text-xs font-bold text-slate-700">{yearRange[1]}</span>
              </div>
            </div>

            <div className="pt-2 flex justify-end">
              <button
                type="button"
                onClick={() => setCurrentStep(4)}
                className="px-6 py-2.5 rounded-xl bg-sky-600 hover:bg-sky-700 text-white font-semibold text-sm flex items-center gap-2"
              >
                <span>Continue</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </motion.div>
        )}

        {currentStep === 4 && (
          <motion.div
            key="step4"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            className="space-y-6"
          >
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
              {/* Max KM */}
              <div className="space-y-3 bg-white p-5 rounded-2xl border border-slate-200">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-slate-700 flex items-center gap-1.5">
                    <Gauge className="w-4 h-4 text-teal-500" />
                    Max KM Driven
                  </span>
                  <span className="text-xs font-bold text-teal-600">
                    Up to {maxKm.toLocaleString()} km
                  </span>
                </div>
                <input
                  type="range"
                  min="10000"
                  max="100000"
                  step="5000"
                  value={maxKm}
                  onChange={(e) => setMaxKm(Number(e.target.value))}
                  className="w-full accent-teal-600"
                />
              </div>

              {/* Max Price */}
              <div className="space-y-3 bg-white p-5 rounded-2xl border border-slate-200">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-slate-700 flex items-center gap-1.5">
                    <span className="text-sky-600 font-extrabold text-sm">₹</span>
                    Max Budget
                  </span>
                  <span className="text-xs font-bold text-sky-600">
                    {formatINRLakh(maxPrice)}
                  </span>
                </div>
                <input
                  type="range"
                  min="300000"
                  max="8000000"
                  step="100000"
                  value={maxPrice}
                  onChange={(e) => setMaxPrice(Number(e.target.value))}
                  className="w-full accent-sky-600"
                />
              </div>
            </div>

            <div className="pt-4 flex items-center justify-between">
              <button
                type="button"
                onClick={() => setCurrentStep(3)}
                className="text-xs font-semibold text-slate-500 hover:text-slate-800"
              >
                &larr; Back to Year
              </button>
              <button
                type="button"
                onClick={handleExecuteSearch}
                className="px-8 py-3.5 rounded-2xl bg-gradient-to-r from-sky-600 via-teal-600 to-indigo-600 hover:from-sky-700 hover:to-indigo-700 text-white font-bold text-base shadow-lg shadow-sky-500/25 flex items-center gap-2 active:scale-95 transition-all"
              >
                <Sparkles className="w-5 h-5" />
                <span>Search Aggregated Cars</span>
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
