import httpx
from typing import Optional, Dict, Any, Tuple

GEOCODE_CACHE: Dict[str, Tuple[float, float, str]] = {
    # Indian Metros & Cities
    "delhi": (28.6139, 77.2090, "Delhi, India"),
    "new delhi": (28.6139, 77.2090, "New Delhi, Delhi, India"),
    "ncr": (28.5355, 77.3910, "Delhi NCR, India"),
    "noida": (28.5355, 77.3910, "Noida, Uttar Pradesh, India"),
    "gurgaon": (28.4595, 77.0266, "Gurugram, Haryana, India"),
    "gurugram": (28.4595, 77.0266, "Gurugram, Haryana, India"),
    "mumbai": (19.0760, 72.8777, "Mumbai, Maharashtra, India"),
    "pune": (18.5204, 73.8567, "Pune, Maharashtra, India"),
    "bengaluru": (12.9716, 77.5946, "Bengaluru, Karnataka, India"),
    "bangalore": (12.9716, 77.5946, "Bengaluru, Karnataka, India"),
    "hyderabad": (17.3850, 78.4867, "Hyderabad, Telangana, India"),
    "chennai": (13.0827, 80.2707, "Chennai, Tamil Nadu, India"),
    "kolkata": (22.5726, 88.3639, "Kolkata, West Bengal, India"),
    "chandigarh": (30.7333, 76.7794, "Chandigarh, India"),
    "jaipur": (26.9124, 75.7873, "Jaipur, Rajasthan, India"),
    "ahmedabad": (23.0225, 72.5714, "Ahmedabad, Gujarat, India"),
    "lucknow": (26.8467, 80.9462, "Lucknow, Uttar Pradesh, India"),
    "kochi": (9.9312, 76.2673, "Kochi, Kerala, India"),
    "indore": (22.7196, 75.8577, "Indore, Madhya Pradesh, India"),
    "110001": (28.6315, 77.2167, "Connaught Place, New Delhi 110001"),
    "400053": (19.1363, 72.8277, "Andheri West, Mumbai 400053"),
    "560038": (12.9784, 77.6408, "Indiranagar, Bengaluru 560038"),
    "160017": (30.7333, 76.7794, "Sector 17, Chandigarh 160017"),
    # International cities
    "san francisco": (37.7749, -122.4194, "San Francisco, CA, USA"),
    "san jose": (37.3382, -121.8863, "San Jose, CA, USA"),
    "palo alto": (37.4419, -122.1430, "Palo Alto, CA, USA"),
    "london": (51.5074, -0.1278, "London, UK"),
    "new york": (40.7128, -74.0060, "New York, NY, USA")
}

class GeocodeService:
    @classmethod
    async def geocode(cls, query: str) -> Optional[Dict[str, Any]]:
        cleaned = query.strip().lower()
        if cleaned in GEOCODE_CACHE:
            lat, lon, display = GEOCODE_CACHE[cleaned]
            return {
                "latitude": lat,
                "longitude": lon,
                "display_name": display,
                "city": display.split(",")[0]
            }

        url = "https://nominatim.openstreetmap.org/search"
        params = {
            "q": query,
            "format": "json",
            "limit": 1,
            "addressdetails": 1
        }
        headers = {
            "User-Agent": "DreamCarFinder-India/1.0 (contact@dreamcarfinder.com)"
        }

        try:
            async with httpx.AsyncClient(timeout=4.0) as client:
                res = await client.get(url, params=params, headers=headers)
                if res.status_code == 200:
                    data = res.json()
                    if data:
                        first = data[0]
                        lat = float(first["lat"])
                        lon = float(first["lon"])
                        display = first.get("display_name", query)
                        city = first.get("address", {}).get("city") or first.get("address", {}).get("town") or first.get("address", {}).get("state_district") or display.split(",")[0]
                        GEOCODE_CACHE[cleaned] = (lat, lon, display)
                        return {
                            "latitude": lat,
                            "longitude": lon,
                            "display_name": display,
                            "city": city
                        }
        except Exception as e:
            print(f"Geocoding error: {e}")

        # Fallback to default
        return {
            "latitude": 28.6139,
            "longitude": 77.2090,
            "display_name": query.title(),
            "city": query.title()
        }

    @classmethod
    async def reverse_geocode(cls, lat: float, lon: float) -> Dict[str, Any]:
        url = "https://nominatim.openstreetmap.org/reverse"
        params = {
            "lat": lat,
            "lon": lon,
            "format": "json"
        }
        headers = {
            "User-Agent": "DreamCarFinder-India/1.0 (contact@dreamcarfinder.com)"
        }
        try:
            async with httpx.AsyncClient(timeout=3.0) as client:
                res = await client.get(url, params=params, headers=headers)
                if res.status_code == 200:
                    data = res.json()
                    address = data.get("address", {})
                    city = address.get("city") or address.get("town") or address.get("suburb") or address.get("county") or address.get("state_district") or "Delhi"
                    return {
                        "latitude": lat,
                        "longitude": lon,
                        "display_name": data.get("display_name", f"{city}"),
                        "city": city
                    }
        except Exception:
            pass

        return {
            "latitude": lat,
            "longitude": lon,
            "display_name": "Current Location",
            "city": "Delhi"
        }
