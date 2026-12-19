import React from 'react';
import Link from 'next/link';
import { Compass, ShieldCheck, Zap, MapPin, Heart } from 'lucide-react';

export default function Footer() {
  return (
    <footer className="bg-white border-t border-slate-200 mt-20">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
          {/* Brand info */}
          <div className="space-y-4">
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 rounded-lg bg-gradient-to-tr from-sky-500 to-teal-500 flex items-center justify-center text-white">
                <Compass className="w-4 h-4" />
              </div>
              <span className="text-lg font-bold text-slate-900">DreamCar Finder</span>
            </div>
            <p className="text-sm text-slate-500 leading-relaxed">
              Hyperlocal car search aggregator. Discover used cars across leading platforms and verified local dealerships ranked by proximity and match quality.
            </p>
          </div>

          {/* Aggregated Platforms */}
          <div>
            <h4 className="text-xs font-bold uppercase tracking-wider text-slate-900 mb-4">
              Integrated Platforms
            </h4>
            <ul className="space-y-2 text-sm text-slate-600">
              <li className="flex items-center gap-2">
                <span className="w-2 h-2 rounded-full bg-orange-500" />
                Cars24 Certified Hubs
              </li>
              <li className="flex items-center gap-2">
                <span className="w-2 h-2 rounded-full bg-amber-500" />
                Spinny Assured Yards
              </li>
              <li className="flex items-center gap-2">
                <span className="w-2 h-2 rounded-full bg-blue-600" />
                CarWale Verified Desk
              </li>
              <li className="flex items-center gap-2">
                <span className="w-2 h-2 rounded-full bg-teal-500" />
                Local Independent Dealers
              </li>
            </ul>
          </div>

          {/* Features */}
          <div>
            <h4 className="text-xs font-bold uppercase tracking-wider text-slate-900 mb-4">
              Key Features
            </h4>
            <ul className="space-y-2 text-sm text-slate-600">
              <li className="flex items-center gap-2">
                <ShieldCheck className="w-4 h-4 text-sky-500" />
                Cross-Platform Deduplication
              </li>
              <li className="flex items-center gap-2">
                <MapPin className="w-4 h-4 text-teal-500" />
                Geospatial Distance Ranking
              </li>
              <li className="flex items-center gap-2">
                <Zap className="w-4 h-4 text-indigo-500" />
                Newer Version Suggestions
              </li>
            </ul>
          </div>

          {/* Quick links */}
          <div>
            <h4 className="text-xs font-bold uppercase tracking-wider text-slate-900 mb-4">
              For Dealers
            </h4>
            <p className="text-sm text-slate-500 mb-3">
              Are you an independent car dealer? Self-list your vehicles directly to local buyers.
            </p>
            <Link
              href="/dealer"
              className="inline-block text-sm font-semibold text-sky-600 hover:text-sky-700 underline"
            >
              Access Dealer Portal &rarr;
            </Link>
          </div>
        </div>

        <div className="border-t border-slate-100 mt-10 pt-6 flex flex-col sm:flex-row items-center justify-between text-xs text-slate-400">
          <p>© {new Date().getFullYear()} DreamCar Finder MVP. All rights reserved.</p>
          <p className="flex items-center gap-1 mt-2 sm:mt-0">
            Crafted with modern light design & 3D WebGL
          </p>
        </div>
      </div>
    </footer>
  );
}
