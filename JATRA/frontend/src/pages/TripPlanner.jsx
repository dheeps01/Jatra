
import { useState, useRef, useEffect } from "react";
import { Link } from "react-router-dom";
import { destinations } from "../data/destinations";
import { destinationCoordinates } from "../data/destinationCoordinates";
import {
  ArrowLeft,
  ArrowRight,
  CalendarDays,
  MapPin,
  Compass,
  Check,
  RefreshCw,
  Route,
  Sparkles,
  LoaderCircle,
} from "lucide-react";

const API_URL = "https://jatra-9isf.onrender.com/api/itinerary/recommend";

const interestOptions = [
  { label: "Waterfalls", value: "waterfalls" },
  { label: "Hills", value: "hills" },
  { label: "Wildlife", value: "wildlife" },
  { label: "Nature", value: "nature" },
  { label: "Adventure", value: "adventure" },
  { label: "Photography", value: "photography" },
  { label: "Trekking", value: "trekking" },
  { label: "Culture", value: "culture" },
  { label: "History", value: "history" },
  { label: "Spirituality", value: "spirituality" },
  { label: "Architecture", value: "architecture" },
  { label: "Art", value: "art" },
  { label: "Tradition", value: "tradition" },
  { label: "Local Experiences", value: "local experiences" },
  { label: "Sunrise", value: "sunrise" },
];

const paceSettings = {
  relaxed: {
    stopsPerDay: 2,
    description: "Up to 2 stops per day",
  },
  balanced: {
    stopsPerDay: 3,
    description: "Up to 3 stops per day",
  },
  packed: {
    stopsPerDay: 4,
    description: "Up to 4 stops per day",
  },
};

function getDistanceKm(first, second) {
  const toRadians = (degrees) => (degrees * Math.PI) / 180;
  const earthRadius = 6371;

  const latDifference = toRadians(second.lat - first.lat);
  const lngDifference = toRadians(second.lng - first.lng);

  const a =
    Math.sin(latDifference / 2) ** 2 +
    Math.cos(toRadians(first.lat)) *
    Math.cos(toRadians(second.lat)) *
    Math.sin(lngDifference / 2) ** 2;

  return earthRadius * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
}

const cityCoordinates = {
  ranchi: { lat: 23.3441, lng: 85.3096 },
  jamshedpur: { lat: 22.8046, lng: 86.2029 },
  dhanbad: { lat: 23.7957, lng: 86.4304 },
  bokaro: { lat: 23.6693, lng: 86.1511 },
  hazaribagh: { lat: 23.9929, lng: 85.3616 },
  deoghar: { lat: 24.485, lng: 86.6948 },
};

function arrangeByProximity(places, startingCity) {
  if (places.length <= 1) return places;

  const remaining = [...places];

  let currentLocation =
    cityCoordinates[(startingCity || "").trim().toLowerCase()];

  if (!currentLocation) {
    return places;
  }

  const startLocation = currentLocation;
  const ordered = [];
  const unlocated = [];

  const validPlaces = remaining.filter((place) => {
    if (!destinationCoordinates[place.slug]) {
      unlocated.push(place);
      return false;
    }

    return true;
  });

  while (validPlaces.length > 0) {
    let nearestIndex = 0;
    let nearestDistance = Infinity;

    validPlaces.forEach((place, index) => {
      const distance = getDistanceKm(
        currentLocation,
        destinationCoordinates[place.slug]
      );

      if (distance < nearestDistance) {
        nearestDistance = distance;
        nearestIndex = index;
      }
    });

    const nextPlace = validPlaces.splice(nearestIndex, 1)[0];

    ordered.push(nextPlace);
    currentLocation = destinationCoordinates[nextPlace.slug];
  }

  const routeDistance = (route) => {
    let distance = 0;
    let previous = startLocation;

    for (const place of route) {
      const current = destinationCoordinates[place.slug];
      distance += getDistanceKm(previous, current);
      previous = current;
    }

    return distance;
  };

  let improved = true;
  let iterations = 0;

  while (improved && iterations < 100) {
    improved = false;
    iterations++;

    for (let i = 0; i < ordered.length - 1; i++) {
      for (let k = i + 1; k < ordered.length; k++) {
        const candidate = [
          ...ordered.slice(0, i),
          ...ordered.slice(i, k + 1).reverse(),
          ...ordered.slice(k + 1),
        ];

        if (routeDistance(candidate) < routeDistance(ordered) - 0.001) {
          ordered.splice(0, ordered.length, ...candidate);
          improved = true;
        }
      }
    }
  }

  return [...ordered, ...unlocated];
}

