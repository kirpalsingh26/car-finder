export interface CarListing {
  id: number;
  title: string;
  make: string;
  model: string;
  variant?: string;
  year: number;
  price: number;
  km_driven: number;
  fuel_type: string;
  transmission: string;
  body_type: string;
  color?: string;
  city: string;
  locality?: string;
  latitude: number;
  longitude: number;
  source: string; // 'Cars24' | 'Spinny' | 'CarWale' | 'Local Dealer'
  dealer_name?: string;
  dealer_phone?: string;
  dealer_email?: string;
  dealer_address?: string;
  image_url: string;
  gallery: string[];
  listing_url?: string;
  dedup_cluster_id?: string;
  is_verified: boolean;
  featured: boolean;
  distance_km?: number;
  match_score?: number;
  created_at?: string;
}

export interface SearchFacets {
  makes: Record<string, number>;
  fuel_types: Record<string, number>;
  transmissions: Record<string, number>;
  sources: Record<string, number>;
  body_types: Record<string, number>;
}

export interface SearchResponse {
  total: number;
  page: number;
  page_size: number;
  results: CarListing[];
  user_location?: {
    latitude: number;
    longitude: number;
  };
  facets?: SearchFacets;
}

export interface NewerVersionSuggestion {
  has_suggestion: boolean;
  current_car?: CarListing;
  suggested_car?: CarListing;
  year_difference?: number;
  price_difference?: number;
  key_upgrades: string[];
}

export interface Dealer {
  id: number;
  name: string;
  business_name: string;
  phone: string;
  email: string;
  address: string;
  city: string;
  latitude: number;
  longitude: number;
  rating: number;
  verified: boolean;
  inventory_count: number;
  distance_km?: number;
  created_at?: string;
}
