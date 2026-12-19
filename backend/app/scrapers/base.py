from abc import ABC, abstractmethod
from typing import List, Dict, Any

class BaseScraper(ABC):
    @property
    @abstractmethod
    def source_name(self) -> str:
        """Name of the data source e.g. Cars24, Spinny, CarWale"""
        pass

    @abstractmethod
    async def fetch_raw_listings(self, city: str = "San Francisco", category: str = "SUV", limit: int = 20) -> List[Dict[str, Any]]:
        """Fetch raw listings from the source site or API feeds."""
        pass
