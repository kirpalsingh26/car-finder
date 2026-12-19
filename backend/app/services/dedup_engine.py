import uuid
from typing import List, Dict, Any, Tuple
from rapidfuzz import fuzz
from app.database import calculate_haversine_distance

class DedupEngine:
    """
    Fuzzy-matches listings across sources using rapidfuzz on make+model+variant,
    along with tolerances on year, price, km_driven, and geographic location.
    """

    @staticmethod
    def are_listings_duplicate(a: Dict[str, Any], b: Dict[str, Any]) -> bool:
        # 1. Year must match exactly
        if a.get("year") != b.get("year"):
            return False

        # 2. Fuel and Transmission must match
        if a.get("fuel_type") != b.get("fuel_type"):
            return False
        if a.get("transmission") != b.get("transmission"):
            return False

        # 3. Make and Model Fuzzy Match
        make_a = (a.get("make") or "").lower()
        make_b = (b.get("make") or "").lower()
        model_a = (a.get("model") or "").lower()
        model_b = (b.get("model") or "").lower()

        if make_a != make_b:
            return False

        model_similarity = fuzz.ratio(model_a, model_b)
        if model_similarity < 80:
            return False

        # 4. Price tolerance (within ±8%)
        price_a = float(a.get("price") or 0)
        price_b = float(b.get("price") or 0)
        if price_a > 0 and price_b > 0:
            price_diff_ratio = abs(price_a - price_b) / max(price_a, price_b)
            if price_diff_ratio > 0.08:
                return False

        # 5. KM tolerance (within ±5000 km)
        km_a = int(a.get("km_driven") or 0)
        km_b = int(b.get("km_driven") or 0)
        if abs(km_a - km_b) > 5000:
            return False

        # 6. Distance tolerance (within 15km)
        lat_a, lon_a = a.get("latitude"), a.get("longitude")
        lat_b, lon_b = b.get("latitude"), b.get("longitude")
        if lat_a and lon_a and lat_b and lon_b:
            dist = calculate_haversine_distance(lat_a, lon_a, lat_b, lon_b)
            if dist > 15.0:
                return False

        return True

    @classmethod
    def cluster_listings(cls, listings: List[Dict[str, Any]]) -> List[Dict[str, Any]]:
        """
        Groups duplicate listings into clusters and assigns a unified dedup_cluster_id.
        """
        clusters: List[List[Dict[str, Any]]] = []

        for listing in listings:
            matched_cluster = None
            for cluster in clusters:
                if cls.are_listings_duplicate(listing, cluster[0]):
                    matched_cluster = cluster
                    break
            
            if matched_cluster is not None:
                matched_cluster.append(listing)
            else:
                clusters.append([listing])

        result_listings = []
        for cluster in clusters:
            cluster_id = f"cluster_{uuid.uuid4().hex[:10]}"
            for item in cluster:
                item["dedup_cluster_id"] = cluster_id
                result_listings.append(item)

        return result_listings
