
const commons = (filename) =>
  `https://commons.wikimedia.org/wiki/Special:FilePath/${encodeURIComponent(filename)}?width=1400`;

const photo = (filename, caption, credit = "Wikimedia Commons contributor") => ({
  src: commons(filename),
  caption,
  credit,
  source: `https://commons.wikimedia.org/wiki/File:${encodeURIComponent(filename.replaceAll(" ", "_"))}`,
});

export const destinations = [
  // =====================================================
  // WATERFALLS
  // =====================================================

  {
    name: "Hundru Falls",
    slug: "hundru-falls",
    location: "Ranchi",
    category: "Waterfalls",
    description: "Discover the impressive waterfall and rocky natural surroundings of Hundru Falls.",
    image: commons("Hundru Falls, Jharkhand, India.jpg"),

    gallery: [
      photo("Hundru Falls, Jharkhand, India 2.jpg", "The waterfall and rocky landscape", "Kingshuk Mondal"),
      photo("Hundru Falls, Jharkhand, India 4.jpg", "A closer view of the falls"),
      photo("Hundru water falls, Jharkhand.jpg", "The waterfall from another viewpoint", "Ajay Kumar"),
      photo("View from Hundru water fall, jharkhand.jpg", "A scenic view of the surrounding valley", "Ajay Kumar"),
    ],

    quickFacts: [
      { label: "District", value: "Ranchi, Jharkhand" },
      { label: "River", value: "Subarnarekha" },
      { label: "Height", value: "98 metres (official tourism figure)" },
      { label: "From Ranchi", value: "Approximately 45 km" },
      { label: "Landscape", value: "Rocky cliffs and forested surroundings" },
    ],

    history: {
      title: "The story behind Hundru",
      description: "Hundru Falls is formed by the Subarnarekha River as it descends over a rocky cliff. The continuous flow of water has shaped distinctive rock formations around the waterfall. A local belief recorded by Jharkhand Tourism suggests that the falls took their name from a British administrator called Hundru. This naming story should be understood as local tradition rather than confirmed history.",
    },

    factSource: [
      { name: "Jharkhand Tourism", url: "https://tourism.jharkhand.gov.in/destinationDetails/95" },
      { name: "Ranchi District Administration", url: "https://ranchi.nic.in/tourist-place/hundru-waterfall/" },
    ],
  },

  {
    name: "Dassam Falls",
    slug: "dassam-falls",
    location: "Ranchi",
    category: "Waterfalls",
    description: "Experience the scenic cascade of the Kanchi River at Dassam Falls.",
    image: commons("Dasam fall.jpg"),

    gallery: [
      photo("Dasam falls jharkhand.jpg", "The wide cascade of Dassam Falls"),
      photo("Dassam Falls, Jharkhand, India 01.jpg", "A closer look at the waterfall"),
      photo("Dassam Falls, Jharkhand, India 02.jpg", "The rocky surroundings of Dassam"),
      photo("The mist of Dasam.jpg", "Mist rising around the waterfall"),
    ],

    quickFacts: [
      { label: "District", value: "Ranchi, Jharkhand" },
      { label: "River", value: "Kanchi River" },
      { label: "Height", value: "Approximately 44 metres" },
      { label: "From Ranchi", value: "Approximately 40–45 km" },
      { label: "Known for", value: "A powerful natural cascade" },
    ],

    history: {
      title: "The story behind Dassam",
      description: "Dassam Falls is formed by the Kanchi River, a tributary of the Subarnarekha River. The river plunges over a rocky ledge to create a striking waterfall. The name is also associated with the local name Da-Song. The surrounding landscape and the sound of falling water have made this an important natural attraction near Ranchi.",
    },

    factSource: [
      { name: "Jharkhand Tourism", url: "https://tourism.jharkhand.gov.in/" },
      { name: "Ranchi District Administration", url: "https://ranchi.nic.in/" },
    ],
  },

  {
    name: "Jonha Falls",
    slug: "jonha-falls",
    location: "Ranchi",
    category: "Waterfalls",
    description: "Explore a beautiful waterfall surrounded by the natural landscapes of Ranchi.",
    image: commons("Jonha falls, Jharkhand.jpg"),

    gallery: [
      photo("Evening at Jonha Falls.jpg", "Jonha Falls during the evening"),
      photo("Jonha falls 01.jpg", "A panoramic view of Jonha Falls"),
      photo("Jonha falls 02.jpg", "The waterfall surrounded by greenery"),
      photo("Staircase to Jonha Falls, Jharkhand, India 01.jpg", "The staircase leading down to the falls"),
    ],

    quickFacts: [
      { label: "District", value: "Ranchi, Jharkhand" },
      { label: "Also known as", value: "Gautamdhara" },
      { label: "From Ranchi", value: "Approximately 40–45 km" },
      { label: "Nearest railway station", value: "Jonha / Gautamdhar" },
      { label: "Nearby attraction", value: "Buddhist temple" },
    ],

    history: {
      title: "The story behind Gautamdhara",
      description: "Jonha Falls is named after the nearby Jonha village and is also known as Gautamdhara. A temple dedicated to Lord Buddha near the waterfall is associated with this alternate name. The river descends along a rocky natural slope, creating a scenic cascade surrounded by greenery. The destination combines natural scenery with a nearby place of religious interest.",
    },

    factSource: [
      { name: "Jharkhand Tourism", url: "https://tourism.jharkhand.gov.in/" },
      { name: "Ranchi District Administration", url: "https://ranchi.nic.in/tourist-place/jonha-fall/" },
    ],
  },

  {
    name: "Hirni Falls",
    slug: "hirni-falls",
    location: "West Singhbhum",
    category: "Waterfalls",
    description: "Discover a scenic waterfall in the forested landscape of West Singhbhum.",
    image: commons("Jharkhand Hirni fall.jpg"),

    gallery: [
      photo("Hirni fall 3.jpg", "The waterfall flowing through the forest"),
      photo("HIRNI FALLS JHARKHAND.JPG", "A scenic view of Hirni Falls"),
      photo("Hirni Falls.JPG", "The waterfall and surrounding rocks"),
      photo("Top of the Hirni fall.jpg", "A view from the top of the waterfall"),
    ],

    quickFacts: [
      { label: "District", value: "West Singhbhum, Jharkhand" },
      { label: "Landscape", value: "Forested hills and rocky terrain" },
      { label: "From Ranchi", value: "Approximately 70 km (varies by route)" },
      { label: "Surroundings", value: "Natural forest environment" },
      { label: "Experience", value: "Waterfall views and nature photography" },
    ],

    history: {
      title: "A waterfall in the heart of the forest",
      description: "Hirni Falls is a natural attraction in the forested region of West Singhbhum. Its cascading water and green surroundings make it a scenic destination for visitors exploring the district. The waterfall is part of Jharkhand's wider landscape of rivers, hills and forest ecosystems. Its natural setting is one of its main attractions.",
    },

    factSource: [
      { name: "Jharkhand Tourism", url: "https://tourism.jharkhand.gov.in/" },
      { name: "Jharkhand Forest Department", url: "https://forest.jharkhand.gov.in/places-to-visit.aspx" },
    ],
  },

  {
    name: "Lodh Falls",
    slug: "lodh-falls",
    location: "Latehar",
    category: "Waterfalls",
    description: "Visit one of Jharkhand's notable waterfall destinations in the Latehar region.",
    image: commons("Lodh Fall.png"),

    gallery: [
      photo("Lodh falls.jpg", "A view of Lodh Falls", "Pankj142"),
      photo("Lodh Fall.png", "The waterfall cascading through the hills", "Mukesh6022"),
      photo(
        "Lodh Fall with EDC Members of Lodh Village.jpg",
        "Lodh Falls and its local surroundings",
        "Mukesh6022"
      ),
    ],

    quickFacts: [
      { label: "District", value: "Latehar, Jharkhand" },
      { label: "Also known as", value: "Budha Ghagh" },
      { label: "Region", value: "Mahuadanr" },
      { label: "From Netarhat", value: "Approximately 61 km" },
      { label: "River", value: "Burha River" },
      { label: "Height", value: "Approximately 468 feet (district tourism figure)" },
    ],

    history: {
      title: "The natural grandeur of Budha Ghagh",
      description: "Lodh Falls, also called Budha Ghagh, is located in the Mahuadanr region of Latehar district. It is recognised as one of the highest waterfalls in Jharkhand. The Burha River descends through a rugged landscape surrounded by dense forests and hills. During the British era, visitors reportedly stayed at a bungalow known as Laat Bangla near the waterfall.",
    },

    factSource: [
      { name: "Latehar District Administration", url: "https://latehar.nic.in/tourist-place/lodh-waterfall-budha-ghagh/" },
      { name: "Chief Minister's Office, Jharkhand", url: "https://cm.jharkhand.gov.in/node/642" },
    ],
  },

  // =====================================================
  // HILLS & SCENIC
  // =====================================================

  {
    name: "Netarhat",
    slug: "netarhat",
    location: "Latehar",
    category: "Hills & Scenic",
    description: "Explore the scenic hill station known for its sunrise and sunset views.",
    image: commons("Sunrise in koyal view point.jpg"),

    gallery: [
      photo("Netarhat forest.jpg", "The forest landscape of Netarhat"),
      photo("Netarhat pine forest.jpg", "Tall pine trees along the hills"),
      photo("Sunrise in koyal view point.jpg", "Sunrise at Koel View Point"),
      photo("Sunset in netarhatt, jharkhand.jpg", "A colourful Netarhat sunset"),
      photo("Waterfall in Netarhat.jpg", "A waterfall in the Netarhat region"),
    ],

    quickFacts: [
      { label: "District", value: "Latehar, Jharkhand" },
      { label: "Popular name", value: "Queen of Chotanagpur" },
      { label: "Elevation", value: "Approximately 3,800 feet" },
      { label: "From Ranchi", value: "Approximately 145 km" },
      { label: "Known for", value: "Sunrise, sunsets and pine forests" },
    ],

    history: {
      title: "The Queen of Chotanagpur",
      description: "Netarhat is a hill destination in Latehar district, known for its pleasant climate, forested slopes and panoramic viewpoints. Situated at approximately 3,800 feet above sea level, it is also known for its pear orchards and cool-weather cultivation. Its natural viewpoints, including Magnolia Point and Koel View Point, have made it a popular destination for travellers seeking scenic landscapes.",
    },

    factSource: [
      { name: "Jharkhand Tourism", url: "https://tourism.jharkhand.gov.in/" },
      { name: "Latehar District Administration", url: "https://latehar.nic.in/tourism/" },
    ],
  },

  {
    name: "Patratu Valley",
    slug: "patratu-valley",
    location: "Ramgarh",
    category: "Hills & Scenic",
    description: "Take in the winding roads, valley views and green hills of Patratu.",
    image: commons("Patratu valley.jpg"),

    gallery: [
      photo("Hairpin bends at Patratu Valley, Ramgarh, Jharkhand, India 01.jpg", "The famous hairpin bends of Patratu"),
      photo("Hairpin bends at Patratu Valley, Ramgarh, Jharkhand, India 02.jpg", "A different view of the winding mountain road"),
      photo("A View of Patratu Dam From vally.png", "A panoramic view of Patratu Dam"),
      photo("Patratu Lake, Jharkhand, India 01.jpg", "The waters of Patratu Lake"),
      photo("Patratu Valley at night.jpg", "Patratu Valley after sunset"),
    ],

    quickFacts: [
      { label: "District", value: "Ramgarh, Jharkhand" },
      { label: "From Ranchi", value: "Approximately 40 km" },
      { label: "Landscape", value: "Green hills and winding roads" },
      { label: "Nearby attraction", value: "Patratu Dam" },
      { label: "Popular season", value: "October to March" },
    ],

    history: {
      title: "Where the road meets the valley",
      description: "Patratu Valley is known for its picturesque route through hills, forested slopes and the reservoir landscape near Patratu Dam. The journey itself is a major part of the experience, with winding roads offering views of the surrounding terrain. Patratu has also developed into a popular scenic getaway in Jharkhand.",
    },

    factSource: [
      { name: "Jharkhand Forest Department", url: "https://forest.jharkhand.gov.in/places-to-visit.aspx" },
      { name: "Jharkhand Government", url: "https://www.jharkhand.gov.in/" },
    ],
  },

  {
    name: "Tagore Hill",
    slug: "tagore-hill",
    location: "Ranchi",
    category: "Hills & Scenic",
    description: "Visit a well-known hilltop landmark overlooking parts of Ranchi.",
    image: commons("Tagore hill Ranchi.jpg"),

    gallery: [
      photo("Tagore Hill, Ranchi, Jharkhand.jpg", "Tagore Hill and its historic surroundings", "Kingshuk Mondal"),
      photo("View from Tagore Hill, Ranchi, Jharkhand.jpg", "The view from the hilltop", "Kingshuk Mondal"),
      photo("Tagore Hill, Ranchi, Jharkhand 02.jpg", "The hill and its surrounding landscape", "Kingshuk Mondal"),
    ],

    quickFacts: [
      { label: "District", value: "Ranchi, Jharkhand" },
      { label: "Location", value: "Morabadi, Ranchi" },
      { label: "Height", value: "Approximately 300 metres" },
      { label: "Known for", value: "Panoramic city views and sunsets" },
      { label: "Historical connection", value: "Jyotirindranath Tagore" },
    ],

    history: {
      title: "A hill connected to the Tagore family",
      description: "Tagore Hill is associated with Jyotirindranath Tagore, the elder brother of Rabindranath Tagore. Jyotirindranath settled here in 1912 and built a residence called Shanti Dham. The hill is now a popular viewpoint in Ranchi. Its history and association with the Tagore family make it a notable cultural landmark.",
    },

    factSource: [
      { name: "Ranchi District Administration", url: "https://ranchi.nic.in/" },
      { name: "Jharkhand Tourism", url: "https://tourism.jharkhand.gov.in/" },
    ],
  },

  // =====================================================
  // WILDLIFE & NATURE
  // =====================================================

  {
    name: "Betla National Park",
    slug: "betla-national-park",
    location: "Latehar and Palamu region",
    category: "Wildlife & Nature",
    description: "Discover forest landscapes and wildlife in the Palamau region.",
    image: commons("Forest in Betla National Park 2025.jpg"),

    gallery: [
      photo("Entrance of Betla national park.jpg", "The entrance to Betla National Park"),
      photo("Forest in Betla National Park 2025.jpg", "The forest landscape of Betla"),
      photo("Betla National Park forest 2025.jpg", "Forest and stream inside the park"),
    ],

    quickFacts: [
      { label: "Region", value: "Palamau and Latehar, Jharkhand" },
      { label: "Protected area", value: "Palamau Tiger Reserve landscape" },
      { label: "Known for", value: "Forests and diverse wildlife" },
      { label: "Notable animals", value: "Elephants, deer, leopards and other wildlife" },
      { label: "Popular season", value: "November to March" },
    ],

    history: {
      title: "Into the forests of Betla",
      description: "Betla National Park lies within the Palamau region of Jharkhand and forms part of the Palamau Tiger Reserve landscape. The protected forest is known for its rich biodiversity, including elephants, deer, sloth bears and several other species. The wider landscape also contains historic structures associated with the Chero rulers. Betla is an important destination for wildlife and nature tourism in the state.",
    },

    factSource: [
      { name: "Palamau Tiger Reserve", url: "https://palamautigerreserve.in/" },
      { name: "Jharkhand Forest Department", url: "https://forest.jharkhand.gov.in/places-to-visit.aspx" },
    ],
  },

  {
    name: "Dalma Wildlife Sanctuary",
    slug: "dalma-wildlife-sanctuary",
    location: "East Singhbhum",
    category: "Wildlife & Nature",
    description: "Explore forest habitat and the landscape of the Dalma Hills.",
    image: commons("Entry gate Dalma Wildlife Sanctuary Jharkhand.jpg"),

    gallery: [
      photo("Entry gate Dalma Wildlife Sanctuary Jharkhand.jpg", "The entrance gate of Dalma Wildlife Sanctuary", "Daniel Romanson"),
      photo("Dalma wildlife sanctuary 20190623 151803.jpg", "A view inside the sanctuary"),
      photo("I am Watching.jpg", "Wildlife in the Dalma forest"),
      photo("Ratufa indica in tree.jpg", "An Indian giant squirrel in its natural habitat"),
      photo("Shiva lingam dalma hills.jpg", "A cultural landmark in the Dalma Hills"),
    ],

    quickFacts: [
      { label: "District", value: "East Singhbhum, Jharkhand" },
      { label: "Nearest city", value: "Jamshedpur" },
      { label: "Known for", value: "Elephant habitat and forest biodiversity" },
      { label: "Landscape", value: "Dalma Hills and dry deciduous forest" },
      { label: "Popular season", value: "Winter" },
    ],

    history: {
      title: "The wilderness of Dalma Hills",
      description: "Dalma Wildlife Sanctuary is situated in the Dalma Hills near Jamshedpur. Established in 1976, the sanctuary is particularly known for its elephant habitat. Its forested hills, varied wildlife and elevated viewpoints attract nature enthusiasts. The sanctuary also has a Shiva temple and trekking opportunities, making it a destination for both nature and adventure tourism.",
    },

    factSource: [
      { name: "Jharkhand Forest Department", url: "https://forest.jharkhand.gov.in/places-to-visit.aspx" },
      { name: "Wikimedia Commons – Dalma photographs", url: "https://commons.wikimedia.org/wiki/Category:Dalma_Wildlife_Sanctuary" },
    ],
  },

  {
    name: "Hazaribagh Wildlife Sanctuary",
    slug: "hazaribagh-wildlife-sanctuary",
    location: "Hazaribagh",
    category: "Wildlife & Nature",
    description: "Experience a forest retreat in the Hazaribagh region.",
    image: commons("Hazaribagh National Park 101.jpg"),

    gallery: [
      photo("Among the sals of Jharkhand.jpg", "Sal forests of Jharkhand"),
      photo("H'Bag National Park Entrance.jpg", "The entrance to Hazaribagh Wildlife Sanctuary"),
      photo("Hajaribagh sanctuary.jpg", "The sanctuary's forest landscape"),
      photo("Rock Lizard.jpg", "A reptile found in the region"),
    ],

    quickFacts: [
      { label: "District", value: "Hazaribagh, Jharkhand" },
      { label: "Protected area", value: "Approximately 186 sq. km" },
      { label: "Established", value: "1954" },
      { label: "Landscape", value: "Dry deciduous forests and hills" },
      { label: "Wildlife", value: "Deer, wild boar, bears and birdlife" },
    ],

    history: {
      title: "A protected forest since 1954",
      description: "Hazaribagh Wildlife Sanctuary was established in 1954. The protected forest is known for its varied wildlife, sal trees and hilly terrain. It provides habitat for several mammal and bird species and is an important natural attraction in the Hazaribagh region.",
    },

    factSource: [
      { name: "Jharkhand Forest Department – Hazaribagh Wildlife", url: "https://forest.jharkhand.gov.in/know-your-division_hazaribaghwildlife.aspx" },
      { name: "Jharkhand Forest Department", url: "https://forest.jharkhand.gov.in/" },
    ],
  },

  // =====================================================
  // CULTURE & HERITAGE
  // =====================================================

  {
    name: "Deori Temple",
    slug: "deori-temple",
    location: "Tamar, Ranchi",
    category: "Culture & Heritage",
    description: "Explore a historic temple known for its traditional architecture.",
    image: commons("Deori mandir.jpg"),

    gallery: [
      photo("Deori mandir.jpg", "The traditional architecture of Deori Temple"),
      photo("Dewri Temple.JPG", "Another view of the temple structure"),
    ],

    quickFacts: [
      { label: "Location", value: "Deori village, Tamar, Ranchi district" },
      { label: "Deity", value: "Goddess Durga" },
      { label: "Distinctive feature", value: "Sixteen-armed idol" },
      { label: "Architecture", value: "Traditional stone construction" },
      { label: "Cultural significance", value: "Participation of Pahans and Brahmin priests" },
    ],

    history: {
      title: "An ancient temple of shared traditions",
      description: "Deori Mandir is an ancient temple located in Tamar near Ranchi. It is known for its sixteen-armed idol of Goddess Durga and its traditional stone construction. The temple is also associated with a distinctive ritual tradition in which tribal priests, known as Pahans, participate alongside Brahmin priests. Its architecture and religious practices make it an important cultural landmark in the region.",
    },

    factSource: [
      { name: "Jharkhand Tourism", url: "https://tourism.jharkhand.gov.in/" },
      { name: "Wikimedia Commons – Deori Temple", url: "https://commons.wikimedia.org/wiki/Category:Hindu_temples_in_Jharkhand" },
    ],
  },

  {
    name: "Maluti Temple Village",
    slug: "maluti-temple-village",
    location: "Dumka",
    category: "Culture & Heritage",
    description: "Discover a historic village known for its terracotta temple heritage.",
    image: commons("Maluti Temple at Jharkhand.jpg"),

    gallery: [
      photo("Maluti Temple at Jharkhand.jpg", "A terracotta temple in Maluti", "Pinakpani"),
      photo("Maluti Village Temple.jpg", "A historic village temple", "Pinakpani"),
      photo("Terracotta Temples at Maluti 01.jpg", "A cluster of terracotta temples", "Sapian"),
      photo("Ruined temple at village of Maluti at Dumka district in Jharkhand State.jpg", "An old temple structure in Maluti", "Amitabha Gupta"),
      photo("One of the clusters of temple in the village of Maluti at Dumka district in Jharkhand State.jpg", "The temple cluster at Maluti", "Amitabha Gupta"),
    ],

    quickFacts: [
      { label: "District", value: "Dumka, Jharkhand" },
      { label: "Historic name", value: "Gupta Kashi" },
      { label: "Original temple count", value: "Traditionally recorded as 108" },
      { label: "Surviving temples", value: "Approximately 72" },
      { label: "Architectural style", value: "Terracotta temple architecture" },
    ],

    history: {
      title: "The forgotten temple village of Maluti",
      description: "Maluti is a historic heritage village in Dumka district, once known as Gupta Kashi. It was traditionally said to contain 108 temples, of which around 72 survive today. Many temples feature intricate terracotta carvings depicting stories and scenes from religious epics. The village flourished under the Basanta rulers, whose patronage contributed to its distinctive temple landscape. The Maulikshya temple remains an important centre of worship in the village.",
    },

    factSource: [
      { name: "Jharkhand Tourism", url: "https://tourism.jharkhand.gov.in/" },
      { name: "Wikimedia Commons – Maluti Temples", url: "https://commons.wikimedia.org/wiki/Category:Maluti_temples" },
    ],
  },

  {
    name: "Sohrai & Khovar Art",
    slug: "sohrai-khovar-art",
    location: "Jharkhand",
    category: "Culture & Heritage",
    description: "Explore traditional wall-painting practices and artistic heritage.",
    image: commons("Sohrai painting, Jharkhand.jpg"),

    gallery: [
      photo("Sohrai painting, Jharkhand.jpg", "Traditional Sohrai wall painting"),
      photo("Basic shapes in Sohrai Painting.jpg", "Geometric patterns in Sohrai art"),
      photo("Flowery design 2 in Sohrai Painting.jpg", "Floral motifs and natural patterns"),
      photo("Sohrai Flower 3.jpg", "A traditional floral design"),
      photo("Tribal Art Gallery.jpg", "Traditional tribal artwork"),
    ],

    quickFacts: [
      { label: "Region", value: "Jharkhand, especially Hazaribagh" },
      { label: "Art forms", value: "Sohrai and Khovar" },
      { label: "Traditional artists", value: "Predominantly women" },
      { label: "Materials", value: "Natural earth pigments and minerals" },
      { label: "Recognition", value: "Geographical Indication registered" },
      { label: "Common motifs", value: "Animals, birds, plants and geometric patterns" },
    ],

    history: {
      title: "Stories painted on the walls",
      description: "Sohrai and Khovar are traditional mural art forms associated with the communities of Jharkhand, particularly the Hazaribagh region. Sohrai painting is connected with harvest celebrations, while Khovar is associated with marriage traditions. Artists traditionally use natural earth pigments and create patterns inspired by animals, birds, plants and everyday life. The art forms are passed down through generations and received Geographical Indication recognition, helping preserve their regional identity and cultural significance.",
    },

    factSource: [
      { name: "Geographical Indications Registry", url: "https://search.ipindia.gov.in/GIRPublicSearch/" },
      { name: "Wikimedia Commons – Sohrai and Khovar", url: "https://commons.wikimedia.org/wiki/Category:Sohrai_and_Khovar_painting" },
    ],
  },
];
