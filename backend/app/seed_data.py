import json
from sqlalchemy.orm import Session
from app.database import SessionLocal, init_db
from app.models import ListingModel, DealerModel
from app.services.dedup_engine import DedupEngine

SEED_DEALERS = [
    {
        "name": "Rohit Verma",
        "business_name": "Delhi NCR Car Studio",
        "phone": "+91 98110 54321",
        "email": "rohit@delhicarstudio.com",
        "address": "Ring Road, South Extension Part II, New Delhi 110049",
        "city": "Delhi",
        "latitude": 28.5700,
        "longitude": 77.2200,
        "rating": 4.9,
        "verified": True,
        "inventory_count": 14
    },
    {
        "name": "Vikram Malhotra",
        "business_name": "Malhotra Premium Wheels",
        "phone": "+91 98200 12345",
        "email": "vikram@malhotrawheels.com",
        "address": "Link Road, Andheri West, Mumbai, MH 400053",
        "city": "Mumbai",
        "latitude": 19.1363,
        "longitude": 72.8277,
        "rating": 4.9,
        "verified": True,
        "inventory_count": 16
    },
    {
        "name": "Karthik Reddy",
        "business_name": "Silicon City Auto Hub",
        "phone": "+91 98450 67890",
        "email": "karthik@siliconcityautohub.com",
        "address": "100 Feet Road, Indiranagar, Bengaluru, KA 560038",
        "city": "Bengaluru",
        "latitude": 12.9784,
        "longitude": 77.6408,
        "rating": 4.8,
        "verified": True,
        "inventory_count": 12
    },
    {
        "name": "Harpreet Singh",
        "business_name": "City Beautiful Pre-Owned",
        "phone": "+91 98765 43210",
        "email": "harpreet@citybeautifulcars.com",
        "address": "Madhya Marg, Sector 17, Chandigarh, CH 160017",
        "city": "Chandigarh",
        "latitude": 30.7333,
        "longitude": 76.7794,
        "rating": 4.9,
        "verified": True,
        "inventory_count": 10
    },
    {
        "name": "Amit Joshi",
        "business_name": "Deccan Elite Motorcars",
        "phone": "+91 98900 11223",
        "email": "amit@deccanelite.com",
        "address": "North Main Road, Koregaon Park, Pune, MH 411001",
        "city": "Pune",
        "latitude": 18.5362,
        "longitude": 73.8940,
        "rating": 4.8,
        "verified": True,
        "inventory_count": 8
    },
    {
        "name": "Suresh Rao",
        "business_name": "Cyberabad Auto Gallery",
        "phone": "+91 98850 99887",
        "email": "suresh@cyberabadauto.com",
        "address": "Road No. 36, Jubilee Hills, Hyderabad, TS 500033",
        "city": "Hyderabad",
        "latitude": 17.4319,
        "longitude": 78.4073,
        "rating": 4.9,
        "verified": True,
        "inventory_count": 11
    }
]

