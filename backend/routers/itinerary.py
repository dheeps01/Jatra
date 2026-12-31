
from fastapi import APIRouter

from models.itinerary import ItineraryRequest
from services.recommendation_service import recommend_destinations

router = APIRouter(
    prefix="/api/itinerary",
    tags=["Itinerary"]
)

# Initial destination dataset.
# These slugs must match the frontend destinations.js file.
DESTINATIONS = [
    {"slug": "hundru-falls", "name": "Hundru Falls", "location": "Ranchi", "category": "Waterfalls"},
    {"slug": "dassam-falls", "name": "Dassam Falls", "location": "Ranchi", "category": "Waterfalls"},
    {"slug": "jonha-falls", "name": "Jonha Falls", "location": "Ranchi", "category": "Waterfalls"},
    {"slug": "hirni-falls", "name": "Hirni Falls", "location": "West Singhbhum", "category": "Waterfalls"},
    {"slug": "lodh-falls", "name": "Lodh Falls", "location": "Latehar", "category": "Waterfalls"},
    {"slug": "netarhat", "name": "Netarhat", "location": "Latehar", "category": "Hills & Scenic"},
    {"slug": "patratu-valley", "name": "Patratu Valley", "location": "Ramgarh", "category": "Hills & Scenic"},
    {"slug": "tagore-hill", "name": "Tagore Hill", "location": "Ranchi", "category": "Hills & Scenic"},
    {"slug": "betla-national-park", "name": "Betla National Park", "location": "Latehar and Palamu", "category": "Wildlife & Nature"},
    {"slug": "dalma-wildlife-sanctuary", "name": "Dalma Wildlife Sanctuary", "location": "East Singhbhum", "category": "Wildlife & Nature"},
    {"slug": "hazaribagh-wildlife-sanctuary", "name": "Hazaribagh Wildlife Sanctuary", "location": "Hazaribagh", "category": "Wildlife & Nature"},
    {"slug": "deori-temple", "name": "Deori Temple", "location": "Tamar, Ranchi", "category": "Culture & Heritage"},
    {"slug": "maluti-temple-village", "name": "Maluti Temple Village", "location": "Dumka", "category": "Culture & Heritage"},
    {"slug": "sohrai-khovar-art", "name": "Sohrai & Khovar Art", "location": "Jharkhand", "category": "Culture & Heritage"},
]


@router.post("/recommend")
def get_recommendations(request: ItineraryRequest):
    recommendations = recommend_destinations(
        DESTINATIONS,
        request
    )

    return {
        "message": "Recommendations generated successfully",
        "total": len(recommendations),
        "recommendations": recommendations
    }
