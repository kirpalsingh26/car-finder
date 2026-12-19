'use client';

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import {
  Store,
  Sparkles,
  PlusCircle,
  ShieldCheck,
  CheckCircle2,
  Upload,
  Image as ImageIcon,
  DollarSign,
  Gauge,
  MapPin,
  Car,
  Check,
} from 'lucide-react';
import { submitDealerListing, registerDealer } from '@/lib/api';
import CarCard from '@/components/CarCard';

export default function DealerPortalPage() {
  const router = useRouter();

  // Form states
  const [businessName, setBusinessName] = useState('Delhi NCR Car Studio');
  const [dealerName, setDealerName] = useState('Rohit Verma');
  const [dealerPhone, setDealerPhone] = useState('+91 98110 54321');
  const [dealerEmail, setDealerEmail] = useState('rohit@delhicarstudio.com');
  const [dealerAddress, setDealerAddress] = useState('Ring Road, South Extension Part II, New Delhi');
  const [city, setCity] = useState('Delhi');
  const [locality, setLocality] = useState('South Extension');

  // Car listing details
  const [make, setMake] = useState('Hyundai');
  const [model, setModel] = useState('Creta');
  const [variant, setVariant] = useState('SX (O) 1.5 Turbo DCT');
  const [year, setYear] = useState<number>(2023);
  const [price, setPrice] = useState<number>(1650000);
  const [kmDriven, setKmDriven] = useState<number>(14500);
  const [fuelType, setFuelType] = useState('Petrol');
  const [transmission, setTransmission] = useState('Automatic');
  const [bodyType, setBodyType] = useState('SUV');
  const [color, setColor] = useState('Polar White');
  const [imageUrl, setImageUrl] = useState(
    'https://images.unsplash.com/photo-1549399542-7e3f8b79c341?auto=format&fit=crop&w=1200&q=80'
  );

  const [submitting, setSubmitting] = useState(false);
  const [successResult, setSuccessResult] = useState<any>(null);

  // Live preview mockup
  const previewCar = {
    id: 9999,
    title: `${year} ${make} ${model} ${variant}`.trim(),
    make,
    model,
    variant,
    year: Number(year),
    price: Number(price),
    km_driven: Number(kmDriven),
    fuel_type: fuelType,
    transmission,
    body_type: bodyType,
    color,
    city,
    locality,
    latitude: 28.6139,
    longitude: 77.2090,
    source: 'Local Dealer',
    dealer_name: businessName,
    dealer_phone: dealerPhone,
    dealer_email: dealerEmail,
    dealer_address: dealerAddress,
    image_url: imageUrl,
    gallery: [imageUrl],
    is_verified: true,
    featured: true,
    distance_km: 1.2,
    match_score: 100,
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      // 1. Register / Update dealer record
      await registerDealer({
        name: dealerName,
        business_name: businessName,
        phone: dealerPhone,
        email: dealerEmail,
        address: dealerAddress,
        city,
        latitude: 28.6139,
        longitude: 77.2090
      });

      // 2. Submit listing directly into aggregator database
      const createdListing = await submitDealerListing({
        make,
        model,
        variant,
        year: Number(year),
        price: Number(price),
        km_driven: Number(kmDriven),
        fuel_type: fuelType,
        transmission,
        body_type: bodyType,
        color,
        city,
        locality,
        latitude: 28.6139,
        longitude: 77.2090,
        dealer_name: businessName,
        dealer_phone: dealerPhone,
        dealer_email: dealerEmail,
        dealer_address: dealerAddress,
        image_url: imageUrl,
        gallery: [imageUrl],
        source: 'Local Dealer',
      });

      setSuccessResult(createdListing);
    } catch (err) {
      console.error('Submission failed:', err);
      alert('Failed to publish listing. Please check backend connection.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-10">
      {/* Header Banner */}
      <div className="glass-card rounded-3xl p-8 sm:p-10 bg-gradient-to-r from-sky-50 via-teal-50/60 to-indigo-50 border border-teal-200 shadow-lg relative overflow-hidden">
        <div className="max-w-3xl space-y-3">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full text-xs font-bold bg-teal-600 text-white shadow-sm">
            <Store className="w-3.5 h-3.5" />
            <span>Local Dealer Direct Hub</span>
          </div>
          <h1 className="text-3xl sm:text-4xl font-black text-slate-900">
            List Your Dealership Inventory on DreamCar Finder
          </h1>
          <p className="text-sm sm:text-base text-slate-600 leading-relaxed">
            Gain immediate hyperlocal reach among active car buyers in your city. Direct buyer enquiries with zero brokerage or listing fees.
          </p>
        </div>
      </div>

      {successResult ? (
        <div className="glass-card rounded-3xl p-8 sm:p-12 text-center max-w-2xl mx-auto space-y-6 animate-in fade-in zoom-in-95">
          <div className="w-20 h-20 rounded-full bg-emerald-100 text-emerald-600 flex items-center justify-center mx-auto shadow-md">
            <CheckCircle2 className="w-12 h-12" />
          </div>
          <h2 className="text-2xl sm:text-3xl font-black text-slate-900">
            Car Successfully Published!
          </h2>
          <p className="text-sm text-slate-600">
            Your vehicle has been indexed and is now visible in the search aggregator with the{' '}
            <span className="font-bold text-teal-700">⭐ Verified Local Dealer</span> badge.
          </p>
          <div className="flex flex-col sm:flex-row items-center justify-center gap-4 pt-4">
            <button
              type="button"
              onClick={() => router.push(`/car/${successResult.id}`)}
              className="w-full sm:w-auto px-6 py-3 rounded-xl bg-sky-600 hover:bg-sky-700 text-white font-bold text-sm shadow-md"
            >
              View Live Car Page &rarr;
            </button>
            <button
              type="button"
              onClick={() => {
                setSuccessResult(null);
                setVariant('');
              }}
              className="w-full sm:w-auto px-6 py-3 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-800 font-bold text-sm"
            >
              List Another Car
            </button>
          </div>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10">
          {/* Left Column: Form */}
          <div className="lg:col-span-7">
            <form onSubmit={handleSubmit} className="space-y-8">
              {/* Step 1: Dealership Information */}
              <div className="glass-card rounded-3xl p-6 sm:p-8 space-y-5 border border-slate-200">
                <div className="flex items-center gap-2 border-b border-slate-100 pb-3">
                  <div className="w-7 h-7 rounded-full bg-teal-600 text-white flex items-center justify-center text-xs font-bold">
                    1
                  </div>
                  <h3 className="text-base font-bold text-slate-900">Dealer Business Profile</h3>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="text-xs font-bold text-slate-700 block mb-1">
                      Dealership / Business Name
                    </label>
                    <input
                      type="text"
                      required
                      value={businessName}
                      onChange={(e) => setBusinessName(e.target.value)}
                      className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-xs font-medium focus:ring-2 focus:ring-sky-500"
                    />
                  </div>

                  <div>
                    <label className="text-xs font-bold text-slate-700 block mb-1">
                      Dealer Contact Person
                    </label>
                    <input
                      type="text"
                      required
                      value={dealerName}
                      onChange={(e) => setDealerName(e.target.value)}
                      className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-xs font-medium focus:ring-2 focus:ring-sky-500"
                    />
                  </div>

                  <div>
                    <label className="text-xs font-bold text-slate-700 block mb-1">
                      Business Phone Number
                    </label>
                    <input
                      type="text"
                      required
                      value={dealerPhone}
                      onChange={(e) => setDealerPhone(e.target.value)}
                      className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-xs font-medium focus:ring-2 focus:ring-sky-500"
                    />
                  </div>

                  <div>
                    <label className="text-xs font-bold text-slate-700 block mb-1">
                      Business Email
                    </label>
                    <input
                      type="email"
                      required
                      value={dealerEmail}
                      onChange={(e) => setDealerEmail(e.target.value)}
                      className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-xs font-medium focus:ring-2 focus:ring-sky-500"
                    />
                  </div>

                  <div className="sm:col-span-2">
                    <label className="text-xs font-bold text-slate-700 block mb-1">
                      Lot / Showroom Address
                    </label>
                    <input
                      type="text"
                      required
                      value={dealerAddress}
                      onChange={(e) => setDealerAddress(e.target.value)}
                      className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-xs font-medium focus:ring-2 focus:ring-sky-500"
                    />
                  </div>
                </div>
              </div>

              {/* Step 2: Car Specifications */}
              <div className="glass-card rounded-3xl p-6 sm:p-8 space-y-5 border border-slate-200">
                <div className="flex items-center gap-2 border-b border-slate-100 pb-3">
                  <div className="w-7 h-7 rounded-full bg-sky-600 text-white flex items-center justify-center text-xs font-bold">
                    2
                  </div>
                  <h3 className="text-base font-bold text-slate-900">Vehicle Specifications</h3>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="text-xs font-bold text-slate-700 block mb-1">Make / Brand</label>
                    <input
                      type="text"
                      required
                      value={make}
                      onChange={(e) => setMake(e.target.value)}
                      className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-xs font-medium focus:ring-2 focus:ring-sky-500"
                    />
                  </div>

                  <div>
                    <label className="text-xs font-bold text-slate-700 block mb-1">Model Name</label>
                    <input
                      type="text"
                      required
                      value={model}
                      onChange={(e) => setModel(e.target.value)}
                      className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-xs font-medium focus:ring-2 focus:ring-sky-500"
                    />
                  </div>

                  <div>
                    <label className="text-xs font-bold text-slate-700 block mb-1">Variant / Trim</label>
                    <input
                      type="text"
                      value={variant}
                      onChange={(e) => setVariant(e.target.value)}
                      placeholder="e.g. SX Turbo DCT, M Sport, AWD"
                      className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-xs font-medium focus:ring-2 focus:ring-sky-500"
                    />
                  </div>

                  <div>
                    <label className="text-xs font-bold text-slate-700 block mb-1">Manufacturing Year</label>
                    <input
                      type="number"
                      required
                      min="2010"
                      max="2026"
                      value={year}
                      onChange={(e) => setYear(Number(e.target.value))}
                      className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-xs font-medium focus:ring-2 focus:ring-sky-500"
                    />
                  </div>

                  <div>
                    <label className="text-xs font-bold text-slate-700 block mb-1">Asking Price (₹ INR)</label>
                    <input
                      type="number"
                      required
                      min="50000"
                      step="10000"
                      value={price}
                      onChange={(e) => setPrice(Number(e.target.value))}
                      className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-xs font-medium focus:ring-2 focus:ring-sky-500"
                    />
                  </div>

                  <div>
                    <label className="text-xs font-bold text-slate-700 block mb-1">Odometer (KM Driven)</label>
                    <input
                      type="number"
                      required
                      min="0"
                      value={kmDriven}
                      onChange={(e) => setKmDriven(Number(e.target.value))}
                      className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-xs font-medium focus:ring-2 focus:ring-sky-500"
                    />
                  </div>

                  <div>
                    <label className="text-xs font-bold text-slate-700 block mb-1">Fuel Type</label>
                    <select
                      value={fuelType}
                      onChange={(e) => setFuelType(e.target.value)}
                      className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-xs font-medium focus:ring-2 focus:ring-sky-500 bg-white"
                    >
                      <option value="Petrol">Petrol / Gasoline</option>
                      <option value="Electric">Electric (EV)</option>
                      <option value="Hybrid">Hybrid</option>
                      <option value="Diesel">Diesel</option>
                    </select>
                  </div>

                  <div>
                    <label className="text-xs font-bold text-slate-700 block mb-1">Transmission</label>
                    <select
                      value={transmission}
                      onChange={(e) => setTransmission(e.target.value)}
                      className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-xs font-medium focus:ring-2 focus:ring-sky-500 bg-white"
                    >
                      <option value="Automatic">Automatic (AT / DCT / CVT)</option>
                      <option value="Manual">Manual</option>
                    </select>
                  </div>

                  <div>
                    <label className="text-xs font-bold text-slate-700 block mb-1">Body Style</label>
                    <select
                      value={bodyType}
                      onChange={(e) => setBodyType(e.target.value)}
                      className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-xs font-medium focus:ring-2 focus:ring-sky-500 bg-white"
                    >
                      <option value="SUV">SUV</option>
                      <option value="Sedan">Sedan</option>
                      <option value="Hatchback">Hatchback</option>
                    </select>
                  </div>

                  <div>
                    <label className="text-xs font-bold text-slate-700 block mb-1">Vehicle Color</label>
                    <input
                      type="text"
                      value={color}
                      onChange={(e) => setColor(e.target.value)}
                      className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-xs font-medium focus:ring-2 focus:ring-sky-500"
                    />
                  </div>

                  <div className="sm:col-span-2">
                    <label className="text-xs font-bold text-slate-700 block mb-1">
                      Vehicle High-Res Photo URL
                    </label>
                    <input
                      type="url"
                      required
                      value={imageUrl}
                      onChange={(e) => setImageUrl(e.target.value)}
                      className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-xs font-medium focus:ring-2 focus:ring-sky-500"
                    />
                  </div>
                </div>
              </div>

              {/* Submit Button */}
              <button
                type="submit"
                disabled={submitting}
                className="w-full py-4 rounded-2xl bg-gradient-to-r from-sky-600 via-teal-600 to-indigo-600 hover:from-sky-700 hover:to-indigo-700 text-white font-bold text-base shadow-xl shadow-sky-500/25 active:scale-95 transition-all flex items-center justify-center gap-2 disabled:opacity-50"
              >
                <PlusCircle className="w-5 h-5" />
                <span>{submitting ? 'Publishing to Aggregator...' : 'Publish Car to Aggregator Index'}</span>
              </button>
            </form>
          </div>

          {/* Right Column: Live Card Preview */}
          <div className="lg:col-span-5 space-y-4">
            <div className="sticky top-24 space-y-4">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-slate-400 uppercase tracking-wider flex items-center gap-1.5">
                  <Sparkles className="w-3.5 h-3.5 text-sky-500" />
                  Live Marketplace Preview
                </span>
                <span className="text-[11px] font-semibold text-emerald-600">
                  Updates in real-time
                </span>
              </div>

              <div className="p-4 rounded-3xl bg-slate-100/70 border border-slate-200">
                <CarCard car={previewCar} />
              </div>

              <div className="p-4 rounded-2xl bg-sky-50/80 border border-sky-200 text-xs text-sky-900 space-y-1">
                <p className="font-bold flex items-center gap-1.5">
                  <ShieldCheck className="w-4 h-4 text-sky-600" />
                  Direct Aggregator Verification
                </p>
                <p className="text-[11px] text-sky-800 leading-relaxed">
                  Your listing will be instantly discoverable by nearby buyers based on geolocation coordinates and matching filters.
                </p>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
