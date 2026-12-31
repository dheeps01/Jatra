
import { Link, useParams } from "react-router-dom";
import { useState } from "react";
import {
  ArrowLeft,
  MapPin,
  Compass,
  Clock,
  Route,
  Camera,
  TreePine,
  ExternalLink,
  Info,
  Mountain,
  Waves,
  Sun,
  Footprints,
  Binoculars,
  Landmark,
  Flower2,
  Bird,
  Palette,
  Brush,
  Sunrise,
  Leaf,
  Eye,
} from "lucide-react";

import { destinations } from "../data/destinations";

// ICON SELECTION FOR ACTIVITIES
function getActivityIcon(activity) {
  const value = activity.toLowerCase();

  if (value.includes("photography")) return Camera;
  if (value.includes("waterfall")) return Waves;
  if (value.includes("sunset")) return Sun;
  if (value.includes("sunrise")) return Sunrise;
  if (value.includes("trek")) return Footprints;
  if (value.includes("wildlife")) return Binoculars;
  if (value.includes("temple")) return Landmark;
  if (value.includes("art") || value.includes("painting")) return Palette;
  if (value.includes("forest") || value.includes("nature")) return TreePine;
  if (value.includes("bird")) return Bird;
  if (value.includes("hill") || value.includes("valley")) return Mountain;
  if (value.includes("dam")) return Waves;
  if (value.includes("explore")) return Compass;
  if (value.includes("view") || value.includes("sightseeing")) return Eye;
  if (value.includes("craft")) return Brush;

  return Leaf;
}

// ICON SELECTION FOR HIGHLIGHTS
function getHighlightIcon(highlight) {
  const value = highlight.toLowerCase();

  if (value.includes("waterfall")) return Waves;
  if (value.includes("hill") || value.includes("mountain")) return Mountain;
  if (value.includes("forest")) return TreePine;
  if (value.includes("wildlife") || value.includes("elephant")) return Binoculars;
  if (value.includes("temple") || value.includes("heritage")) return Landmark;
  if (value.includes("river")) return Waves;
  if (value.includes("sunrise")) return Sunrise;
  if (value.includes("sunset")) return Sun;
  if (value.includes("art") || value.includes("painting")) return Palette;
  if (value.includes("rock")) return Mountain;
  if (value.includes("nature")) return Flower2;

  return Leaf;
}

// DESTINATION TRAVEL INFORMATION

