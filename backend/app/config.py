import os

class Settings:
    PROJECT_NAME: str = "DreamCar Finder"
    API_V1_STR: str = "/api"
    DATABASE_URL: str = os.getenv("DATABASE_URL", "sqlite:///./dreamcar.db")
    MEILISEARCH_URL: str = os.getenv("MEILISEARCH_URL", "http://localhost:7700")
    MEILISEARCH_KEY: str = os.getenv("MEILISEARCH_KEY", "masterKey")
    REDIS_URL: str = os.getenv("REDIS_URL", "redis://localhost:6379/0")
    
    # Target region default (India - New Delhi coordinates supported)
    DEFAULT_CITY: str = "Delhi"
    DEFAULT_LATITUDE: float = 28.6139
    DEFAULT_LONGITUDE: float = 77.2090
    DEFAULT_SEARCH_RADIUS_KM: float = 100.0

    CORS_ORIGINS: list[str] = [
        "http://localhost:3000",
        "http://127.0.0.1:3000",
        "http://localhost:8000",
        "http://127.0.0.1:8000",
        "*"
    ]

settings = Settings()