SEED_LISTINGS = [
    # --- HYUNDAI CRETA (Pair for Newer Version: 2020 -> 2022 -> 2024) ---
    {
        "title": "2020 Hyundai Creta SX 1.5 Petrol Manual",
        "make": "Hyundai",
        "model": "Creta",
        "variant": "SX 1.5 Manual",
        "year": 2020,
        "price": 1180000.0,
        "km_driven": 44500,
        "fuel_type": "Petrol",
        "transmission": "Manual",
        "body_type": "SUV",
        "color": "Phantom Black",
        "city": "Delhi",
        "locality": "South Extension",
        "latitude": 28.5700,
        "longitude": 77.2200,
        "source": "Local Dealer",
        "dealer_name": "Delhi NCR Car Studio",
        "dealer_phone": "+91 98110 54321",
        "dealer_email": "rohit@delhicarstudio.com",
        "dealer_address": "Ring Road, South Extension Part II, New Delhi",
        "image_url": "https://images.unsplash.com/photo-1549399542-7e3f8b79c341?auto=format&fit=crop&w=1200&q=80",
        "gallery": [
            "https://images.unsplash.com/photo-1549399542-7e3f8b79c341?auto=format&fit=crop&w=1200&q=80",
            "https://images.unsplash.com/photo-1552519507-da3b142c6e3d?auto=format&fit=crop&w=1200&q=80"
        ],
        "listing_url": "#",
        "is_verified": True,
        "featured": False
    },
    {
        "title": "2022 Hyundai Creta SX (O) Turbo Petrol DCT",
        "make": "Hyundai",
        "model": "Creta",
        "variant": "SX (O) Turbo DCT",
        "year": 2022,
        "price": 1590000.0,
        "km_driven": 21500,
        "fuel_type": "Petrol",
        "transmission": "Automatic",
        "body_type": "SUV",
        "color": "Polar White",
        "city": "Delhi",
        "locality": "Connaught Place",
        "latitude": 28.6315,
        "longitude": 77.2167,
        "source": "Cars24",
        "dealer_name": "Cars24 Mega Hub Connaught Place",
        "dealer_phone": "+91 1800 258 5656",
        "dealer_email": "cp@cars24.com",
        "dealer_address": "Inner Circle, Connaught Place, New Delhi",
        "image_url": "https://images.unsplash.com/photo-1549399542-7e3f8b79c341?auto=format&fit=crop&w=1200&q=80",
        "gallery": [
            "https://images.unsplash.com/photo-1549399542-7e3f8b79c341?auto=format&fit=crop&w=1200&q=80"
        ],
        "listing_url": "https://cars24.com/buy-used-hyundai-creta-2022",
        "is_verified": True,
        "featured": True
    },
    {
        "title": "2024 Hyundai Creta SX (O) 1.5 Turbo DCT (Facelift)",
        "make": "Hyundai",
        "model": "Creta",
        "variant": "SX (O) Facelift Turbo DCT",
        "year": 2024,
        "price": 1950000.0,
        "km_driven": 6500,
        "fuel_type": "Petrol",
        "transmission": "Automatic",
        "body_type": "SUV",
        "color": "Abyss Black",
        "city": "Delhi",
        "locality": "Saket",
        "latitude": 28.5244,
        "longitude": 77.2185,
        "source": "Spinny",
        "dealer_name": "Spinny Car Hub - Saket",
        "dealer_phone": "+91 727 727 7275",
        "dealer_email": "saket@spinny.com",
        "dealer_address": "Select Citywalk Mall, Saket, New Delhi",
        "image_url": "https://images.unsplash.com/photo-1549399542-7e3f8b79c341?auto=format&fit=crop&w=1200&q=80",
        "gallery": [
            "https://images.unsplash.com/photo-1549399542-7e3f8b79c341?auto=format&fit=crop&w=1200&q=80"
        ],
        "listing_url": "https://spinny.com/buy-used-hyundai-creta-2024",
        "is_verified": True,
        "featured": True
    },

    # --- TATA NEXON EV (Pair: 2021 -> 2023 -> 2024) ---
    {
        "title": "2021 Tata Nexon EV XZ+ Lux (30.2 kWh)",
        "make": "Tata",
        "model": "Nexon EV",
        "variant": "XZ+ Lux 30.2kWh",
        "year": 2021,
        "price": 1140000.0,
        "km_driven": 36000,
        "fuel_type": "Electric",
        "transmission": "Automatic",
        "body_type": "SUV",
        "color": "Signature Teal Blue",
        "city": "Delhi",
        "locality": "Dwarka",
        "latitude": 28.5921,
        "longitude": 77.0460,
        "source": "CarWale",
        "dealer_name": "CarWale Certified Dwarka",
        "dealer_phone": "+91 98100 22334",
        "dealer_email": "dwarka@carwale.com",
        "dealer_address": "Sector 12, Dwarka, New Delhi",
        "image_url": "https://images.unsplash.com/photo-1593941707882-a5bba14938c7?auto=format&fit=crop&w=1200&q=80",
        "gallery": [
            "https://images.unsplash.com/photo-1593941707882-a5bba14938c7?auto=format&fit=crop&w=1200&q=80"
        ],
        "listing_url": "https://carwale.com/buy-used-tata-nexon-ev-2021",
        "is_verified": True,
        "featured": False
    },
    {
        "title": "2023 Tata Nexon EV Max XZ+ Lux (40.5 kWh Long Range)",
        "make": "Tata",
        "model": "Nexon EV",
        "variant": "Max XZ+ Lux 40.5kWh Long Range",
        "year": 2023,
        "price": 1520000.0,
        "km_driven": 14200,
        "fuel_type": "Electric",
        "transmission": "Automatic",
        "body_type": "SUV",
        "color": "Pristine White",
        "city": "Delhi",
        "locality": "South Extension",
        "latitude": 28.5700,
        "longitude": 77.2200,
        "source": "Local Dealer",
        "dealer_name": "Delhi NCR Car Studio",
        "dealer_phone": "+91 98110 54321",
        "dealer_email": "rohit@delhicarstudio.com",
        "dealer_address": "Ring Road, South Extension Part II, New Delhi",
        "image_url": "https://images.unsplash.com/photo-1593941707882-a5bba14938c7?auto=format&fit=crop&w=1200&q=80",
        "gallery": [
            "https://images.unsplash.com/photo-1593941707882-a5bba14938c7?auto=format&fit=crop&w=1200&q=80"
        ],
        "listing_url": "#",
        "is_verified": True,
        "featured": True
    },

    # --- MAHINDRA XUV700 (Pair: 2021 -> 2023) ---
    {
        "title": "2021 Mahindra XUV700 AX5 Diesel 7-Str Manual",
        "make": "Mahindra",
        "model": "XUV700",
        "variant": "AX5 Diesel 7-Str Manual",
        "year": 2021,
        "price": 1680000.0,
        "km_driven": 41000,
        "fuel_type": "Diesel",
        "transmission": "Manual",
        "body_type": "SUV",
        "color": "Midnight Black",
        "city": "Delhi",
        "locality": "Gurgaon Golf Course Rd",
        "latitude": 28.4595,
        "longitude": 77.0266,
        "source": "Cars24",
        "dealer_name": "Cars24 Hub Gurgaon",
        "dealer_phone": "+91 1800 258 5656",
        "dealer_email": "gurgaon@cars24.com",
        "dealer_address": "Golf Course Road, DLF Phase 5, Gurugram",
        "image_url": "https://images.unsplash.com/photo-1533473359331-0135ef1b58bf?auto=format&fit=crop&w=1200&q=80",
        "gallery": [
            "https://images.unsplash.com/photo-1533473359331-0135ef1b58bf?auto=format&fit=crop&w=1200&q=80"
        ],
        "listing_url": "https://cars24.com/buy-used-mahindra-xuv700-2021",
        "is_verified": True,
        "featured": False
    },
    {
        "title": "2023 Mahindra XUV700 AX7 Luxury Pack AWD AT",
        "make": "Mahindra",
        "model": "XUV700",
        "variant": "AX7 L AWD AT (ADAS + Sony Audio)",
        "year": 2023,
        "price": 2340000.0,
        "km_driven": 18200,
        "fuel_type": "Diesel",
        "transmission": "Automatic",
        "body_type": "SUV",
        "color": "Everest White",
        "city": "Delhi",
        "locality": "South Extension",
        "latitude": 28.5700,
        "longitude": 77.2200,
        "source": "Local Dealer",
        "dealer_name": "Delhi NCR Car Studio",
        "dealer_phone": "+91 98110 54321",
        "dealer_email": "rohit@delhicarstudio.com",
        "dealer_address": "Ring Road, South Extension Part II, New Delhi",
        "image_url": "https://images.unsplash.com/photo-1533473359331-0135ef1b58bf?auto=format&fit=crop&w=1200&q=80",
        "gallery": [
            "https://images.unsplash.com/photo-1533473359331-0135ef1b58bf?auto=format&fit=crop&w=1200&q=80"
        ],
        "listing_url": "#",
        "is_verified": True,
        "featured": True
    },

    # --- MAHINDRA THAR (Pair: 2021 -> 2023) ---
    {
        "title": "2021 Mahindra Thar LX 4x4 Hard Top Petrol AT",
        "make": "Mahindra",
        "model": "Thar",
        "variant": "LX 4x4 Hard Top AT",
        "year": 2021,
        "price": 1360000.0,
        "km_driven": 29000,
        "fuel_type": "Petrol",
        "transmission": "Automatic",
        "body_type": "SUV",
        "color": "Red Rage",
        "city": "Chandigarh",
        "locality": "Sector 17",
        "latitude": 30.7333,
        "longitude": 76.7794,
        "source": "Local Dealer",
        "dealer_name": "City Beautiful Pre-Owned",
        "dealer_phone": "+91 98765 43210",
        "dealer_email": "harpreet@citybeautifulcars.com",
        "dealer_address": "Madhya Marg, Sector 17, Chandigarh",
        "image_url": "https://images.unsplash.com/photo-1503376780353-7e6692767b70?auto=format&fit=crop&w=1200&q=80",
        "gallery": [
            "https://images.unsplash.com/photo-1503376780353-7e6692767b70?auto=format&fit=crop&w=1200&q=80"
        ],
        "listing_url": "#",
        "is_verified": True,
        "featured": False
    },
    {
        "title": "2023 Mahindra Thar Earth Edition 4x4 Diesel AT",
        "make": "Mahindra",
        "model": "Thar",
        "variant": "Earth Edition 4x4 Diesel AT Hard Top",
        "year": 2023,
        "price": 1690000.0,
        "km_driven": 12500,
        "fuel_type": "Diesel",
        "transmission": "Automatic",
        "body_type": "SUV",
        "color": "Desert Fury Satin",
        "city": "Delhi",
        "locality": "Noida Sector 18",
        "latitude": 28.5708,
        "longitude": 77.3271,
        "source": "Spinny",
        "dealer_name": "Spinny Car Hub - Noida",
        "dealer_phone": "+91 727 727 7275",
        "dealer_email": "noida@spinny.com",
        "dealer_address": "Mall of India, Sector 18, Noida",
        "image_url": "https://images.unsplash.com/photo-1503376780353-7e6692767b70?auto=format&fit=crop&w=1200&q=80",
        "gallery": [
            "https://images.unsplash.com/photo-1503376780353-7e6692767b70?auto=format&fit=crop&w=1200&q=80"
        ],
        "listing_url": "https://spinny.com/buy-used-mahindra-thar-2023",
        "is_verified": True,
        "featured": True
    },

    # --- BMW X3 (Pair: 2020 -> 2023) ---
    {
        "title": "2020 BMW X3 xDrive30i Luxury Line",
        "make": "BMW",
        "model": "X3",
        "variant": "xDrive30i Luxury Line",
        "year": 2020,
        "price": 3850000.0,
        "km_driven": 48000,
        "fuel_type": "Petrol",
        "transmission": "Automatic",
        "body_type": "SUV",
        "color": "Alpine White",
        "city": "Delhi",
        "locality": "Vasant Kunj",
        "latitude": 28.5355,
        "longitude": 77.1587,
        "source": "Local Dealer",
        "dealer_name": "Delhi NCR Car Studio",
        "dealer_phone": "+91 98110 54321",
        "dealer_email": "rohit@delhicarstudio.com",
        "dealer_address": "Ring Road, South Extension Part II, New Delhi",
        "image_url": "https://images.unsplash.com/photo-1555215695-3004980ad54e?auto=format&fit=crop&w=1200&q=80",
        "gallery": [
            "https://images.unsplash.com/photo-1555215695-3004980ad54e?auto=format&fit=crop&w=1200&q=80"
        ],
        "listing_url": "#",
        "is_verified": True,
        "featured": False
    },
    {
        "title": "2023 BMW X3 xDrive30i M Sport (LCI Facelift)",
        "make": "BMW",
        "model": "X3",
        "variant": "xDrive30i M Sport LCI Panoramic",
        "year": 2023,
        "price": 5750000.0,
        "km_driven": 16800,
        "fuel_type": "Petrol",
        "transmission": "Automatic",
        "body_type": "SUV",
        "color": "Brooklyn Grey Metallic",
        "city": "Delhi",
        "locality": "South Extension",
        "latitude": 28.5700,
        "longitude": 77.2200,
        "source": "Local Dealer",
        "dealer_name": "Delhi NCR Car Studio",
        "dealer_phone": "+91 98110 54321",
        "dealer_email": "rohit@delhicarstudio.com",
        "dealer_address": "Ring Road, South Extension Part II, New Delhi",
        "image_url": "https://images.unsplash.com/photo-1555215695-3004980ad54e?auto=format&fit=crop&w=1200&q=80",
        "gallery": [
            "https://images.unsplash.com/photo-1555215695-3004980ad54e?auto=format&fit=crop&w=1200&q=80"
        ],
        "listing_url": "#",
        "is_verified": True,
        "featured": True
    },

    # --- TOYOTA FORTUNER (Pair: 2019 -> 2023) ---
    {
        "title": "2019 Toyota Fortuner 2.8 4x2 AT Diesel",
        "make": "Toyota",
        "model": "Fortuner",
        "variant": "2.8 4x2 Automatic Diesel",
        "year": 2019,
        "price": 2750000.0,
        "km_driven": 65000,
        "fuel_type": "Diesel",
        "transmission": "Automatic",
        "body_type": "SUV",
        "color": "Super White",
        "city": "Chandigarh",
        "locality": "Sector 17",
        "latitude": 30.7333,
        "longitude": 76.7794,
        "source": "Local Dealer",
        "dealer_name": "City Beautiful Pre-Owned",
        "dealer_phone": "+91 98765 43210",
        "dealer_email": "harpreet@citybeautifulcars.com",
        "dealer_address": "Madhya Marg, Sector 17, Chandigarh",
        "image_url": "https://images.unsplash.com/photo-1568605117036-5fe5e7bab0b7?auto=format&fit=crop&w=1200&q=80",
        "gallery": [
            "https://images.unsplash.com/photo-1568605117036-5fe5e7bab0b7?auto=format&fit=crop&w=1200&q=80"
        ],
        "listing_url": "#",
        "is_verified": True,
        "featured": False
    },
    {
        "title": "2023 Toyota Fortuner Legender 4x4 AT Diesel",
        "make": "Toyota",
        "model": "Fortuner",
        "variant": "Legender 4x4 AT Dual Tone",
        "year": 2023,
        "price": 4480000.0,
        "km_driven": 19500,
        "fuel_type": "Diesel",
        "transmission": "Automatic",
        "body_type": "SUV",
        "color": "Pearl White / Matte Black Roof",
        "city": "Delhi",
        "locality": "Karol Bagh",
        "latitude": 28.6517,
        "longitude": 77.1906,
        "source": "Cars24",
        "dealer_name": "Cars24 Mega Hub Karol Bagh",
        "dealer_phone": "+91 1800 258 5656",
        "dealer_email": "karolbagh@cars24.com",
        "dealer_address": "Pusa Road, Karol Bagh, New Delhi",
        "image_url": "https://images.unsplash.com/photo-1568605117036-5fe5e7bab0b7?auto=format&fit=crop&w=1200&q=80",
        "gallery": [
            "https://images.unsplash.com/photo-1568605117036-5fe5e7bab0b7?auto=format&fit=crop&w=1200&q=80"
        ],
        "listing_url": "https://cars24.com/buy-used-toyota-fortuner-2023",
        "is_verified": True,
        "featured": True
    },

    # --- MERCEDES-BENZ GLC (Pair: 2021 -> 2023) ---
    {
        "title": "2021 Mercedes-Benz GLC 200 Progressive",
        "make": "Mercedes-Benz",
        "model": "GLC",
        "variant": "GLC 200 Progressive Petrol",
        "year": 2021,
        "price": 4200000.0,
        "km_driven": 36000,
        "fuel_type": "Petrol",
        "transmission": "Automatic",
        "body_type": "SUV",
        "color": "Polar White",
        "city": "Mumbai",
        "locality": "Andheri West",
        "latitude": 19.1363,
        "longitude": 72.8277,
        "source": "Local Dealer",
        "dealer_name": "Malhotra Premium Wheels",
        "dealer_phone": "+91 98200 12345",
        "dealer_email": "vikram@malhotrawheels.com",
        "dealer_address": "Link Road, Andheri West, Mumbai",
        "image_url": "https://images.unsplash.com/photo-1618843479313-40f8afb4b4d8?auto=format&fit=crop&w=1200&q=80",
        "gallery": [
            "https://images.unsplash.com/photo-1618843479313-40f8afb4b4d8?auto=format&fit=crop&w=1200&q=80"
        ],
        "listing_url": "#",
        "is_verified": True,
        "featured": False
    },
    {
        "title": "2023 Mercedes-Benz GLC 300 4MATIC (New Gen)",
        "make": "Mercedes-Benz",
        "model": "GLC",
        "variant": "GLC 300 4MATIC New Generation",
        "year": 2023,
        "price": 6350000.0,
        "km_driven": 14000,
        "fuel_type": "Petrol",
        "transmission": "Automatic",
        "body_type": "SUV",
        "color": "Nautical Blue Metallic",
        "city": "Mumbai",
        "locality": "Bandra Kurla Complex",
        "latitude": 19.0657,
        "longitude": 72.8687,
        "source": "Spinny",
        "dealer_name": "Spinny Max Luxury Hub",
        "dealer_phone": "+91 727 727 7275",
        "dealer_email": "bkc@spinny.com",
        "dealer_address": "G Block, BKC, Bandra East, Mumbai",
        "image_url": "https://images.unsplash.com/photo-1618843479313-40f8afb4b4d8?auto=format&fit=crop&w=1200&q=80",
        "gallery": [
            "https://images.unsplash.com/photo-1618843479313-40f8afb4b4d8?auto=format&fit=crop&w=1200&q=80"
        ],
        "listing_url": "https://spinny.com/buy-used-mercedes-glc-2023",
        "is_verified": True,
        "featured": True
    },

    # --- KIA SELTOS (Pair: 2020 -> 2023) ---
    {
        "title": "2020 Kia Seltos HTX 1.5 Petrol MT",
        "make": "Kia",
        "model": "Seltos",
        "variant": "HTX 1.5 Smartstream MT",
        "year": 2020,
        "price": 1150000.0,
        "km_driven": 47000,
        "fuel_type": "Petrol",
        "transmission": "Manual",
        "body_type": "SUV",
        "color": "Glacier White Pearl",
        "city": "Bengaluru",
        "locality": "Indiranagar",
        "latitude": 12.9784,
        "longitude": 77.6408,
        "source": "Local Dealer",
        "dealer_name": "Silicon City Auto Hub",
        "dealer_phone": "+91 98450 67890",
        "dealer_email": "karthik@siliconcityautohub.com",
        "dealer_address": "100 Feet Road, Indiranagar, Bengaluru",
        "image_url": "https://images.unsplash.com/photo-1549399542-7e3f8b79c341?auto=format&fit=crop&w=1200&q=80",
        "gallery": [
            "https://images.unsplash.com/photo-1549399542-7e3f8b79c341?auto=format&fit=crop&w=1200&q=80"
        ],
        "listing_url": "#",
        "is_verified": True,
        "featured": False
    },
    {
        "title": "2023 Kia Seltos GTX Plus 1.5 Turbo DCT (Facelift ADAS)",
        "make": "Kia",
        "model": "Seltos",
        "variant": "GTX+ 1.5 Turbo DCT ADAS Level 2",
        "year": 2023,
        "price": 1820000.0,
        "km_driven": 15800,
        "fuel_type": "Petrol",
        "transmission": "Automatic",
        "body_type": "SUV",
        "color": "Pewter Olive",
        "city": "Bengaluru",
        "locality": "Koramangala",
        "latitude": 12.9352,
        "longitude": 77.6245,
        "source": "Cars24",
        "dealer_name": "Cars24 Hub Koramangala",
        "dealer_phone": "+91 1800 258 5656",
        "dealer_email": "koramangala@cars24.com",
        "dealer_address": "80 Feet Road, Koramangala, Bengaluru",
        "image_url": "https://images.unsplash.com/photo-1549399542-7e3f8b79c341?auto=format&fit=crop&w=1200&q=80",
        "gallery": [
            "https://images.unsplash.com/photo-1549399542-7e3f8b79c341?auto=format&fit=crop&w=1200&q=80"
        ],
        "listing_url": "https://cars24.com/buy-used-kia-seltos-2023",
        "is_verified": True,
        "featured": True
    },

    # --- TOYOTA INNOVA HYCROSS / CRYSTA (Pair: 2020 -> 2023) ---
    {
        "title": "2020 Toyota Innova Crysta 2.4 VX 7-Seater",
        "make": "Toyota",
        "model": "Innova",
        "variant": "Crysta 2.4 VX 7-Str Manual",
        "year": 2020,
        "price": 1890000.0,
        "km_driven": 56000,
        "fuel_type": "Diesel",
        "transmission": "Manual",
        "body_type": "SUV",
        "color": "Garnet Red",
        "city": "Pune",
        "locality": "Koregaon Park",
        "latitude": 18.5362,
        "longitude": 73.8940,
        "source": "Local Dealer",
        "dealer_name": "Deccan Elite Motorcars",
        "dealer_phone": "+91 98900 11223",
        "dealer_email": "amit@deccanelite.com",
        "dealer_address": "North Main Road, Koregaon Park, Pune",
        "image_url": "https://images.unsplash.com/photo-1568605117036-5fe5e7bab0b7?auto=format&fit=crop&w=1200&q=80",
        "gallery": [
            "https://images.unsplash.com/photo-1568605117036-5fe5e7bab0b7?auto=format&fit=crop&w=1200&q=80"
        ],
        "listing_url": "#",
        "is_verified": True,
        "featured": False
    },
    {
        "title": "2023 Toyota Innova Hycross ZX (O) Hybrid",
        "make": "Toyota",
        "model": "Innova",
        "variant": "Hycross ZX(O) Strong Hybrid e-CVT Ottoman Seats",
        "year": 2023,
        "price": 2980000.0,
        "km_driven": 18000,
        "fuel_type": "Hybrid",
        "transmission": "Automatic",
        "body_type": "SUV",
        "color": "Blackish Ageha Glass Flake",
        "city": "Pune",
        "locality": "Baner",
        "latitude": 18.5590,
        "longitude": 73.7868,
        "source": "Spinny",
        "dealer_name": "Spinny Hub Baner",
        "dealer_phone": "+91 727 727 7275",
        "dealer_email": "baner@spinny.com",
        "dealer_address": "Baner Road, Pune",
        "image_url": "https://images.unsplash.com/photo-1568605117036-5fe5e7bab0b7?auto=format&fit=crop&w=1200&q=80",
        "gallery": [
            "https://images.unsplash.com/photo-1568605117036-5fe5e7bab0b7?auto=format&fit=crop&w=1200&q=80"
        ],
        "listing_url": "https://spinny.com/buy-used-toyota-innova-hycross-2023",
        "is_verified": True,
        "featured": True
    },

    # --- MARUTI SUZUKI GRAND VITARA (Pair: 2022 -> 2024) ---
    {
        "title": "2022 Maruti Suzuki Grand Vitara Alpha Strong Hybrid",
        "make": "Maruti Suzuki",
        "model": "Grand Vitara",
        "variant": "Alpha+ Intelligent Electric Hybrid e-CVT",
        "year": 2022,
        "price": 1640000.0,
        "km_driven": 22000,
        "fuel_type": "Hybrid",
        "transmission": "Automatic",
        "body_type": "SUV",
        "color": "Nexa Blue",
        "city": "Delhi",
        "locality": "Connaught Place",
        "latitude": 28.6315,
        "longitude": 77.2167,
        "source": "Cars24",
        "dealer_name": "Cars24 Mega Hub Connaught Place",
        "dealer_phone": "+91 1800 258 5656",
        "dealer_email": "cp@cars24.com",
        "dealer_address": "Inner Circle, Connaught Place, New Delhi",
        "image_url": "https://images.unsplash.com/photo-1549399542-7e3f8b79c341?auto=format&fit=crop&w=1200&q=80",
        "gallery": [
            "https://images.unsplash.com/photo-1549399542-7e3f8b79c341?auto=format&fit=crop&w=1200&q=80"
        ],
        "listing_url": "https://cars24.com/buy-used-maruti-grand-vitara-2022",
        "is_verified": True,
        "featured": False
    },
    {
        "title": "2024 Maruti Suzuki Grand Vitara Alpha AllGrip 4WD",
        "make": "Maruti Suzuki",
        "model": "Grand Vitara",
        "variant": "Alpha AllGrip 4WD Manual Panoramic Sunroof",
        "year": 2024,
        "price": 1820000.0,
        "km_driven": 7500,
        "fuel_type": "Petrol",
        "transmission": "Manual",
        "body_type": "SUV",
        "color": "Splendid Silver / Midnight Black Roof",
        "city": "Delhi",
        "locality": "South Extension",
        "latitude": 28.5700,
        "longitude": 77.2200,
        "source": "Local Dealer",
        "dealer_name": "Delhi NCR Car Studio",
        "dealer_phone": "+91 98110 54321",
        "dealer_email": "rohit@delhicarstudio.com",
        "dealer_address": "Ring Road, South Extension Part II, New Delhi",
        "image_url": "https://images.unsplash.com/photo-1549399542-7e3f8b79c341?auto=format&fit=crop&w=1200&q=80",
        "gallery": [
            "https://images.unsplash.com/photo-1549399542-7e3f8b79c341?auto=format&fit=crop&w=1200&q=80"
        ],
        "listing_url": "#",
        "is_verified": True,
        "featured": True
    },

    # --- TESLA MODEL Y (EV Flagship 2022 -> 2024) ---
    {
        "title": "2022 Tesla Model Y Long Range Dual Motor AWD",
        "make": "Tesla",
        "model": "Model Y",
        "variant": "Long Range AWD Dual Motor",
        "year": 2022,
        "price": 5400000.0,
        "km_driven": 26000,
        "fuel_type": "Electric",
        "transmission": "Automatic",
        "body_type": "SUV",
        "color": "Midnight Silver Metallic",
        "city": "Mumbai",
        "locality": "Bandra West",
        "latitude": 19.0596,
        "longitude": 72.8295,
        "source": "Local Dealer",
        "dealer_name": "Malhotra Premium Wheels",
        "dealer_phone": "+91 98200 12345",
        "dealer_email": "vikram@malhotrawheels.com",
        "dealer_address": "Link Road, Andheri West, Mumbai",
        "image_url": "https://images.unsplash.com/photo-1617788138017-80ad40651399?auto=format&fit=crop&w=1200&q=80",
        "gallery": [
            "https://images.unsplash.com/photo-1617788138017-80ad40651399?auto=format&fit=crop&w=1200&q=80"
        ],
        "listing_url": "#",
        "is_verified": True,
        "featured": False
    },
    {
        "title": "2024 Tesla Model Y Performance AWD (21'' Wheels)",
        "make": "Tesla",
        "model": "Model Y",
        "variant": "Performance AWD Carbon Spoiler + Überturbine",
        "year": 2024,
        "price": 6850000.0,
        "km_driven": 8200,
        "fuel_type": "Electric",
        "transmission": "Automatic",
        "body_type": "SUV",
        "color": "Deep Blue Metallic",
        "city": "Bengaluru",
        "locality": "Whitefield",
        "latitude": 12.9698,
        "longitude": 77.7500,
        "source": "Spinny",
        "dealer_name": "Spinny Tech Hub Whitefield",
        "dealer_phone": "+91 727 727 7275",
        "dealer_email": "whitefield@spinny.com",
        "dealer_address": "ITPL Main Road, Whitefield, Bengaluru",
        "image_url": "https://images.unsplash.com/photo-1560958089-b8a1929cea89?auto=format&fit=crop&w=1200&q=80",
        "gallery": [
            "https://images.unsplash.com/photo-1560958089-b8a1929cea89?auto=format&fit=crop&w=1200&q=80"
        ],
        "listing_url": "https://spinny.com/buy-used-tesla-model-y-2024",
        "is_verified": True,
        "featured": True
    }
]

