import pytest
from app.services.normalizer import DataNormalizer
from app.services.dedup_engine import DedupEngine
from app.database import calculate_haversine_distance, SessionLocal, init_db
from app.seed_data import seed_database
from app.services.recommender import RecommenderService
from app.services.search_service import SearchService
from app.models import SearchParams, ListingModel

def test_normalizer():
    raw = {
        "title": "Hyundai Creta 1.5 SX AT",
        "make": "hyundai",
        "model": "creta",
        "fuel_type": "gasoline",
        "transmission": "at",
        "year": "2022",
        "price": "$18,500",
        "km_driven": "21,500 km"
    }
    norm = DataNormalizer.normalize_listing(raw)
    assert norm["make"] == "Hyundai"
    assert norm["model"] == "Creta"
    assert norm["fuel_type"] == "Petrol"
    assert norm["transmission"] == "Automatic"
    assert norm["year"] == 2022
    assert norm["price"] == 18500.0
    assert norm["km_driven"] == 21500
    assert norm["body_type"] == "SUV"

def test_dedup_engine():
    listing1 = {
        "make": "Hyundai",
        "model": "Creta",
        "year": 2022,
        "fuel_type": "Petrol",
        "transmission": "Automatic",
        "price": 18500.0,
        "km_driven": 21000,
        "latitude": 37.7599,
        "longitude": -122.4148
    }
    listing2 = {
        "make": "Hyundai",
        "model": "Creta",
        "year": 2022,
        "fuel_type": "Petrol",
        "transmission": "Automatic",
        "price": 18600.0,
        "km_driven": 21200,
        "latitude": 37.7605,
        "longitude": -122.4152
    }
    assert DedupEngine.are_listings_duplicate(listing1, listing2) is True

    clustered = DedupEngine.cluster_listings([listing1, listing2])
    assert len(clustered) == 2
    assert clustered[0]["dedup_cluster_id"] == clustered[1]["dedup_cluster_id"]

def test_haversine_distance():
    # Delhi to Gurgaon ~ 28-32 km
    delhi_lat, delhi_lon = 28.6139, 77.2090
    ggn_lat, ggn_lon = 28.4595, 77.0266
    dist = calculate_haversine_distance(delhi_lat, delhi_lon, ggn_lat, ggn_lon)
    assert 20.0 <= dist <= 40.0

def test_recommender_newer_version():
    init_db()
    seed_database()
    db = SessionLocal()
    try:
        # Find 2020 Creta
        car_2020 = db.query(ListingModel).filter(
            ListingModel.make == "Hyundai",
            ListingModel.model == "Creta",
            ListingModel.year == 2020
        ).first()
        assert car_2020 is not None

        res = RecommenderService.get_newer_version_suggestion(car_2020.id, db)
        assert res["has_suggestion"] is True
        assert res["suggested_car"]["year"] > 2020
        assert len(res["key_upgrades"]) > 0
    finally:
        db.close()

def test_search_service():
    init_db()
    seed_database()
    db = SessionLocal()
    try:
        params = SearchParams(
            q="Creta",
            lat=28.6139,
            lng=77.2090,
            sort_by="distance"
        )
        results = SearchService.search_listings(db, params)
        assert results.total > 0
        assert all("Creta" in r.title or "Creta" in r.model for r in results.results)
        # Verify distance sorting
        distances = [r.distance_km for r in results.results if r.distance_km is not None]
        assert distances == sorted(distances)
    finally:
        db.close()
