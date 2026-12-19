from typing import List, Dict, Any, Optional
from sqlalchemy.orm import Session
from app.models import DealerModel, DealerCreate, DealerResponse, ListingModel, ListingCreate
from app.services.normalizer import DataNormalizer
from app.database import calculate_haversine_distance

class DealerService:
    @staticmethod
    def register_dealer(db: Session, data: DealerCreate) -> DealerResponse:
        existing = db.query(DealerModel).filter(DealerModel.email == data.email).first()
        if existing:
            return DealerResponse(**existing.to_dict())

        new_dealer = DealerModel(
            name=data.name,
            business_name=data.business_name,
            phone=data.phone,
            email=data.email,
            address=data.address,
            city=data.city or "San Francisco",
            latitude=data.latitude or 37.7749,
            longitude=data.longitude or -122.4194,
            rating=4.9,
            verified=True,
            inventory_count=0
        )
        db.add(new_dealer)
        db.commit()
        db.refresh(new_dealer)
        return DealerResponse(**new_dealer.to_dict())

    @staticmethod
    def create_dealer_listing(db: Session, listing_in: ListingCreate) -> ListingModel:
        # Normalize fields
        raw_dict = listing_in.model_dump()
        raw_dict["source"] = "Local Dealer"
        raw_dict["is_verified"] = True
        normalized = DataNormalizer.normalize_listing(raw_dict)

        import json
        gallery_str = json.dumps(normalized.get("gallery") or [normalized["image_url"]])

        new_listing = ListingModel(
            title=normalized["title"],
            make=normalized["make"],
            model=normalized["model"],
            variant=normalized["variant"],
            year=normalized["year"],
            price=normalized["price"],
            km_driven=normalized["km_driven"],
            fuel_type=normalized["fuel_type"],
            transmission=normalized["transmission"],
            body_type=normalized["body_type"],
            color=normalized["color"],
            city=normalized["city"],
            locality=normalized["locality"],
            latitude=normalized["latitude"],
            longitude=normalized["longitude"],
            source="Local Dealer",
            dealer_name=normalized["dealer_name"],
            dealer_phone=normalized["dealer_phone"],
            dealer_email=normalized["dealer_email"],
            dealer_address=normalized["dealer_address"],
            image_url=normalized["image_url"],
            gallery=gallery_str,
            listing_url=normalized["listing_url"],
            is_verified=True,
            featured=True
        )
        db.add(new_listing)
        db.commit()
        db.refresh(new_listing)

        # Update dealer inventory count if found by email or phone
        if normalized.get("dealer_email"):
            dealer = db.query(DealerModel).filter(DealerModel.email == normalized["dealer_email"]).first()
            if dealer:
                dealer.inventory_count = (dealer.inventory_count or 0) + 1
                db.commit()

        return new_listing

    @staticmethod
    def get_nearby_dealers(db: Session, lat: float, lon: float, radius_km: float = 50.0) -> List[DealerResponse]:
        all_dealers = db.query(DealerModel).all()
        result = []
        for d in all_dealers:
            d_dict = d.to_dict()
            dist = calculate_haversine_distance(lat, lon, d.latitude, d.longitude)
            d_dict["distance_km"] = dist
            if radius_km is None or dist <= radius_km:
                result.append(d_dict)

        result.sort(key=lambda x: x["distance_km"])
        return [DealerResponse(**item) for item in result]
