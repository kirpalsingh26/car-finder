from datetime import datetime, timezone
from typing import Optional, List, Any
import json
from pydantic import BaseModel, Field
from sqlalchemy import Integer, String, Float, Boolean, DateTime, Text
from sqlalchemy.orm import DeclarativeBase, Mapped, mapped_column

class Base(DeclarativeBase):
    pass

class ListingModel(Base):
    __tablename__ = "listings"

    id: Mapped[int] = mapped_column(Integer, primary_key=True, index=True, autoincrement=True)
    title: Mapped[str] = mapped_column(String(255), nullable=False, index=True)
    make: Mapped[str] = mapped_column(String(100), nullable=False, index=True)
    model: Mapped[str] = mapped_column(String(100), nullable=False, index=True)
    variant: Mapped[Optional[str]] = mapped_column(String(100), nullable=True)
    year: Mapped[int] = mapped_column(Integer, nullable=False, index=True)
    price: Mapped[float] = mapped_column(Float, nullable=False, index=True)
    km_driven: Mapped[int] = mapped_column(Integer, nullable=False, index=True)
    fuel_type: Mapped[str] = mapped_column(String(50), nullable=False, index=True)  # Petrol, Diesel, Electric, Hybrid, CNG
    transmission: Mapped[str] = mapped_column(String(50), nullable=False, index=True) # Manual, Automatic
    body_type: Mapped[str] = mapped_column(String(50), nullable=False, default="SUV", index=True) # SUV, Sedan, Hatchback
    color: Mapped[Optional[str]] = mapped_column(String(50), nullable=True, default="White")
    city: Mapped[str] = mapped_column(String(100), nullable=False, default="San Francisco", index=True)
    locality: Mapped[Optional[str]] = mapped_column(String(150), nullable=True)
    latitude: Mapped[float] = mapped_column(Float, nullable=False, index=True)
    longitude: Mapped[float] = mapped_column(Float, nullable=False, index=True)
    source: Mapped[str] = mapped_column(String(100), nullable=False, default="Cars24", index=True) # Cars24, Spinny, CarWale, Local Dealer
    dealer_name: Mapped[Optional[str]] = mapped_column(String(150), nullable=True)
    dealer_phone: Mapped[Optional[str]] = mapped_column(String(50), nullable=True)
    dealer_email: Mapped[Optional[str]] = mapped_column(String(150), nullable=True)
    dealer_address: Mapped[Optional[str]] = mapped_column(String(255), nullable=True)
    image_url: Mapped[str] = mapped_column(Text, nullable=False)
    gallery: Mapped[Optional[str]] = mapped_column(Text, nullable=True) # JSON array of image URLs
    listing_url: Mapped[Optional[str]] = mapped_column(Text, nullable=True)
    dedup_cluster_id: Mapped[Optional[str]] = mapped_column(String(100), nullable=True, index=True)
    is_verified: Mapped[bool] = mapped_column(Boolean, default=True)
    featured: Mapped[bool] = mapped_column(Boolean, default=False)
    created_at: Mapped[Optional[datetime]] = mapped_column(DateTime, default=lambda: datetime.now(timezone.utc))

    def to_dict(self) -> dict:
        gallery_list = []
        if self.gallery:
            try:
                gallery_list = json.loads(self.gallery)
            except Exception:
                gallery_list = [self.image_url]
        else:
            gallery_list = [self.image_url]
        return {
            "id": self.id,
            "title": self.title,
            "make": self.make,
            "model": self.model,
            "variant": self.variant,
            "year": self.year,
            "price": self.price,
            "km_driven": self.km_driven,
            "fuel_type": self.fuel_type,
            "transmission": self.transmission,
            "body_type": self.body_type,
            "color": self.color,
            "city": self.city,
            "locality": self.locality,
            "latitude": self.latitude,
            "longitude": self.longitude,
            "source": self.source,
            "dealer_name": self.dealer_name,
            "dealer_phone": self.dealer_phone,
            "dealer_email": self.dealer_email,
            "dealer_address": self.dealer_address,
            "image_url": self.image_url,
            "gallery": gallery_list,
            "listing_url": self.listing_url,
            "dedup_cluster_id": self.dedup_cluster_id,
            "is_verified": self.is_verified,
            "featured": self.featured,
            "created_at": self.created_at.isoformat() if self.created_at else None,
        }