def seed_database():
    """
    Initializes DB tables and seeds sample dealerships and listings.
    Applies deduplication clustering across initial mock listings.
    """
    init_db()
    db: Session = SessionLocal()
    try:
        # Re-seed dealers
        db.query(DealerModel).delete()
        for d_data in SEED_DEALERS:
            dealer = DealerModel(**d_data)
            db.add(dealer)
        db.commit()

        # Run deduplication clustering on raw seed listings
        clustered = DedupEngine.cluster_listings(SEED_LISTINGS)

        # Re-seed listings
        db.query(ListingModel).delete()
        for item in clustered:
            gallery_json = json.dumps(item.get("gallery") or [item["image_url"]])
            listing = ListingModel(
                title=item["title"],
                make=item["make"],
                model=item["model"],
                variant=item.get("variant", ""),
                year=item["year"],
                price=item["price"],
                km_driven=item["km_driven"],
                fuel_type=item["fuel_type"],
                transmission=item["transmission"],
                body_type=item.get("body_type", "SUV"),
                color=item.get("color", "White"),
                city=item["city"],
                locality=item.get("locality", ""),
                latitude=item["latitude"],
                longitude=item["longitude"],
                source=item["source"],
                dealer_name=item.get("dealer_name"),
                dealer_phone=item.get("dealer_phone"),
                dealer_email=item.get("dealer_email"),
                dealer_address=item.get("dealer_address"),
                image_url=item["image_url"],
                gallery=gallery_json,
                listing_url=item.get("listing_url", "#"),
                dedup_cluster_id=item.get("dedup_cluster_id"),
                is_verified=item.get("is_verified", True),
                featured=item.get("featured", False)
            )
            db.add(listing)

        db.commit()
        print("Database seeded with Indian listings and dealers successfully.")
    except Exception as e:
        db.rollback()
        print(f"Error seeding database: {e}")
    finally:
        db.close()

if __name__ == "__main__":
    seed_database()