const travelGuides = {
  "hundru-falls": {
    bestTime: "August to March",
    distance: "Approximately 45 km from Ranchi",
    gettingThere:
      "By road: Travel from Ranchi towards Ormanjhi and Sikidiri, then follow the winding approach road to Hundru Falls. You can hire a taxi or travel by private vehicle. The final stretch involves a drive through hilly terrain. Ranchi is the nearest major railway station and airport.",
    highlights: [
      "Subarnarekha River waterfall",
      "Rock formations and forest surroundings",
      "Natural pool at the base",
      "Popular trekking destination",
    ],
    activities: [
      "Enjoy waterfall views",
      "Explore the surrounding landscape",
      "Photography",
      "Nature walks",
    ],
    note:
      "The waterfall is particularly powerful during the monsoon. Take care around wet rocks and follow local safety instructions.",
    source: "https://tourism.jharkhand.gov.in/destinationDetails/95",
  },

  "dassam-falls": {
    bestTime: "October to March",
    distance: "Approximately 40–45 km from Ranchi",
    gettingThere:
      "By road: Take the Ranchi–Jamshedpur Highway (NH-33) towards Taimara village. A connecting road leads from the highway to the waterfall. Private cars and hired taxis are convenient options. Ranchi is the nearest major railway station and airport.",
    highlights: [
      "Kanchi River waterfall",
      "Rocky natural surroundings",
      "Scenic forest landscape",
      "Popular photography location",
    ],
    activities: [
      "Enjoy the waterfall scenery",
      "Photography",
      "Nature exploration",
      "Sightseeing",
    ],
    note:
      "Follow safety instructions near the waterfall, especially during periods of heavy rainfall.",
    source: "https://tourism.jharkhand.gov.in/how-to-reach/64/2",
  },

  "jonha-falls": {
    bestTime: "August to March",
    distance: "Approximately 40 km from Ranchi",
    gettingThere:
      "By road: Travel along Ranchi–Purulia Road and take the connecting road towards Jonha village. By train: Gautamdhara (Jonha) railway station is approximately 1.5 km from the falls. Local transport or a short walk can cover the final stretch. Ranchi is the nearest major airport.",
    highlights: [
      "Gautamdhara waterfall",
      "Surrounding rocky landscape",
      "Nearby Buddhist temple",
      "Natural river scenery",
    ],
    activities: [
      "Waterfall sightseeing",
      "Photography",
      "Explore the surrounding area",
      "Nature walks",
    ],
    note:
      "Check local access and weather conditions before travelling. The steps leading down to the waterfall can be tiring.",
    source: "https://tourism.jharkhand.gov.in/how-to-reach/51/1",
  },

  "hirni-falls": {
    bestTime: "October to February",
    distance: "Approximately 70 km from Ranchi",
    gettingThere:
      "By road: Hirni Falls is situated on the Ranchi–Chakradharpur route in West Singhbhum. Travel by private vehicle or arrange a taxi from Ranchi. The destination is best approached by road, and local transport availability should be checked in advance. Ranchi is the nearest major airport.",
    highlights: [
      "Waterfall scenery",
      "Forest surroundings",
      "Natural landscape",
    ],
    activities: [
      "Sightseeing",
      "Nature photography",
      "Explore the surrounding landscape",
    ],
    note:
      "The waterfall is surrounded by dense forest. Confirm road conditions and local access before travelling.",
    source: "https://tourism.jharkhand.gov.in/destinationDetails/88",
  },

  "lodh-falls": {
    bestTime: "October to February",
    distance: "Approximately 195 km from Ranchi and 60 km from Netarhat",
    gettingThere:
      "By road: Travel towards Mahuadanr in Latehar district. Lodh Falls is also known as Budha Ghagh. Netarhat can be used as a starting point for a regional trip, although the journey still involves a substantial road drive. Arrange a private vehicle or local taxi because public transport to the waterfall may be limited. Confirm the final approach locally.",
    highlights: [
      "Waterfall landscape",
      "Forest surroundings",
      "Natural scenery",
    ],
    activities: [
      "Waterfall sightseeing",
      "Photography",
      "Nature exploration",
    ],
    note:
      "The waterfall is in a remote forested area. Check road conditions, local access and weather before setting out.",
    source: "https://latehar.nic.in/tourist-place/lodh-waterfall-budha-ghagh/",
  },

  "netarhat": {
    bestTime: "October to March",
    distance: "Approximately 145–156 km from Ranchi",
    gettingThere:
      "By road: Netarhat is connected to Ranchi by road through the Latehar region. You can travel by private car, hired taxi or available bus services. By train: Ranchi and Lohardaga are possible railway access points, but you will need road transport for the remaining journey. Birsa Munda Airport in Ranchi is the nearest major airport. Local taxis are useful for visiting viewpoints around Netarhat.",
    highlights: [
      "Sunrise and sunset viewpoints",
      "Pine forests",
      "Pear gardens",
      "Koel View Point",
      "Magnolia Sunset Point",
    ],
    activities: [
      "Watch the sunrise",
      "Enjoy sunset views",
      "Explore scenic viewpoints",
      "Photography",
    ],
    note:
      "Netarhat is situated at approximately 3,800 feet above sea level. Start viewpoint visits early and check road and weather conditions before travelling.",
    source: "https://tourism.jharkhand.gov.in/destinationDetails/172",
  },

  "patratu-valley": {
    bestTime: "October to March",
    distance: "Approximately 40 km from Ranchi",
    gettingThere:
      "By road: Drive from Ranchi towards Patratu via the Ramgarh route. The winding valley road is one of the highlights of the journey. Private cars and hired taxis are convenient options. Ranchi is the nearest major airport and railway access point. Patratu town has a railway station, but check train availability before planning your journey.",
    highlights: [
      "Winding valley roads",
      "Green hills",
      "Nalkari Dam surroundings",
      "Scenic viewpoints",
    ],
    activities: [
      "Scenic road trip",
      "Photography",
      "Enjoy valley views",
      "Explore the dam surroundings",
    ],
    note:
      "Take care on winding roads, avoid unsafe stopping points and follow traffic instructions.",
    source: "https://tourism.jharkhand.gov.in/how-to-reach/190/3",
  },

  "tagore-hill": {
    bestTime: "October to March",
    distance: "Within Ranchi city",
    gettingThere:
      "By road: Tagore Hill is in the Morabadi area of Ranchi. It can be reached by auto-rickshaw, cab or local transport from the city centre. Ranchi Railway Station and Birsa Munda Airport are the main transport access points. The hill is suitable for a short local sightseeing visit.",
    highlights: [
      "Panoramic views of Ranchi",
      "Hilltop viewpoint",
      "Ramakrishna Mission Ashrama nearby",
      "Sunset scenery",
    ],
    activities: [
      "Climb the hill",
      "Enjoy panoramic views",
      "Photography",
      "Explore the surrounding area",
    ],
    note:
      "Wear comfortable footwear for the climb and check current access timings before visiting.",
    source: "https://tourism.jharkhand.gov.in/",
  },

  "betla-national-park": {
    bestTime: "November to March",
    distance: "Approximately 170 km from Ranchi",
    gettingThere:
      "By road: Travel from Ranchi towards Latehar and Betla via NH-75. By train: Barwadih Junction is approximately 12–15 km away, while Daltonganj Railway Station is approximately 25 km away. You will need a taxi or local vehicle for the final stretch. Birsa Munda Airport in Ranchi is the nearest major airport.",
    highlights: [
      "Forest landscapes",
      "Wildlife habitat",
      "Historic Chero fort",
      "Natural surroundings",
    ],
    activities: [
      "Wildlife observation",
      "Explore forest landscapes",
      "Nature photography",
      "Visit nearby historical sites",
    ],
    note:
      "The Forest Department lists the park's tourist season as October to June, with closure during July to September. Confirm current safari and entry arrangements before travelling. Wildlife sightings are never guaranteed.",
    source: "https://forest.jharkhand.gov.in/wings_wildlife_protectedarea_betla.aspx",
  },

  "dalma-wildlife-sanctuary": {
    bestTime: "October to March",
    distance: "Approximately 25 km from Jamshedpur's main entry point",
    gettingThere:
      "By road: Travel from Jamshedpur towards the Dalma Hills and the sanctuary's Makulakocha entry point. By train: Tatanagar Junction is the nearest major railway station; the forest department lists it approximately 33 km from Makulakocha. By air: Birsa Munda Airport in Ranchi is the nearest operational major airport, approximately 120 km away. Arrange local transport to reach the entry gate.",
    highlights: [
      "Dalma Hills",
      "Forest habitat",
      "Elephant habitat",
      "Lord Shiva temple",
    ],
    activities: [
      "Nature exploration",
      "Trekking where permitted",
      "Rock climbing where permitted",
      "Wildlife observation",
    ],
    note:
      "Follow sanctuary regulations and check entry arrangements with forest authorities. Wildlife sightings are not guaranteed.",
    source: "https://forest.jharkhand.gov.in/know-your-division_dalma.aspx",
  },

  "hazaribagh-wildlife-sanctuary": {
    bestTime: "October to March",
    distance: "Approximately 135 km from Ranchi",
    gettingThere:
      "By road: Hazaribagh can be reached from Ranchi via the Ranchi–Hazaribagh highway. Continue towards the sanctuary after confirming the designated visitor entry point. Hazaribagh town is the practical base for local transport. Ranchi is the nearest major airport. Confirm railway and road connections to the specific sanctuary entrance before travelling.",
    highlights: [
      "Forest landscape",
      "Natural surroundings",
      "Wildlife habitat",
    ],
    activities: [
      "Nature exploration",
      "Photography",
      "Wildlife observation where permitted",
    ],
    note:
      "Confirm whether the sanctuary is currently open to visitors, along with entry points, timings and forest regulations.",
    source: "https://forest.jharkhand.gov.in/know-your-division_hazaribaghwildlife.aspx",
  },

  "deori-temple": {
    bestTime: "October to March",
    distance: "Approximately 60 km from Ranchi",
    gettingThere:
      "By road: Deori Temple is situated near Tamar village along the Tata–Ranchi Highway (NH-33). Travel from Ranchi towards Jamshedpur and follow the local road signs to the temple. Private vehicles and hired taxis are convenient options. Ranchi is the nearest major airport and railway access point.",
    highlights: [
      "Historic stone architecture",
      "Traditional temple construction",
      "Ancient Durga idol",
      "Distinctive religious heritage",
    ],
    activities: [
      "Explore the temple architecture",
      "Learn about local heritage",
      "Photography where permitted",
    ],
    note:
      "Respect temple customs and follow photography restrictions, if any. Check local temple timings before travelling.",
    source: "https://tourism.jharkhand.gov.in/how-to-reach/97/5",
  },

  "maluti-temple-village": {
    bestTime: "October to March",
    distance: "Approximately 55 km from Dumka",
    gettingThere:
      "By road: Travel from Dumka towards Shikaripara and continue to Maluti village. Private vehicles and hired taxis are practical options for reaching the temple village. Dumka is the nearest major town for arranging local transport. If arriving by train or air, plan the remaining road journey in advance and confirm local transport availability.",
    highlights: [
      "Historic terracotta temples",
      "Traditional temple carvings",
      "Maulikshya temple",
      "Historic village architecture",
    ],
    activities: [
      "Explore the temple complex",
      "Study terracotta carvings",
      "Heritage photography",
      "Discover local history",
    ],
    note:
      "Maluti is a heritage village. Avoid touching or damaging historic carvings and respect the local community.",
    source: "https://tourism.jharkhand.gov.in/how-to-reach/84/4",
  },

  "sohrai-khovar-art": {
    bestTime: "Throughout the year; check local workshops",
    distance: "Practised in different parts of Jharkhand",
    gettingThere:
      "Sohrai and Khovar are cultural traditions rather than a single tourist location. Hazaribagh is a useful starting point for exploring communities associated with these art forms. Travel to artisan villages or exhibitions by arranging local transport and confirming workshop availability with organisers or cultural groups in advance.",
    highlights: [
      "Traditional wall paintings",
      "Nature-inspired patterns",
      "Community art traditions",
      "Local craftsmanship",
    ],
    activities: [
      "Explore traditional artwork",
      "Meet local artisans where available",
      "Learn about painting techniques",
      "Discover local crafts",
    ],
    note:
      "Workshop availability depends on the local community and season. Always seek permission before photographing artists or their work.",
    source: "https://search.ipindia.gov.in/GIRPublicSearch/",
  },
};