class DealerModel(Base):
    __tablename__ = "dealers"

    id: Mapped[int] = mapped_column(Integer, primary_key=True, index=True, autoincrement=True)
    name: Mapped[str] = mapped_column(String(150), nullable=False, index=True)
    business_name: Mapped[str] = mapped_column(String(200), nullable=False)
    phone: Mapped[str] = mapped_column(String(50), nullable=False)
    email: Mapped[str] = mapped_column(String(150), nullable=False, unique=True)
    address: Mapped[str] = mapped_column(String(255), nullable=False)
    city: Mapped[str] = mapped_column(String(100), nullable=False, default="San Francisco")
    latitude: Mapped[float] = mapped_column(Float, nullable=False)
    longitude: Mapped[float] = mapped_column(Float, nullable=False)
    rating: Mapped[float] = mapped_column(Float, default=4.8)
    verified: Mapped[bool] = mapped_column(Boolean, default=True)
    inventory_count: Mapped[int] = mapped_column(Integer, default=0)
    created_at: Mapped[Optional[datetime]] = mapped_column(DateTime, default=lambda: datetime.now(timezone.utc))

    def to_dict(self) -> dict:
        return {
            "id": self.id,
            "name": self.name,
            "business_name": self.business_name,
            "phone": self.phone,
            "email": self.email,
            "address": self.address,
            "city": self.city,
            "latitude": self.latitude,
            "longitude": self.longitude,
            "rating": self.rating,
            "verified": self.verified,
            "inventory_count": self.inventory_count,
            "created_at": self.created_at.isoformat() if self.created_at else None,
        }

class ScraperStagingModel(Base):
    __tablename__ = "scraper_staging"

    id: Mapped[int] = mapped_column(Integer, primary_key=True, index=True, autoincrement=True)
    source: Mapped[str] = mapped_column(String(100), nullable=False)
    raw_payload: Mapped[str] = mapped_column(Text, nullable=False) # Raw JSON from scraper
    status: Mapped[str] = mapped_column(String(50), default="pending") # pending, normalized, error
    error_message: Mapped[Optional[str]] = mapped_column(Text, nullable=True)
    scraped_at: Mapped[Optional[datetime]] = mapped_column(DateTime, default=lambda: datetime.now(timezone.utc))

# Pydantic Models
class ListingCreate(BaseModel):
    title: Optional[str] = None
    make: str
    model: str
    variant: Optional[str] = ""
    year: int
    price: float
    km_driven: int
    fuel_type: str = "Petrol"
    transmission: str = "Automatic"
    body_type: str = "SUV"
    color: Optional[str] = "White"
    city: str = "San Francisco"
    locality: Optional[str] = "Downtown"
    latitude: Optional[float] = 37.7749
    longitude: Optional[float] = -122.4194
    dealer_name: Optional[str] = "Local Certified Dealer"
    dealer_phone: Optional[str] = "+1 (415) 555-0199"
    dealer_email: Optional[str] = "contact@dealer.com"
    dealer_address: Optional[str] = "100 Market St, San Francisco, CA"
    image_url: str
    gallery: Optional[List[str]] = []
    listing_url: Optional[str] = None
    source: Optional[str] = "Local Dealer"

class ListingResponse(BaseModel):
    id: int
    title: str
    make: str
    model: str
    variant: Optional[str] = ""
    year: int
    price: float
    km_driven: int
    fuel_type: str
    transmission: str
    body_type: str
    color: Optional[str]
    city: str
    locality: Optional[str]
    latitude: float
    longitude: float
    source: str
    dealer_name: Optional[str]
    dealer_phone: Optional[str]
    dealer_email: Optional[str]
    dealer_address: Optional[str]
    image_url: str
    gallery: List[str] = []
    listing_url: Optional[str]
    dedup_cluster_id: Optional[str]
    is_verified: bool
    featured: bool
    distance_km: Optional[float] = None
    match_score: Optional[float] = 100.0
    created_at: Optional[str]

class NewerVersionSuggestion(BaseModel):
    has_suggestion: bool
    current_car: Optional[ListingResponse] = None
    suggested_car: Optional[ListingResponse] = None
    year_difference: Optional[int] = 0
    price_difference: Optional[float] = 0.0
    key_upgrades: List[str] = []

class DealerCreate(BaseModel):
    name: str
    business_name: str
    phone: str
    email: str
    address: str
    city: Optional[str] = "San Francisco"
    latitude: Optional[float] = 37.7749
    longitude: Optional[float] = -122.4194

class DealerResponse(BaseModel):
    id: int
    name: str
    business_name: str
    phone: str
    email: str
    address: str
    city: str
    latitude: float
    longitude: float
    rating: float
    verified: bool
    inventory_count: int
    distance_km: Optional[float] = None
    created_at: Optional[str]

class SearchParams(BaseModel):
    q: Optional[str] = None
    make: Optional[str] = None
    model: Optional[str] = None
    fuel_type: Optional[str] = None
    transmission: Optional[str] = None
    body_type: Optional[str] = None
    year_min: Optional[int] = None
    year_max: Optional[int] = None
    price_min: Optional[float] = None
    price_max: Optional[float] = None
    km_max: Optional[int] = None
    source: Optional[str] = None
    lat: Optional[float] = None
    lng: Optional[float] = None
    radius_km: Optional[float] = 100.0
    sort_by: Optional[str] = "best_match" # best_match, distance, price_asc, price_desc, year_desc, km_asc
    page: int = 1
    page_size: int = 24

class SearchResultsResponse(BaseModel):
    total: int
    page: int
    page_size: int
    results: List[ListingResponse]
    user_location: Optional[dict] = None
    facets: Optional[dict] = None
