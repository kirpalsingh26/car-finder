from typing import Optional, Dict, Any, List
from sqlalchemy.orm import Session
from app.models import ListingModel, ListingResponse

class RecommenderService:
    @staticmethod
    def get_newer_version_suggestion(car_id: int, db: Session) -> Dict[str, Any]:
        """
        Rule-based recommendation: Finds the optimal newer version of the same Make & Model.
        Selects a vehicle with year > current_car.year (or same year with upgraded variant/lower km).
        """
        current_car = db.query(ListingModel).filter(ListingModel.id == car_id).first()
        if not current_car:
            return {
                "has_suggestion": False,
                "current_car": None,
                "suggested_car": None,
                "year_difference": 0,
                "price_difference": 0.0,
                "key_upgrades": []
            }

        # Query candidates with same make and model, higher year or upgraded trim
        candidates = db.query(ListingModel).filter(
            ListingModel.id != current_car.id,
            ListingModel.make == current_car.make,
            ListingModel.model == current_car.model,
            ListingModel.year >= current_car.year
        ).order_by(
            ListingModel.year.desc(),
            ListingModel.km_driven.asc()
        ).all()

        # If no same-model candidate, search same make + same body_type with higher year
        if not candidates:
            candidates = db.query(ListingModel).filter(
                ListingModel.id != current_car.id,
                ListingModel.make == current_car.make,
                ListingModel.body_type == current_car.body_type,
                ListingModel.year > current_car.year
            ).order_by(
                ListingModel.year.desc()
            ).all()

        if not candidates:
            return {
                "has_suggestion": False,
                "current_car": current_car.to_dict(),
                "suggested_car": None,
                "year_difference": 0,
                "price_difference": 0.0,
                "key_upgrades": []
            }

        # Pick best candidate (prefer 1-3 years newer with great condition)
        suggested = candidates[0]
        year_diff = suggested.year - current_car.year
        price_diff = suggested.price - current_car.price

        # Generate rule-based key upgrade bullet points
        upgrades = []
        if year_diff > 0:
            upgrades.append(f"{year_diff} year(s) newer generation ({suggested.year} vs {current_car.year})")
        if suggested.km_driven < current_car.km_driven:
            km_saved = current_car.km_driven - suggested.km_driven
            upgrades.append(f"{km_saved:,} km less odometer reading")
        if suggested.variant and suggested.variant != current_car.variant:
            upgrades.append(f"Upgraded trim variant: {suggested.variant}")
        if suggested.fuel_type == "Electric" and current_car.fuel_type != "Electric":
            upgrades.append("Zero-emission high efficiency electric powertrain")
        elif suggested.transmission == "Automatic" and current_car.transmission == "Manual":
            upgrades.append("Smooth Automatic Transmission for effortless driving")
        
        # Add general tech upgrades for newer cars
        if year_diff >= 2:
            upgrades.append("Updated infotainment & driver assist safety suite (ADAS)")
        if not upgrades:
            upgrades.append("Fresher vehicle condition with verified inspection history")

        return {
            "has_suggestion": True,
            "current_car": current_car.to_dict(),
            "suggested_car": suggested.to_dict(),
            "year_difference": year_diff,
            "price_difference": round(price_diff, 2),
            "key_upgrades": upgrades
        }