function DestinationPage() {
  const { slug } = useParams();

  const [selectedPhoto, setSelectedPhoto] = useState(null);

  const place = destinations.find(
    (destination) => destination.slug === slug
  );

  if (!place) {
    return (
      <main className="min-h-screen bg-[#101D16] text-white flex flex-col items-center justify-center px-6">
        <h1 className="font-display text-5xl mb-5">
          Destination not found.
        </h1>

        <Link
          to="/"
          className="text-[#D9A85B] hover:text-white transition"
        >
          Return to JATRA
        </Link>
      </main>
    );
  }

  const guide = travelGuides[place.slug];

  const relatedDestinations = destinations.filter(
    (item) =>
      item.category === place.category &&
      item.slug !== place.slug
  );

  const mapQuery = encodeURIComponent(
    `${place.name}, ${place.location}, Jharkhand, India`
  );

  const mapEmbedUrl =
    `https://www.google.com/maps?q=${mapQuery}&output=embed`;

  const mapExternalUrl =
    `https://www.google.com/maps/search/?api=1&query=${mapQuery}`;

  return (
    <main className="min-h-screen bg-[#101D16] text-white">

      {/* HERO */}
      <section
        className="relative min-h-[650px] flex items-end bg-cover bg-center"
        style={{
          backgroundImage: `linear-gradient(0deg, rgba(5,20,13,.95), rgba(5,20,13,.1)), url('${place.image}')`,
        }}
      >
        <div className="absolute top-8 left-7 md:left-16">
          <Link
            to="/"
            className="inline-flex items-center gap-2 text-white border border-white/40 rounded-full px-5 py-3 hover:bg-white hover:text-black transition"
          >
            <ArrowLeft size={17} />
            Back to destinations
          </Link>
        </div>

        <div className="px-7 md:px-20 pb-20 max-w-5xl">
          <p className="uppercase tracking-[4px] text-[#D9A85B] text-sm mb-5">
            {place.category}
          </p>

          <h1 className="font-display text-5xl md:text-7xl font-medium mb-5">
            {place.name}
          </h1>

          <p className="flex items-center gap-2 text-white/75 text-lg">
            <MapPin size={18} />
            {place.location}, Jharkhand
          </p>
        </div>
      </section>

      {/* INTRODUCTION */}
      <section className="px-7 md:px-20 py-20">
        <div className="max-w-4xl">
          <p className="uppercase tracking-[4px] text-[#D9A85B] text-xs mb-5">
            Discover this destination
          </p>

          <h2 className="font-display text-4xl md:text-5xl mb-7">
            A place worth{" "}
            <em className="text-[#E5BD80]">exploring.</em>
          </h2>

          <p className="text-white/70 text-lg leading-9">
            {place.description}
          </p>
        </div>
      </section>

      {/* PHOTO GALLERY */}
      {place.gallery?.length > 0 && (
        <section className="px-7 md:px-20 pb-20">
          <p className="uppercase tracking-[4px] text-[#D9A85B] text-xs mb-5">
            Moments in nature
          </p>

          <h2 className="font-display text-4xl md:text-5xl mb-10">
            A visual <em className="text-[#E5BD80]">journey.</em>
          </h2>

          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            {place.gallery.map((photo, index) => (
              <button
                key={photo.src}
                onClick={() => setSelectedPhoto(photo)}
                className={`relative overflow-hidden rounded-2xl group text-left ${
                  index === 0
                    ? "col-span-2 row-span-2 h-[350px] md:h-[480px]"
                    : "h-[165px] md:h-[232px]"
                }`}
              >
                <img
                  src={photo.src}
                  alt={photo.caption}
                  loading="lazy"
                  className="w-full h-full object-cover group-hover:scale-110 transition duration-700"
                />

                <div className="absolute inset-0 bg-gradient-to-t from-black/70 to-transparent opacity-70" />

                <p className="absolute bottom-4 left-4 right-4 text-white text-sm md:text-base">
                  {photo.caption}
                </p>
              </button>
            ))}
          </div>

          <p className="text-white/40 text-xs mt-4">
            Individual image credits and licences are available through their source pages.
          </p>
        </section>
      )}

      {/* IMAGE LIGHTBOX */}
      {selectedPhoto && (
        <div
          className="fixed inset-0 z-50 bg-black/95 flex items-center justify-center p-5"
          onClick={() => setSelectedPhoto(null)}
        >
          <div
            className="max-w-5xl w-full"
            onClick={(event) => event.stopPropagation()}
          >
            <button
              onClick={() => setSelectedPhoto(null)}
              className="block ml-auto mb-4 text-white text-3xl"
              aria-label="Close image"
            >
              ×
            </button>

            <img
              src={selectedPhoto.src}
              alt={selectedPhoto.caption}
              className="w-full max-h-[75vh] object-contain rounded-xl"
            />

            <p className="text-white mt-4 text-lg">
              {selectedPhoto.caption}
            </p>

            <p className="text-white/50 text-sm mt-2">
              Photograph by {selectedPhoto.credit}
            </p>

            <a
              href={selectedPhoto.source}
              target="_blank"
              rel="noreferrer"
              className="inline-block text-[#E5BD80] text-sm mt-3 underline"
            >
              View original photograph and licence
            </a>
          </div>
        </div>
      )}

      {/* QUICK FACTS */}
      {place.quickFacts?.length > 0 && (
        <section className="px-7 md:px-20 py-16 bg-[#1C3022]">
          <p className="uppercase tracking-[4px] text-[#D9A85B] text-xs mb-4">
            Know before you go
          </p>

          <h2 className="font-display text-4xl md:text-5xl mb-10">
            Quick <em className="text-[#E5BD80]">facts.</em>
          </h2>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-5">
            {place.quickFacts.map((fact) => (
              <div
                key={fact.label}
                className="border border-white/15 rounded-xl p-6 hover:border-[#D9A85B]/60 transition"
              >
                <p className="text-[#D9A85B] text-sm mb-3">
                  {fact.label}
                </p>

                <p className="text-white text-lg font-medium leading-7">
                  {fact.value}
                </p>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* HISTORY */}
      {place.history && (
        <section className="px-7 md:px-20 py-20">
          <div className="grid md:grid-cols-2 gap-12 items-center">

            <div className="relative h-[350px] md:h-[520px] rounded-2xl overflow-hidden">
              <img
                src={place.gallery?.[0]?.src || place.image}
                alt={`${place.name} landscape`}
                className="w-full h-full object-cover"
              />

              <div className="absolute inset-0 bg-gradient-to-t from-black/40 to-transparent" />

              <p className="absolute bottom-6 left-6 text-white/80 text-sm tracking-widest uppercase">
                Stories of Jharkhand
              </p>
            </div>

            <div>
              <p className="uppercase tracking-[4px] text-[#D9A85B] text-xs mb-5">
                Heritage & history
              </p>

              <h2 className="font-display text-4xl md:text-6xl mb-8 leading-tight">
                {place.history.title}
              </h2>

              <div className="w-16 h-[2px] bg-[#D9A85B] mb-8" />

              <p className="text-white/70 text-lg leading-9">
                {place.history.description}
              </p>

              {place.factSource?.length > 0 && (
                <div className="mt-9 pt-6 border-t border-white/15">
                  <p className="text-[#D9A85B] uppercase tracking-widest text-xs mb-4">
                    Explore further
                  </p>

                  <div className="flex flex-wrap gap-5">
                    {place.factSource.map((source) => (
                      <a
                        key={source.name}
                        href={source.url}
                        target="_blank"
                        rel="noreferrer"
                        className="inline-flex items-center gap-2 text-white/70 hover:text-[#E5BD80] transition text-sm"
                      >
                        {source.name}
                        <ExternalLink size={14} />
                      </a>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </div>
        </section>
      )}

      {/* HIGHLIGHTS */}
      {guide && (
        <section className="px-7 md:px-20 pb-20">
          <div className="mb-10">
            <p className="uppercase tracking-[4px] text-[#D9A85B] text-xs mb-5">
              What makes it special
            </p>

            <h2 className="font-display text-4xl md:text-5xl">
              Discover the{" "}
              <em className="text-[#E5BD80]">highlights.</em>
            </h2>
          </div>

          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {guide.highlights.map((highlight, index) => {
              const Icon = getHighlightIcon(highlight);

              return (
                <div
                  key={index}
                  className="group relative min-h-[210px] overflow-hidden rounded-2xl border border-white/10 bg-[#1C3022] p-7 flex flex-col justify-between hover:border-[#D9A85B]/60 hover:-translate-y-2 transition-all duration-500"
                >
                  <div className="absolute -right-10 -top-10 w-36 h-36 rounded-full bg-[#D9A85B]/5 group-hover:bg-[#D9A85B]/10 transition duration-500" />

                  <div className="relative w-14 h-14 rounded-full border border-[#D9A85B]/30 flex items-center justify-center group-hover:bg-[#D9A85B] transition duration-500">
                    <Icon
                      size={25}
                      strokeWidth={1.5}
                      className="text-[#D9A85B] group-hover:text-[#17241A] transition duration-500"
                    />
                  </div>

                  <div className="relative mt-10">
                    <p className="text-white/35 text-xs tracking-widest mb-2">
                      HIGHLIGHT 0{index + 1}
                    </p>

                    <h3 className="font-display text-2xl text-white group-hover:text-[#E5BD80] transition">
                      {highlight}
                    </h3>
                  </div>
                </div>
              );
            })}
          </div>
        </section>
      )}

      {/* THINGS TO EXPERIENCE */}
      {guide && (
        <section className="px-7 md:px-20 pb-20">
          <div className="mb-10">
            <p className="uppercase tracking-[4px] text-[#D9A85B] text-xs mb-5">
              Make the most of your trip
            </p>

            <h2 className="font-display text-4xl md:text-5xl">
              Things to{" "}
              <em className="text-[#E5BD80]">experience.</em>
            </h2>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {guide.activities.map((activity, index) => {
              const Icon = getActivityIcon(activity);

              return (
                <div
                  key={index}
                  className="group relative min-h-[210px] overflow-hidden rounded-2xl border border-white/10 bg-[#1C3022] p-7 flex flex-col justify-between hover:border-[#D9A85B]/60 hover:-translate-y-2 transition-all duration-500"
                >
                  <div className="absolute -right-10 -top-10 w-36 h-36 rounded-full bg-[#D9A85B]/5 group-hover:bg-[#D9A85B]/10 transition duration-500" />

                  <div className="relative w-14 h-14 rounded-full border border-[#D9A85B]/30 flex items-center justify-center group-hover:bg-[#D9A85B] transition duration-500">
                    <Icon
                      size={25}
                      strokeWidth={1.5}
                      className="text-[#D9A85B] group-hover:text-[#17241A] transition duration-500"
                    />
                  </div>

                  <div className="relative mt-10">
                    <p className="text-white/35 text-xs tracking-widest mb-2">
                      EXPERIENCE 0{index + 1}
                    </p>

                    <h3 className="font-display text-2xl text-white group-hover:text-[#E5BD80] transition">
                      {activity}
                    </h3>
                  </div>
                </div>
              );
            })}
          </div>
        </section>
      )}

      {/* PLAN YOUR VISIT */}
      {guide && (
        <section className="px-7 md:px-20 pb-20">
          <div className="bg-[#1C3022] rounded-2xl p-8 md:p-12">
            <div className="flex items-center gap-3 mb-7">
              <Compass size={35} className="text-[#D9A85B]" />

              <h2 className="font-display text-3xl md:text-4xl">
                Plan your visit.
              </h2>
            </div>

            <div className="grid md:grid-cols-2 gap-10">
              <div>
                <div className="flex items-center gap-3 mb-4">
                  <Clock className="text-[#D9A85B]" size={22} />

                  <h3 className="font-semibold text-lg">
                    Best time to visit
                  </h3>
                </div>

                <p className="text-white/65 leading-7 mb-8">
                  {guide.bestTime}
                </p>

                <div className="flex items-center gap-3 mb-4">
                  <MapPin className="text-[#D9A85B]" size={22} />

                  <h3 className="font-semibold text-lg">
                    Distance
                  </h3>
                </div>

                <p className="text-white/65 leading-7">
                  {guide.distance}
                </p>
              </div>

              <div>
                <div className="flex items-center gap-3 mb-4">
                  <Route className="text-[#D9A85B]" size={22} />

                  <h3 className="font-semibold text-lg">
                    How to reach
                  </h3>
                </div>

                <p className="text-white/65 leading-8">
                  {guide.gettingThere}
                </p>
              </div>
            </div>

            <div className="mt-10 border-t border-white/10 pt-7">
              <div className="flex items-start gap-3">
                <Info
                  size={20}
                  className="text-[#D9A85B] shrink-0 mt-1"
                />

                <p className="text-white/55 text-sm leading-7">
                  {guide.note}
                </p>
              </div>
            </div>

            {guide.source && (
              <a
                href={guide.source}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-2 text-[#E5BD80] text-sm mt-6 hover:text-white transition"
              >
                Official tourism information
                <ExternalLink size={15} />
              </a>
            )}
          </div>
        </section>
      )}

      {/* MAP */}
      <section className="px-7 md:px-20 pb-24">
        <p className="uppercase tracking-[4px] text-[#D9A85B] text-xs mb-5">
          Find your way
        </p>

        <h2 className="font-display text-4xl md:text-5xl mb-8">
          Explore the <em className="text-[#E5BD80]">location.</em>
        </h2>

        <div className="rounded-2xl overflow-hidden border border-white/10">
          <iframe
            title={`Map showing ${place.name}`}
            src={mapEmbedUrl}
            width="100%"
            height="420"
            style={{ border: 0 }}
            loading="lazy"
            referrerPolicy="no-referrer-when-downgrade"
            allowFullScreen
          />

          <div className="bg-[#1C3022] p-6 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-5">
            <div>
              <p className="font-display text-2xl">
                {place.name}
              </p>

              <p className="text-white/55 text-sm mt-2">
                {place.location}, Jharkhand, India
              </p>
            </div>

            <a
              href={mapExternalUrl}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-2 bg-[#D9A85B] text-[#17241A] px-6 py-3 rounded-full font-semibold hover:bg-white transition"
            >
              Open in Google Maps
              <ExternalLink size={16} />
            </a>
          </div>
        </div>
      </section>

      {/* RELATED DESTINATIONS */}
      {relatedDestinations.length > 0 && (
        <section className="px-7 md:px-20 pb-24">
          <p className="uppercase tracking-[4px] text-[#D9A85B] text-xs mb-5">
            Keep exploring
          </p>

          <h2 className="font-display text-4xl mb-10">
            More places to <em>discover.</em>
          </h2>

          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {relatedDestinations.map((item) => (
              <Link
                key={item.slug}
                to={`/destinations/${item.slug}`}
                className="group relative h-[280px] overflow-hidden rounded-2xl"
              >
                <img
                  src={item.image}
                  alt={item.name}
                  loading="lazy"
                  className="absolute inset-0 w-full h-full object-cover group-hover:scale-110 transition duration-700"
                />

                <div className="absolute inset-0 bg-gradient-to-t from-black/90 to-transparent" />

                <div className="absolute bottom-0 p-6">
                  <h3 className="font-display text-2xl">
                    {item.name}
                  </h3>

                  <p className="text-white/60 text-sm mt-2">
                    {item.location}
                  </p>

                  <p className="text-[#D9A85B] text-sm mt-3">
                    Discover more →
                  </p>
                </div>
              </Link>
            ))}
          </div>
        </section>
      )}

      {/* FOOTER */}
      <footer className="px-7 md:px-16 py-10 border-t border-white/10">
        <Link
          to="/"
          className="font-display text-3xl tracking-widest"
        >
          JATRA<span className="text-[#D9A85B]">.</span>
        </Link>

        <p className="text-white/40 text-sm mt-3">
          Discover the beauty, culture and stories of Jharkhand.
        </p>
      </footer>

    </main>
  );
}

export default DestinationPage;
