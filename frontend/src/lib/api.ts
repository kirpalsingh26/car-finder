import { SearchResponse, CarListing, NewerVersionSuggestion, Dealer } from '@/types';

const API_BASE = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000/api';

export async function searchCars(params: Record<string, any>): Promise<SearchResponse> {
  const query = new URLSearchParams();
  Object.entries(params).forEach(([key, val]) => {
    if (val !== undefined && val !== null && val !== '') {
      query.append(key, String(val));
    }
  });

  const res = await fetch(`${API_BASE}/cars/search?${query.toString()}`, {
    cache: 'no-store'
  });
  if (!res.ok) {
    throw new Error(`Failed to search cars: ${res.statusText}`);
  }
  return res.json();
}

export async function getCarDetails(id: number | string): Promise<CarListing> {
  const res = await fetch(`${API_BASE}/cars/${id}`, {
    cache: 'no-store'
  });
  if (!res.ok) {
    throw new Error(`Failed to get car details: ${res.statusText}`);
  }
  return res.json();
}

export async function getNewerVersionSuggestion(id: number | string): Promise<NewerVersionSuggestion> {
  const res = await fetch(`${API_BASE}/cars/${id}/newer-version`, {
    cache: 'no-store'
  });
  if (!res.ok) {
    throw new Error(`Failed to fetch newer version recommendation: ${res.statusText}`);
  }
  return res.json();
}

export async function getNearbyDealers(lat?: number, lng?: number, radiusKm: number = 50): Promise<Dealer[]> {
  const query = new URLSearchParams();
  if (lat) query.append('lat', String(lat));
  if (lng) query.append('lng', String(lng));
  query.append('radius_km', String(radiusKm));

  const res = await fetch(`${API_BASE}/dealers/nearby?${query.toString()}`, {
    cache: 'no-store'
  });
  if (!res.ok) {
    return [];
  }
  return res.json();
}

export async function registerDealer(data: any): Promise<Dealer> {
  const res = await fetch(`${API_BASE}/dealers/register`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(data)
  });
  if (!res.ok) {
    throw new Error('Failed to register dealer');
  }
  return res.json();
}

export async function submitDealerListing(data: any): Promise<CarListing> {
  const res = await fetch(`${API_BASE}/dealers/listings`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(data)
  });
  if (!res.ok) {
    throw new Error('Failed to submit listing');
  }
  return res.json();
}

export async function geocodeLocation(query: string) {
  const res = await fetch(`${API_BASE}/geocode?q=${encodeURIComponent(query)}`);
  if (!res.ok) return null;
  return res.json();
}

export async function reverseGeocode(lat: number, lng: number) {
  const res = await fetch(`${API_BASE}/reverse-geocode?lat=${lat}&lng=${lng}`);
  if (!res.ok) return null;
  return res.json();
}
