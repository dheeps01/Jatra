
from math import radians, sin, cos, sqrt, atan2


DESTINATION_PROFILES = {
    "hundru-falls": {
        "interests": ["waterfalls", "nature", "adventure"],
        "budget": "budget",
    },
    "dassam-falls": {
        "interests": ["waterfalls", "nature", "photography"],
        "budget": "budget",
    },
    "jonha-falls": {
        "interests": ["waterfalls", "nature", "trekking"],
        "budget": "budget",
    },
    "hirni-falls": {
        "interests": ["waterfalls", "nature", "adventure"],
        "budget": "budget",
    },
    "lodh-falls": {
        "interests": ["waterfalls", "nature", "adventure"],
        "budget": "budget",
    },
    "netarhat": {
        "interests": ["hills", "nature", "sunrise", "photography"],
        "budget": "moderate",
    },
    "patratu-valley": {
        "interests": ["hills", "nature", "photography", "adventure"],
        "budget": "moderate",
    },
    "tagore-hill": {
        "interests": ["hills", "culture", "history", "photography"],
        "budget": "budget",
    },
    "betla-national-park": {
        "interests": ["wildlife", "nature", "adventure"],
        "budget": "moderate",
    },
    "dalma-wildlife-sanctuary": {
        "interests": ["wildlife", "nature", "trekking"],
        "budget": "moderate",
    },
    "hazaribagh-wildlife-sanctuary": {
        "interests": ["wildlife", "nature", "photography"],
        "budget": "moderate",
    },
    "deori-temple": {
        "interests": ["culture", "history", "spirituality"],
        "budget": "budget",
    },
    "maluti-temple-village": {
        "interests": ["culture", "history", "architecture"],
        "budget": "moderate",
    },
    "sohrai-khovar-art": {
        "interests": ["culture", "art", "tradition", "local experiences"],
        "budget": "budget",
    },
}


# Approximate city coordinates: latitude, longitude
CITY_COORDINATES = {
    "ranchi": (23.3441, 85.3096),
    "jamshedpur": (22.8046, 86.2029),
    "dhanbad": (23.7957, 86.4304),
    "bokaro": (23.6693, 86.1511),
    "hazaribagh": (23.9929, 85.3616),
    "deoghar": (24.4850, 86.6948),
}


# Approximate destination coordinates: latitude, longitude
DESTINATION_COORDINATES = {
    "hundru-falls": (23.4506, 85.6661),
    "dassam-falls": (23.1464, 85.4672),
    "jonha-falls": (23.3406, 85.6075),
    "hirni-falls": (22.8077, 85.3645),
    "lodh-falls": (23.4811, 84.0195),
    "netarhat": (23.4750, 84.2670),
    "patratu-valley": (23.5746, 85.2739),
    "tagore-hill": (23.3850, 85.3290),
    "betla-national-park": (23.8700, 84.1900),
    "dalma-wildlife-sanctuary": (22.8800, 86.1700),
    "hazaribagh-wildlife-sanctuary": (23.9900, 85.3600),
    "deori-temple": (23.1600, 85.5500),
    "maluti-temple-village": (24.2700, 87.5500),
    "sohrai-khovar-art": (23.9900, 85.3600),
}



def calculate_distance_km(point1, point2):
    """Calculate approximate straight-line distance between two coordinates."""

    lat1, lon1 = point1
    lat2, lon2 = point2

    earth_radius = 6371

    lat1 = radians(lat1)
    lon1 = radians(lon1)
    lat2 = radians(lat2)
    lon2 = radians(lon2)

    delta_lat = lat2 - lat1
    delta_lon = lon2 - lon1

    a = (
        sin(delta_lat / 2) ** 2
        + cos(lat1) * cos(lat2) * sin(delta_lon / 2) ** 2
    )

    c = 2 * atan2(sqrt(a), sqrt(1 - a))

    return earth_radius * c



def get_distance_score(distance):
    """Give a small ranking preference to destinations closer to the starting city."""

    if distance <= 30:
        return 8
    elif distance <= 75:
        return 6
    elif distance <= 150:
        return 4
    elif distance <= 250:
        return 2

    return 0


def recommend_destinations(destinations, request):
    recommendations = []

    selected_interests = {
        interest.strip().lower()
        for interest in request.interests
        if interest.strip()
    }

    starting_city = request.starting_city.strip().lower()
    starting_coordinates = CITY_COORDINATES.get(starting_city)

    for destination in destinations:
        slug = destination["slug"]
        profile = DESTINATION_PROFILES.get(slug, {})

        destination_interests = set(profile.get("interests", []))

        matching_interests = (
            selected_interests & destination_interests
        )

        # If interests are selected, require at least one interest match.
        if selected_interests and not matching_interests:
            continue

        score = 10 if not selected_interests else len(matching_interests) * 10

        # Budget is a preference bonus, not the only reason to recommend.
        if profile.get("budget") == request.budget:
            score += 3

        distance = None

        destination_coordinates = DESTINATION_COORDINATES.get(slug)

        if starting_coordinates and destination_coordinates:
            distance = calculate_distance_km(
                starting_coordinates,
                destination_coordinates
            )

            score += get_distance_score(distance)

        recommendations.append({
            **destination,
            "score": score,
            "matched_interests": sorted(matching_interests),
            "distance_from_start_km": (
                round(distance, 1) if distance is not None else None
            ),
            "budget_match": profile.get("budget") == request.budget,
        })

    recommendations.sort(
        key=lambda item: (
            -item["score"],
            item["distance_from_start_km"]
            if item["distance_from_start_km"] is not None
            else float("inf")
        )
    )

    return recommendations
