import re
from typing import Dict, Any, Optional

FUEL_MAPPING = {
    "petrol": "Petrol",
    "gasoline": "Petrol",
    "gas": "Petrol",
    "diesel": "Diesel",
    "electric": "Electric",
    "ev": "Electric",
    "battery": "Electric",
    "hybrid": "Hybrid",
    "plug-in hybrid": "Hybrid",
    "phev": "Hybrid",
    "cng": "CNG",
    "lpg": "CNG"
}

TRANSMISSION_MAPPING = {
    "manual": "Manual",
    "mt": "Manual",
    "stick": "Manual",
    "automatic": "Automatic",
    "at": "Automatic",
    "auto": "Automatic",
    "cvt": "Automatic",
    "dsg": "Automatic",
    "dct": "Automatic",
    "amt": "Automatic",
    "tiptronic": "Automatic"
}

BODY_TYPE_MAPPING = {
    "suv": "SUV",
    "compact suv": "SUV",
    "crossover": "SUV",
    "sedan": "Sedan",
    "saloon": "Sedan",
    "hatchback": "Hatchback",
    "coupe": "Sedan",
    "wagon": "SUV",
    "truck": "SUV"
}

MAKE_STANDARDIZATION = {
    "hyundai": "Hyundai",
    "honda": "Honda",
    "toyota": "Toyota",
    "tata": "Tata",
    "mahindra": "Mahindra",
    "kia": "Kia",
    "maruti": "Maruti Suzuki",
    "maruti suzuki": "Maruti Suzuki",
    "suzuki": "Maruti Suzuki",
    "bmw": "BMW",
    "mercedes": "Mercedes-Benz",
    "mercedes-benz": "Mercedes-Benz",
    "audi": "Audi",
    "volkswagen": "Volkswagen",
    "vw": "Volkswagen",
    "skoda": "Skoda",
    "tesla": "Tesla",
    "ford": "Ford",
    "porsche": "Porsche",
    "volvo": "Volvo",
    "land rover": "Land Rover",
    "jeep": "Jeep",
    "mg": "MG"
}

class DataNormalizer:
    @staticmethod
    def normalize_fuel(fuel_str: Optional[str]) -> str:
        if not fuel_str:
            return "Petrol"
        cleaned = fuel_str.strip().lower()
        for key, val in FUEL_MAPPING.items():
            if key in cleaned:
                return val
        return "Petrol"

    @staticmethod
    def normalize_transmission(trans_str: Optional[str]) -> str:
        if not trans_str:
            return "Automatic"
        cleaned = trans_str.strip().lower()
        for key, val in TRANSMISSION_MAPPING.items():
            if key in cleaned:
                return val
        return "Automatic"

    @staticmethod
    def normalize_body_type(body_str: Optional[str], model: Optional[str] = "") -> str:
        if body_str:
            cleaned = body_str.strip().lower()
            for key, val in BODY_TYPE_MAPPING.items():
                if key in cleaned:
                    return val
        
        # Heuristic based on model name
        m = (model or "").lower()
        if any(x in m for x in ["creta", "seltos", "nexon", "xuv", "harrier", "safari", "rav4", "cr-v", "x3", "x5", "glc", "gle", "q5", "q7", "model y", "compass", "brezza", "scorpio", "fortuner"]):
            return "SUV"
        elif any(x in m for x in ["city", "verna", "civic", "accord", "camry", "corolla", "c-class", "3 series", "a4", "model 3", "slavia", "virtus", "octavia"]):
            return "Sedan"
        elif any(x in m for x in ["i20", "swift", "baleno", "polo", "tiago", "altroz", "golf", "fit", "yaris"]):
            return "Hatchback"
        return "SUV"

    @staticmethod
    def normalize_make(make_str: Optional[str]) -> str:
        if not make_str:
            return "Other"
        cleaned = make_str.strip().lower()
        for key, val in MAKE_STANDARDIZATION.items():
            if key == cleaned or cleaned.startswith(key):
                return val
        return make_str.strip().title()

    @staticmethod
    def normalize_price(price_val: Any) -> float:
        if isinstance(price_val, (int, float)):
            return float(price_val)
        if isinstance(price_val, str):
            # Remove symbols, commas, lakh/cr conversion if needed
            cleaned = re.sub(r"[^\d.]", "", price_val)
            try:
                val = float(cleaned)
                # If price is specified in lakhs (e.g. 15.5 Lakh), handle if raw string had 'lakh'
                if "lakh" in price_val.lower() and val < 1000:
                    val = val * 100000.0
                return val
            except ValueError:
                return 0.0
        return 0.0

    @staticmethod
    def normalize_km(km_val: Any) -> int:
        if isinstance(km_val, int):
            return km_val
        if isinstance(km_val, float):
            return int(km_val)
        if isinstance(km_val, str):
            cleaned = re.sub(r"[^\d]", "", km_val)
            try:
                return int(cleaned)
            except ValueError:
                return 0
        return 0

    @staticmethod
    def normalize_year(year_val: Any) -> int:
        if isinstance(year_val, int):
            return year_val
        if isinstance(year_val, (str, float)):
            cleaned = re.sub(r"[^\d]", "", str(year_val))
            try:
                y = int(cleaned[:4])
                if 1990 <= y <= 2027:
                    return y
            except (ValueError, IndexError):
                pass
        return 2021

    @classmethod
    def normalize_listing(cls, raw: Dict[str, Any]) -> Dict[str, Any]:
        make = cls.normalize_make(raw.get("make") or raw.get("brand"))
        model = (raw.get("model") or "").strip().title()
        variant = (raw.get("variant") or raw.get("trim") or "").strip()
        year = cls.normalize_year(raw.get("year"))
        price = cls.normalize_price(raw.get("price"))
        km = cls.normalize_km(raw.get("km_driven") or raw.get("mileage") or raw.get("km"))
        fuel = cls.normalize_fuel(raw.get("fuel_type") or raw.get("fuel"))
        transmission = cls.normalize_transmission(raw.get("transmission") or raw.get("gearbox"))
        body_type = cls.normalize_body_type(raw.get("body_type"), model)
        title = raw.get("title") or f"{year} {make} {model} {variant}".strip()

        return {
            "title": title,
            "make": make,
            "model": model,
            "variant": variant,
            "year": year,
            "price": price,
            "km_driven": km,
            "fuel_type": fuel,
            "transmission": transmission,
            "body_type": body_type,
            "color": raw.get("color", "White"),
            "city": raw.get("city", "San Francisco"),
            "locality": raw.get("locality", "Downtown"),
            "latitude": float(raw.get("latitude") or 37.7749),
            "longitude": float(raw.get("longitude") or -122.4194),
            "source": raw.get("source", "Cars24"),
            "dealer_name": raw.get("dealer_name") or f"{raw.get('source', 'Cars24')} Certified Hub",
            "dealer_phone": raw.get("dealer_phone") or "+1 (415) 555-0199",
            "dealer_email": raw.get("dealer_email") or "support@dreamcarfinder.com",
            "dealer_address": raw.get("dealer_address") or "Certified Hub, Auto Row",
            "image_url": raw.get("image_url") or "https://images.unsplash.com/photo-1549399542-7e3f8b79c341?auto=format&fit=crop&w=1200&q=80",
            "gallery": raw.get("gallery") or [raw.get("image_url") or "https://images.unsplash.com/photo-1549399542-7e3f8b79c341?auto=format&fit=crop&w=1200&q=80"],
            "listing_url": raw.get("listing_url") or "#",
            "is_verified": bool(raw.get("is_verified", True)),
            "featured": bool(raw.get("featured", False)),
        }
