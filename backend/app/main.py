import asyncio
from contextlib import asynccontextmanager
from typing import Optional, List
from fastapi import FastAPI, Depends, HTTPException, Query
from fastapi.middleware.cors import CORSMiddleware
from sqlalchemy.orm import Session

from app.config import settings
from app.database import get_db, init_db
from app.models import (
    ListingModel, ListingCreate, ListingResponse,
    DealerCreate, DealerResponse, SearchParams,
    SearchResultsResponse, NewerVersionSuggestion
)
from app.services.search_service import SearchService
from app.services.recommender import RecommenderService
from app.services.geocode_service import GeocodeService
from app.services.dealer_service import DealerService
from app.scrapers.orchestrator import ScraperOrchestrator, start_scheduler
from app.seed_data import seed_database

@asynccontextmanager
async def lifespan(app: FastAPI):
    # Initialize DB and seed initial data
    init_db()
    seed_database()
    # Start scheduled scrapers
    start_scheduler()
    yield

app = FastAPI(
    title=settings.PROJECT_NAME,
    description="Full-stack Car Search Aggregator API with Geospatial Ranking and Newer-Version Recommendation Engine",
    version="1.0.0",
    lifespan=lifespan
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

@app.get("/api/health")
def health_check():
    return {"status": "ok", "service": "DreamCar Finder Backend"}

# --- SEARCH & LISTINGS ENDPOINTS ---

@app.get("/api/cars/search", response_model=SearchResultsResponse)
def search_cars(
    q: Optional[str] = Query(None, description="Search query or keyword (make, model, variant)"),
    make: Optional[str] = Query(None),
    model: Optional[str] = Query(None),
    fuel_type: Optional[str] = Query(None),
    transmission: Optional[str] = Query(None),
    body_type: Optional[str] = Query(None),
    year_min: Optional[int] = Query(None),
    year_max: Optional[int] = Query(None),
    price_min: Optional[float] = Query(None),
    price_max: Optional[float] = Query(None),
    km_max: Optional[int] = Query(None),
    source: Optional[str] = Query(None),
    lat: Optional[float] = Query(28.6139),
    lng: Optional[float] = Query(77.2090),
    radius_km: Optional[float] = Query(100.0),
    sort_by: Optional[str] = Query("best_match"),
    page: int = Query(1, ge=1),
    page_size: int = Query(24, ge=1, le=100),
    db: Session = Depends(get_db)
):
    params = SearchParams(
        q=q,
        make=make,
        model=model,
        fuel_type=fuel_type,
        transmission=transmission,
        body_type=body_type,
        year_min=year_min,
        year_max=year_max,
        price_min=price_min,
        price_max=price_max,
        km_max=km_max,
        source=source,
        lat=lat,
        lng=lng,
        radius_km=radius_km,
        sort_by=sort_by,
        page=page,
        page_size=page_size
    )
    return SearchService.search_listings(db, params)

@app.get("/api/cars/{car_id}", response_model=ListingResponse)
def get_car_details(car_id: int, db: Session = Depends(get_db)):
    car = db.query(ListingModel).filter(ListingModel.id == car_id).first()
    if not car:
        raise HTTPException(status_code=404, detail="Car listing not found")
    return ListingResponse(**car.to_dict())

@app.get("/api/cars/{car_id}/newer-version", response_model=NewerVersionSuggestion)
def get_newer_version(car_id: int, db: Session = Depends(get_db)):
    """
    Returns rule-based recommendation for a newer year/variant of the same make & model.
    """
    suggestion_data = RecommenderService.get_newer_version_suggestion(car_id, db)
    return NewerVersionSuggestion(**suggestion_data)

# --- DEALER PORTAL ENDPOINTS ---

@app.post("/api/dealers/register", response_model=DealerResponse)
def register_dealer(data: DealerCreate, db: Session = Depends(get_db)):
    return DealerService.register_dealer(db, data)

@app.post("/api/dealers/listings", response_model=ListingResponse)
def create_dealer_listing(listing_in: ListingCreate, db: Session = Depends(get_db)):
    new_listing = DealerService.create_dealer_listing(db, listing_in)
    return ListingResponse(**new_listing.to_dict())

@app.get("/api/dealers/nearby", response_model=List[DealerResponse])
def get_nearby_dealers(
    lat: float = Query(28.6139),
    lng: float = Query(77.2090),
    radius_km: float = Query(100.0),
    db: Session = Depends(get_db)
):
    return DealerService.get_nearby_dealers(db, lat, lng, radius_km)

# --- GEOCODING & SCRAPER MANAGEMENT ---

@app.get("/api/geocode")
async def geocode_query(q: str = Query(..., min_length=2)):
    result = await GeocodeService.geocode(q)
    return result

@app.get("/api/reverse-geocode")
async def reverse_geocode_coords(lat: float = Query(...), lng: float = Query(...)):
    result = await GeocodeService.reverse_geocode(lat, lng)
    return result

@app.post("/api/scrapers/run")
async def trigger_scrapers(
    city: str = Query("San Francisco"),
    category: str = Query("SUV"),
    db: Session = Depends(get_db)
):
    result = await ScraperOrchestrator.run_all_scrapers(db, city=city, category=category)
    return result
