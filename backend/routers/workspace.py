
from fastapi import APIRouter, HTTPException, Query

router = APIRouter(
    prefix="/api/workspace",
    tags=["Local Workspace"]
)

# Demo listings for development.
# Replace these with verified vendor submissions before launch.
VENDORS = [
    {
        "id": "artisan001",
        "name": "Demo Sohrai Art Studio",
        "category": "Art & Handicrafts",
        "location": "Hazaribagh",
        "description": "Explore traditional Sohrai-inspired paintings and handmade artwork.",
        "offerings": ["Sohrai paintings", "Wall art", "Hand-painted decor"],
        "price_range": "₹200 onwards",
        "contact": "",
        "image": "",
        "featured": True
    },
    {
        "id": "artisan002",
        "name": "Demo Tribal Craft Collective",
        "category": "Art & Handicrafts",
        "location": "Ranchi",
        "description": "Discover handmade crafts inspired by Jharkhand's cultural heritage.",
        "offerings": ["Handmade crafts", "Decorative items"],
        "price_range": "₹150 onwards",
        "contact": "",
        "image": "",
        "featured": True
    },
    {
        "id": "vendor003",
        "name": "Demo Eco-Friendly Store",
        "category": "Eco-Friendly Products",
        "location": "Jamshedpur",
        "description": "A sample listing for sustainable and reusable products.",
        "offerings": ["Reusable bags", "Natural products"],
        "price_range": "₹100 onwards",
        "contact": "",
        "image": "",
        "featured": False
    },
    {
        "id": "experience004",
        "name": "Demo Village Experience",
        "category": "Local Experiences",
        "location": "Netarhat",
        "description": "A sample listing for cultural and community-led experiences.",
        "offerings": ["Village visits", "Cultural activities"],
        "price_range": "Contact for details",
        "contact": "",
        "image": "",
        "featured": True
    },
    {
        "id": "vendor005",
        "name": "Demo Local Food Experience",
        "category": "Food & Cuisine",
        "location": "Deoghar",
        "description": "A sample listing highlighting regional food experiences.",
        "offerings": ["Traditional cuisine", "Local food experiences"],
        "price_range": "Contact for details",
        "contact": "",
        "image": "",
        "featured": False
    }
]


@router.get("/")
def workspace_home():
    return {
        "message": "Welcome to JATRA Local Workspace",
        "total": len(VENDORS),
        "categories": sorted({
            vendor["category"] for vendor in VENDORS
        })
    }


@router.get("/vendors")
def get_vendors(
    category: str | None = Query(default=None),
    location: str | None = Query(default=None),
    search: str | None = Query(default=None)
):
    results = VENDORS.copy()

    if category and category.lower() != "all":
        results = [
            vendor for vendor in results
            if vendor["category"].lower() == category.lower()
        ]

    if location and location.lower() != "all":
        results = [
            vendor for vendor in results
            if vendor["location"].lower() == location.lower()
        ]

    if search:
        term = search.strip().lower()
        results = [
            vendor for vendor in results
            if term in vendor["name"].lower()
            or term in vendor["description"].lower()
            or term in vendor["location"].lower()
            or any(term in item.lower() for item in vendor["offerings"])
        ]

    return {
        "total": len(results),
        "vendors": results
    }


@router.get("/vendors/{vendor_id}")
def get_vendor(vendor_id: str):
    for vendor in VENDORS:
        if vendor["id"] == vendor_id:
            return vendor

    raise HTTPException(
        status_code=404,
        detail="Vendor not found"
    )
