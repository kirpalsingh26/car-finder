import json
from typing import List, Dict, Any
from sqlalchemy.orm import Session
from apscheduler.schedulers.background import BackgroundScheduler
from app.database import SessionLocal
from app.models import ListingModel, ScraperStagingModel
from app.scrapers.cars24_scraper import Cars24Scraper
from app.scrapers.spinny_scraper import SpinnyScraper
from app.scrapers.carwale_scraper import CarWaleScraper
from app.services.normalizer import DataNormalizer
from app.services.dedup_engine import DedupEngine

scheduler = BackgroundScheduler()

class ScraperOrchestrator:
    scrapers = [
        Cars24Scraper(),
        SpinnyScraper(),
        CarWaleScraper()
    ]

    @classmethod
    async def run_all_scrapers(cls, db: Session, city: str = "San Francisco", category: str = "SUV") -> Dict[str, Any]:
        """
        Executes all active scrapers, normalizes the data, applies deduplication,
        and saves the processed listings into the database.
        """
        total_scraped = 0
        raw_items: List[Dict[str, Any]] = []

        for scraper in cls.scrapers:
            try:
                items = await scraper.fetch_raw_listings(city=city, category=category)
                total_scraped += len(items)

                # Record in scraper staging table
                staging_entry = ScraperStagingModel(
                    source=scraper.source_name,
                    raw_payload=json.dumps(items),
                    status="pending"
                )
                db.add(staging_entry)
                db.commit()

                # Normalize each listing
                for it in items:
                    norm = DataNormalizer.normalize_listing(it)
                    raw_items.append(norm)

                staging_entry.status = "normalized"
                db.commit()

            except Exception as e:
                print(f"Error executing scraper {scraper.source_name}: {e}")

        # Run deduplication clustering
        clustered = DedupEngine.cluster_listings(raw_items)

        # Upsert or insert into listings table
        saved_count = 0
        for item in clustered:
            # Check if listing already exists by title, source, dealer
            existing = db.query(ListingModel).filter(
                ListingModel.title == item["title"],
                ListingModel.source == item["source"]
            ).first()

            gallery_json = json.dumps(item.get("gallery") or [item["image_url"]])

            if existing:
                existing.price = item["price"]
                existing.km_driven = item["km_driven"]
                existing.dedup_cluster_id = item["dedup_cluster_id"]
                existing.gallery = gallery_json
            else:
                new_item = ListingModel(
                    title=item["title"],
                    make=item["make"],
                    model=item["model"],
                    variant=item["variant"],
                    year=item["year"],
                    price=item["price"],
                    km_driven=item["km_driven"],
                    fuel_type=item["fuel_type"],
                    transmission=item["transmission"],
                    body_type=item["body_type"],
                    color=item["color"],
                    city=item["city"],
                    locality=item["locality"],
                    latitude=item["latitude"],
                    longitude=item["longitude"],
                    source=item["source"],
                    dealer_name=item["dealer_name"],
                    dealer_phone=item["dealer_phone"],
                    dealer_email=item["dealer_email"],
                    dealer_address=item["dealer_address"],
                    image_url=item["image_url"],
                    gallery=gallery_json,
                    listing_url=item["listing_url"],
                    dedup_cluster_id=item["dedup_cluster_id"],
                    is_verified=item["is_verified"],
                    featured=item["featured"]
                )
                db.add(new_item)
                saved_count += 1

        db.commit()

        return {
            "status": "success",
            "total_scraped": total_scraped,
            "newly_saved": saved_count,
            "total_normalized": len(clustered)
        }

def scheduled_scraper_job():
    """Background cron job executed by APScheduler"""
    import asyncio
    db = SessionLocal()
    try:
        asyncio.run(ScraperOrchestrator.run_all_scrapers(db))
    finally:
        db.close()

def start_scheduler():
    if not scheduler.running:
        scheduler.add_job(scheduled_scraper_job, 'interval', hours=6, id='scrape_cars_job')
        scheduler.start()
