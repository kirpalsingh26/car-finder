from typing import List, Dict, Any, Optional, Tuple
from sqlalchemy.orm import Session
from rapidfuzz import fuzz
from app.models import ListingModel, SearchParams, ListingResponse, SearchResultsResponse
from app.database import calculate_haversine_distance

class SearchService:
    @classmethod
    def search_listings(cls, db: Session, params: SearchParams) -> SearchResultsResponse:
        query = db.query(ListingModel)

        # 1. Structural DB Filters
        if params.make:
            query = query.filter(ListingModel.make.ilike(f"%{params.make}%"))
        if params.model:
            query = query.filter(ListingModel.model.ilike(f"%{params.model}%"))
        if params.fuel_type:
            query = query.filter(ListingModel.fuel_type.ilike(f"%{params.fuel_type}%"))
        if params.transmission:
            query = query.filter(ListingModel.transmission.ilike(f"%{params.transmission}%"))
        if params.body_type:
            query = query.filter(ListingModel.body_type.ilike(f"%{params.body_type}%"))
        if params.year_min:
            query = query.filter(ListingModel.year >= params.year_min)
        if params.year_max:
            query = query.filter(ListingModel.year <= params.year_max)
        if params.price_min:
            query = query.filter(ListingModel.price >= params.price_min)
        if params.price_max:
            query = query.filter(ListingModel.price <= params.price_max)
        if params.km_max:
            query = query.filter(ListingModel.km_driven <= params.km_max)
        if params.source:
            query = query.filter(ListingModel.source.ilike(f"%{params.source}%"))

        all_candidates = query.all()

        user_lat = params.lat if params.lat is not None else 37.7749
        user_lng = params.lng if params.lng is not None else -122.4194

        filtered_results: List[Dict[str, Any]] = []

        # 2. Text Search & Geospatial Radius / Distance Calculation
        search_term = (params.q or "").strip().lower()

        for item in all_candidates:
            item_dict = item.to_dict()

            # Distance calculation
            dist = calculate_haversine_distance(
                user_lat, user_lng,
                item.latitude, item.longitude
            )
            item_dict["distance_km"] = dist

            # Text query matching
            match_score = 100.0
            if search_term:
                search_corpus = f"{item.year} {item.make} {item.model} {item.variant} {item.body_type} {item.fuel_type} {item.transmission} {item.city} {item.locality}".lower()
                
                # Check for exact substring match
                if search_term in search_corpus:
                    match_score = 100.0
                else:
                    # Token and word-level fuzzy match
                    token_score = fuzz.token_set_ratio(search_term, search_corpus)
                    words = search_corpus.split()
                    max_word_score = max((fuzz.ratio(search_term, w) for w in words), default=0)
                    match_score = max(token_score, max_word_score)

                    # Threshold for relevancy
                    if match_score < 70.0:
                        continue

            item_dict["match_score"] = round(match_score, 1)
            filtered_results.append(item_dict)

        # Radius filter: if radius is specified and we have cars within radius, filter; otherwise keep all and sort by distance
        if params.radius_km and params.radius_km > 0 and params.lat is not None and params.lng is not None:
            within_radius = [x for x in filtered_results if x["distance_km"] <= params.radius_km]
            if within_radius:
                filtered_results = within_radius

        # 3. Sorting
        sort_by = params.sort_by or "best_match"
        if sort_by == "distance":
            filtered_results.sort(key=lambda x: (x["distance_km"], -x["match_score"]))
        elif sort_by == "price_asc":
            filtered_results.sort(key=lambda x: x["price"])
        elif sort_by == "price_desc":
            filtered_results.sort(key=lambda x: -x["price"])
        elif sort_by == "year_desc":
            filtered_results.sort(key=lambda x: (-x["year"], x["distance_km"]))
        elif sort_by == "km_asc":
            filtered_results.sort(key=lambda x: (x["km_driven"], x["price"]))
        else: # best_match
            # Weighted formula: Relevancy Score (70%) + Distance Proximity (30%)
            def calculate_rank(x):
                dist_factor = max(0, 100 - (x["distance_km"] * 1.5))
                return -(x["match_score"] * 0.75 + dist_factor * 0.25)
            filtered_results.sort(key=calculate_rank)

        # 4. Aggregations / Facets
        makes_count = {}
        fuels_count = {}
        trans_count = {}
        sources_count = {}
        body_count = {}

        for r in filtered_results:
            makes_count[r["make"]] = makes_count.get(r["make"], 0) + 1
            fuels_count[r["fuel_type"]] = fuels_count.get(r["fuel_type"], 0) + 1
            trans_count[r["transmission"]] = trans_count.get(r["transmission"], 0) + 1
            sources_count[r["source"]] = sources_count.get(r["source"], 0) + 1
            body_count[r["body_type"]] = body_count.get(r["body_type"], 0) + 1

        total = len(filtered_results)
        page = max(1, params.page)
        page_size = max(1, min(params.page_size, 100))
        start_idx = (page - 1) * page_size
        end_idx = start_idx + page_size
        paged_items = filtered_results[start_idx:end_idx]

        return SearchResultsResponse(
            total=total,
            page=page,
            page_size=page_size,
            results=[ListingResponse(**item) for item in paged_items],
            user_location={"latitude": user_lat, "longitude": user_lng},
            facets={
                "makes": makes_count,
                "fuel_types": fuels_count,
                "transmissions": trans_count,
                "sources": sources_count,
                "body_types": body_count
            }
        )
