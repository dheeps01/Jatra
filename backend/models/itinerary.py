
from pydantic import BaseModel, Field
from typing import List, Literal


class ItineraryRequest(BaseModel):
    starting_city: str = "Ranchi"

    interests: List[str] = Field(default_factory=list)

    budget: Literal["budget", "moderate", "premium"] = "moderate"

    pace: Literal["relaxed", "balanced", "packed"] = "balanced"

    total_days: int = Field(default=3, ge=1, le=14)