function createDailyPlan(orderedPlaces, totalDays, pace) {
  const dailyPlan = Array.from({ length: totalDays }, () => []);

  if (orderedPlaces.length === 0) return dailyPlan;

  const stopsPerDay = paceSettings[pace]?.stopsPerDay || 3;
  const requiredDays = Math.ceil(orderedPlaces.length / stopsPerDay);
  const activeDays = Math.min(totalDays, requiredDays);

  const baseStops = Math.floor(orderedPlaces.length / activeDays);
  const extraStops = orderedPlaces.length % activeDays;

  let currentIndex = 0;

  for (let day = 0; day < activeDays; day++) {
    const placesForDay = baseStops + (day < extraStops ? 1 : 0);

    dailyPlan[day] = orderedPlaces.slice(
      currentIndex,
      currentIndex + placesForDay
    );

    currentIndex += placesForDay;
  }

  return dailyPlan;
}

function TripPlanner() {
  const [startingCity, setStartingCity] = useState("Ranchi");
  const [interests, setInterests] = useState([]);
  const [budget, setBudget] = useState("moderate");
  const [pace, setPace] = useState("balanced");

  const [selectedPlaces, setSelectedPlaces] = useState([]);
  const [days, setDays] = useState(3);
  const [itinerary, setItinerary] = useState([]);

  const [recommendations, setRecommendations] = useState([]);
  const [hasSearched, setHasSearched] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const itineraryRef = useRef(null);

  useEffect(() => {
    if (itinerary.length > 0 && itineraryRef.current) {
      itineraryRef.current.scrollIntoView({
        behavior: "smooth",
        block: "start",
      });
    }
  }, [itinerary]);

  const toggleInterest = (value) => {
    setInterests((previous) =>
      previous.includes(value)
        ? previous.filter((item) => item !== value)
        : [...previous, value]
    );

    setItinerary([]);
  };

  const findRecommendations = async () => {
    setLoading(true);
    setError("");
    setItinerary([]);
    setSelectedPlaces([]);
    setRecommendations([]);
    setHasSearched(false);

    try {
      const response = await fetch(API_URL, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          starting_city: startingCity,
          interests,
          budget,
          pace,
          total_days: days,
        }),
      });

      if (!response.ok) {
        throw new Error(
          `The recommendation service returned an error (${response.status}).`
        );
      }

      const data = await response.json();

      const recommendedPlaces = (data.recommendations || [])
        .filter((item) => {
          if (interests.length > 0) {
            return item.matched_interests?.length > 0;
          }

          return true;
        })
        .map((item) => {
          const fullDestination = destinations.find(
            (place) => place.slug === item.slug
          );

          if (!fullDestination) return null;

          return {
            ...fullDestination,
            recommendationScore: item.score,
            matchedInterests: item.matched_interests || [],
            distanceFromStartKm: item.distance_from_start_km,
            budgetMatch: item.budget_match,
          };
        })
        .filter(Boolean);

      setRecommendations(recommendedPlaces);
      setHasSearched(true);

      if (recommendedPlaces.length === 0) {
        setError(
          "No destinations matched those interests. Try selecting different interests."
        );
      }
    } catch (err) {
      console.error("Recommendation error:", err);

      setError(
        "Unable to connect to JATRA. Please make sure the FastAPI backend is running."
      );
    } finally {
      setLoading(false);
    }
  };

  const togglePlace = (slug) => {
    setSelectedPlaces((previous) =>
      previous.includes(slug)
        ? previous.filter((item) => item !== slug)
        : [...previous, slug]
    );

    setItinerary([]);
  };

  const generateItinerary = () => {
    if (selectedPlaces.length === 0) return;

    const chosenPlaces = selectedPlaces
      .map((slug) => destinations.find((place) => place.slug === slug))
      .filter(Boolean);

    const orderedPlaces = arrangeByProximity(
      chosenPlaces,
      startingCity
    );

    const dailyPlan = createDailyPlan(orderedPlaces, days, pace);

    setItinerary(dailyPlan);
  };

  const clearPlan = () => {
    setSelectedPlaces([]);
    setItinerary([]);
    setRecommendations([]);
    setHasSearched(false);
    setInterests([]);
    setStartingCity("Ranchi");
    setBudget("moderate");
    setPace("balanced");
    setDays(3);
    setError("");
  };

  const calculateDayDistance = (places) => {
    if (places.length < 2) return 0;

    let totalDistance = 0;

    for (let i = 0; i < places.length - 1; i++) {
      const first = destinationCoordinates[places[i].slug];
      const second = destinationCoordinates[places[i + 1].slug];

      if (!first || !second) return null;

      totalDistance += getDistanceKm(first, second);
    }

    return Math.round(totalDistance);
  };

  return (
    <main className="min-h-screen bg-[#101D16] text-white">
      {/* HEADER */}
      <header className="px-7 md:px-16 py-8">
        <Link
          to="/"
          className="inline-flex items-center gap-2 text-white/65 hover:text-[#D9A85B] transition"
        >
          <ArrowLeft size={18} />
          Back to JATRA
        </Link>

        <div className="mt-14 max-w-3xl">
          <p className="uppercase tracking-[4px] text-[#D9A85B] text-xs mb-5">
            Your journey, your way
          </p>

          <h1 className="font-display text-5xl md:text-7xl font-semibold">
            Plan your <em className="text-[#E5BD80]">journey.</em>
          </h1>

          <p className="text-white/60 text-lg leading-8 mt-6">
            Tell us what you love, discover destinations that match
            your interests, and create your own Jharkhand itinerary.
          </p>
        </div>
      </header>

      {/* TRAVEL PREFERENCES */}
      <section className="px-7 md:px-16 py-10">
        <div className="bg-[#1C3022] rounded-2xl p-7 md:p-10">
          <div className="flex items-center gap-3 mb-8">
            <Sparkles className="text-[#D9A85B]" size={26} />

            <div>
              <h2 className="font-display text-3xl font-semibold">
                Tell us about your trip
              </h2>

              <p className="text-white/50 text-sm mt-1">
                Your preferences help us discover suitable destinations.
              </p>
            </div>
          </div>

          {/* STARTING CITY */}
          <div className="mb-9">
            <label className="block text-white/75 text-sm mb-3">
              <MapPin size={16} className="inline mr-2 text-[#D9A85B]" />
              Where are you starting from?
            </label>

            <select
              value={startingCity}
              onChange={(e) => setStartingCity(e.target.value)}
              className="w-full rounded-xl border border-[#D9A85B]/30 bg-[#1C3022] px-4 py-3 text-white outline-none"
            >
              <option value="Ranchi">Ranchi</option>
              <option value="Jamshedpur">Jamshedpur</option>
              <option value="Dhanbad">Dhanbad</option>
              <option value="Bokaro">Bokaro</option>
              <option value="Hazaribagh">Hazaribagh</option>
              <option value="Deoghar">Deoghar</option>
            </select>
          </div>

          {/* INTERESTS */}
          <div className="mb-9">
            <h3 className="text-white/80 font-semibold mb-2">
              What interests you?
            </h3>

            <p className="text-white/45 text-sm mb-5">
              Choose one or more interests.
            </p>

            <div className="flex flex-wrap gap-3">
              {interestOptions.map((interest) => {
                const isSelected = interests.includes(interest.value);

                return (
                  <button
                    key={interest.value}
                    type="button"
                    onClick={() => toggleInterest(interest.value)}
                    className={`px-5 py-3 rounded-full border transition ${isSelected
                        ? "bg-[#D9A85B] text-[#17241A] border-[#D9A85B] font-semibold"
                        : "border-white/20 text-white/70 hover:border-[#D9A85B]"
                      }`}
                  >
                    {isSelected && (
                      <Check size={15} className="inline mr-2" />
                    )}

                    {interest.label}
                  </button>
                );
              })}
            </div>
          </div>

          {/* BUDGET */}
          <div className="mb-9">
            <h3 className="text-white/80 font-semibold mb-4">
              What's your preferred budget?
            </h3>

            <div className="flex flex-wrap gap-3">
              {[
                { label: "Budget", value: "budget" },
                { label: "Moderate", value: "moderate" },
                { label: "Premium", value: "premium" },
              ].map((option) => (
                <button
                  key={option.value}
                  type="button"
                  onClick={() => setBudget(option.value)}
                  className={`px-6 py-3 rounded-xl border transition ${budget === option.value
                      ? "bg-[#D9A85B] text-[#17241A] border-[#D9A85B] font-semibold"
                      : "border-white/20 text-white/70 hover:border-[#D9A85B]"
                    }`}
                >
                  {option.label}
                </button>
              ))}
            </div>
          </div>

          {/* TRAVEL PACE */}
          <div>
            <h3 className="text-white/80 font-semibold mb-4">
              What travel pace do you prefer?
            </h3>

            <div className="grid sm:grid-cols-3 gap-3">
              {[
                {
                  label: "Relaxed",
                  description: "Fewer stops, more time to explore.",
                  value: "relaxed",
                },
                {
                  label: "Balanced",
                  description: "A comfortable mix of places and rest.",
                  value: "balanced",
                },
                {
                  label: "Packed",
                  description: "Explore as many places as possible.",
                  value: "packed",
                },
              ].map((option) => (
                <button
                  key={option.value}
                  type="button"
                  onClick={() => setPace(option.value)}
                  className={`text-left p-5 rounded-xl border transition ${pace === option.value
                      ? "border-[#D9A85B] bg-[#D9A85B]/10"
                      : "border-white/15 hover:border-white/40"
                    }`}
                >
                  <p className="font-semibold text-white">{option.label}</p>

                  <p className="text-white/45 text-sm mt-2">
                    {option.description}
                  </p>
                </button>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* TRIP DURATION */}
      <section className="px-7 md:px-16 py-10">
        <div className="bg-[#1C3022] rounded-2xl p-7 md:p-10">
          <div className="flex items-center gap-3 mb-6">
            <CalendarDays className="text-[#D9A85B]" size={25} />

            <h2 className="font-display text-3xl font-semibold">
              How long is your trip?
            </h2>
          </div>

          <p className="text-white/55 mb-6">
            Select the number of days you want to spend exploring.
          </p>

          <div className="flex flex-wrap gap-3">
            {[1, 2, 3, 4, 5, 6, 7].map((day) => (
              <button
                key={day}
                onClick={() => {
                  setDays(day);
                  setItinerary([]);
                }}
                className={`w-14 h-14 rounded-xl border transition ${days === day
                    ? "bg-[#D9A85B] text-[#17241A] border-[#D9A85B] font-bold"
                    : "border-white/20 text-white/75 hover:border-[#D9A85B]"
                  }`}
              >
                {day}
              </button>
            ))}
          </div>

          <p className="text-[#E5BD80] text-sm mt-5">
            {days} {days === 1 ? "day" : "days"} selected
          </p>
        </div>
      </section>

      {/* FIND RECOMMENDATIONS */}
      <section className="px-7 md:px-16 py-8">
        <div className="bg-[#1C3022] rounded-2xl p-8 md:p-12 text-center">
          <Sparkles size={40} className="text-[#D9A85B] mx-auto mb-6" />

          <h2 className="font-display text-3xl md:text-4xl font-semibold">
            Discover places you'll love.
          </h2>

          <p className="text-white/55 mt-4 mb-8">
            Let JATRA find destinations based on your travel preferences.
          </p>

          <button
            onClick={findRecommendations}
            disabled={loading}
            className="inline-flex items-center justify-center gap-3 bg-[#D9A85B] text-[#17241A] px-8 py-4 rounded-full font-semibold hover:bg-white transition disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {loading ? (
              <>
                <LoaderCircle size={19} className="animate-spin" />
                Finding destinations...
              </>
            ) : (
              <>
                Find my destinations
                <ArrowRight size={19} />
              </>
            )}
          </button>

          {error && (
            <p className="text-red-300 text-sm mt-6">{error}</p>
          )}
        </div>
      </section>

      {/* RECOMMENDED DESTINATIONS */}
      {hasSearched && recommendations.length > 0 && (
        <section className="px-7 md:px-16 py-12">
          <div className="mb-9">
            <p className="uppercase tracking-[4px] text-[#D9A85B] text-xs mb-4">
              Selected for your preferences
            </p>

            <h2 className="font-display text-4xl md:text-5xl font-semibold">
              Recommended <em className="text-[#E5BD80]">for you.</em>
            </h2>

            <p className="text-white/55 mt-4">
              Explore these destinations and select the ones you'd
              like to include in your trip.
            </p>

            <p className="text-[#D9A85B] text-sm mt-4">
              {recommendations.length} destinations found · {selectedPlaces.length} selected
            </p>
          </div>

          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {recommendations.map((place) => {
              const isSelected = selectedPlaces.includes(place.slug);

              return (
                <button
                  key={place.slug}
                  onClick={() => togglePlace(place.slug)}
                  className={`text-left rounded-2xl overflow-hidden border transition duration-300 ${isSelected
                      ? "border-[#D9A85B] ring-2 ring-[#D9A85B]/30"
                      : "border-white/10 hover:border-white/40"
                    }`}
                >
                  <div className="relative h-52">
                    <img
                      src={place.image}
                      alt={place.name}
                      loading="lazy"
                      className="w-full h-full object-cover"
                    />

                    <div className="absolute inset-0 bg-gradient-to-t from-black/75 to-transparent" />

                    <div className="absolute top-4 right-4">
                      <div
                        className={`w-8 h-8 rounded-full flex items-center justify-center ${isSelected
                            ? "bg-[#D9A85B] text-[#17241A]"
                            : "bg-black/50 border border-white/50"
                          }`}
                      >
                        {isSelected && <Check size={18} />}
                      </div>
                    </div>

                    <span className="absolute bottom-4 left-5 text-xs bg-black/50 rounded-full px-3 py-2">
                      {place.category}
                    </span>
                  </div>

                  <div className="p-5 bg-[#1C3022]">
                    <h3 className="font-display text-2xl font-semibold">
                      {place.name}
                    </h3>

                    <p className="flex items-center gap-2 text-white/55 text-sm mt-2">
                      <MapPin size={14} />
                      {place.location}, Jharkhand
                    </p>

                    <p className="text-white/55 text-sm leading-6 mt-3">
                      {place.description}
                    </p>

                    {/* WHY THIS PLACE IS RECOMMENDED */}
                    <div className="mt-5 p-4 rounded-xl bg-[#101D16] border border-white/10">
                      <p className="text-[#E5BD80] text-sm font-semibold mb-3">
                        Why we recommend this place
                      </p>

                      {place.budgetMatch && (
                        <p className="text-emerald-300 text-sm mt-3">
                          ✓ Matches your preferred budget
                        </p>
                      )}

                      {!place.budgetMatch && (
                        <p className="text-white/45 text-sm mt-3">
                          Budget preference may differ
                        </p>
                      )}
                      {place.matchedInterests.length > 0 ? (
                        <>
                          <p className="text-white/50 text-xs mb-2">
                            Matches your interests:
                          </p>

                          <div className="flex flex-wrap gap-2">
                            {place.matchedInterests.map((interest) => (
                              <span
                                key={interest}
                                className="text-xs bg-[#D9A85B]/10 text-[#E5BD80] px-3 py-1.5 rounded-full"
                              >
                                {interest}
                              </span>
                            ))}
                          </div>
                        </>
                      ) : (
                        <p className="text-white/55 text-sm">
                          Recommended based on your selected travel preferences.
                        </p>
                      )}

                      {place.distanceFromStartKm != null && (
                        <p className="text-white/55 text-sm mt-3 flex items-center gap-2">
                          <MapPin size={14} className="text-[#D9A85B]" />
                          Approximately {place.distanceFromStartKm} km from {startingCity}
                        </p>
                      )}
                    </div>

                    <p
                      className={`text-sm mt-4 font-semibold ${isSelected ? "text-[#E5BD80]" : "text-white/45"
                        }`}
                    >
                      {isSelected ? "Added to your trip" : "Add to my trip"}
                    </p>
                  </div>
                </button>
              );
            })}
          </div>
        </section>
      )}

      {/* GENERATE ITINERARY */}
      {hasSearched && recommendations.length > 0 && (
        <section className="px-7 md:px-16 py-12">
          <div className="bg-[#1C3022] rounded-2xl p-8 md:p-12 text-center">
            <Compass size={42} className="text-[#D9A85B] mx-auto mb-6" />

            <h2 className="font-display text-3xl md:text-4xl font-semibold">
              Ready to explore Jharkhand?
            </h2>

            <p className="text-white/55 mt-4 mb-8">
              Generate your personalised {days}-day travel itinerary.
            </p>

            <button
              onClick={generateItinerary}
              disabled={selectedPlaces.length === 0}
              className="inline-flex items-center gap-3 bg-[#D9A85B] text-[#17241A] px-8 py-4 rounded-full font-semibold hover:bg-white transition disabled:opacity-40 disabled:cursor-not-allowed"
            >
              Generate my itinerary
              <ArrowRight size={19} />
            </button>

            {selectedPlaces.length === 0 && (
              <p className="text-white/40 text-sm mt-4">
                Select at least one recommended destination to continue.
              </p>
            )}
          </div>
        </section>
      )}

      {/* GENERATED ITINERARY */}
      {itinerary.length > 0 && (
        <section
          ref={itineraryRef}
          className="px-7 md:px-16 py-12 scroll-mt-6"
        >
          <div className="flex flex-col sm:flex-row justify-between gap-5 mb-10">
            <div>
              <p className="uppercase tracking-[4px] text-[#D9A85B] text-xs mb-4">
                Your travel plan
              </p>

              <h2 className="font-display text-4xl md:text-5xl font-semibold">
                Your Jharkhand <em className="text-[#E5BD80]">itinerary.</em>
              </h2>

              <p className="text-white/55 mt-3">
                {selectedPlaces.length} destinations across {days} days.
              </p>

              <p className="text-[#D9A85B] text-sm mt-2">
                {pace.charAt(0).toUpperCase() + pace.slice(1)} pace ·{" "}
                {paceSettings[pace].description}
              </p>
            </div>

            <button
              onClick={clearPlan}
              className="flex items-center gap-2 text-white/60 hover:text-[#D9A85B] transition"
            >
              <RefreshCw size={17} />
              Start again
            </button>
          </div>

          {/* PACE CAPACITY WARNING */}
          {selectedPlaces.length >
            days * paceSettings[pace].stopsPerDay && (
              <div className="mb-6 p-5 rounded-xl border border-[#D9A85B]/40 bg-[#D9A85B]/10">
                <p className="text-[#E5BD80] font-semibold">
                  Your trip is more packed than your selected pace.
                </p>

                <p className="text-white/65 text-sm mt-2 leading-6">
                  You selected {selectedPlaces.length} destinations, but your
                  {` ${pace}`} pace allows approximately{" "}
                  {days * paceSettings[pace].stopsPerDay} stops across {days} days.
                  We've retained all your selected destinations, so some days
                  will have additional stops.
                </p>
              </div>
            )}

          <div className="space-y-8">
            {itinerary.map((places, index) => {
              const dayDistance = calculateDayDistance(places);

              return (
                <div
                  key={index}
                  className="bg-[#1C3022] rounded-2xl p-6 md:p-8"
                >
                  <p className="uppercase tracking-[3px] text-[#D9A85B] text-xs mb-3">
                    Day {index + 1}
                  </p>

                  {places.length > 0 ? (
                    <>
                      <div className="flex items-center gap-2 text-white/50 text-sm mb-6">
                        <Route size={16} />

                        {places.length} {places.length === 1 ? "stop" : "stops"}

                        {places.length > 1 && dayDistance !== null && (
                          <span>
                            · Approximately {dayDistance} km between stops
                            (straight-line distance)
                          </span>
                        )}

                        {places.length > 1 && dayDistance === null && (
                          <span>· Some stop distances unavailable</span>
                        )}
                      </div>

                      <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-5">
                        {places.map((place, placeIndex) => (
                          <div key={place.slug} className="group">
                            <Link
                              to={`/destinations/${place.slug}`}
                              className="block"
                            >
                              <div className="h-48 rounded-xl overflow-hidden mb-4 relative">
                                <img
                                  src={place.image}
                                  alt={place.name}
                                  className="w-full h-full object-cover group-hover:scale-105 transition duration-500"
                                />

                                <span className="absolute top-3 left-3 bg-black/65 text-white rounded-full px-3 py-2 text-xs">
                                  Stop {placeIndex + 1}
                                </span>
                              </div>

                              <h3 className="font-display text-2xl font-semibold group-hover:text-[#E5BD80] transition">
                                {place.name}
                              </h3>

                              <p className="text-white/50 text-sm mt-2 flex items-center gap-2">
                                <MapPin size={14} />
                                {place.location}
                              </p>

                              <p className="text-[#D9A85B] text-sm mt-3 flex items-center gap-2">
                                Explore destination <ArrowRight size={15} />
                              </p>
                            </Link>

                            {placeIndex < places.length - 1 && (
                              <p className="text-white/35 text-xs mt-3">
                                Next: {places[placeIndex + 1].name}
                              </p>
                            )}
                          </div>
                        ))}
                      </div>
                    </>
                  ) : (
                    <p className="text-white/50">
                      Keep this day free for travelling, relaxation or exploring nearby places.
                    </p>
                  )}
                </div>
              );
            })}
          </div>

          <p className="text-white/40 text-sm mt-8 leading-6">
            This itinerary uses approximate geographic coordinates to
            group and order destinations. Distances are straight-line
            estimates, not actual road distances. Check road routes,
            travel times, opening hours and local transport before
            starting your trip.
          </p>
        </section>
      )}

      {/* FOOTER */}
      <footer className="px-7 md:px-16 py-12 border-t border-white/10 flex flex-col md:flex-row justify-between gap-5">
        <h2 className="font-display text-3xl font-semibold tracking-widest">
          JATRA<span className="text-[#D9A85B]">.</span>
        </h2>

        <p className="text-white/50 text-sm">
          Discover. Experience. Remember.
        </p>

        <Link
          to="/"
          className="text-white/50 text-sm hover:text-[#D9A85B]"
        >
          Return home
        </Link>
      </footer>
    </main>
  );
}

export default TripPlanner;
