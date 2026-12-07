export const PLACE_CATEGORY_GROUPS = [
  {
    label: "Food & Drink",
    options: [
      {
        id: "cafe",
        label: "Cafes",
        overpassFilter: '["amenity"="cafe"]',
        searchTerm: "cafe",
      },
      {
        id: "restaurant",
        label: "Restaurants",
        overpassFilter: '["amenity"="restaurant"]',
        searchTerm: "restaurant",
      },
      {
        id: "fast_food",
        label: "Fast food",
        overpassFilter: '["amenity"="fast_food"]',
        searchTerm: "fast food",
      },
      {
        id: "bakery",
        label: "Bakeries",
        overpassFilter: '["shop"="bakery"]',
        searchTerm: "bakery",
      },
      {
        id: "ice_cream",
        label: "Ice cream shops",
        overpassFilter: '["amenity"="ice_cream"]',
        searchTerm: "ice cream",
      },
      {
        id: "bar",
        label: "Bars",
        overpassFilter: '["amenity"="bar"]',
        searchTerm: "bar",
      },
      {
        id: "pub",
        label: "Pubs",
        overpassFilter: '["amenity"="pub"]',
        searchTerm: "pub",
      },
      {
        id: "biergarten",
        label: "Beer gardens",
        overpassFilter: '["amenity"="biergarten"]',
        searchTerm: "biergarten",
      },
      {
        id: "food_court",
        label: "Food courts",
        overpassFilter: '["amenity"="food_court"]',
        searchTerm: "food court",
      },
    ],
  },
  {
    label: "Culture",
    options: [
      {
        id: "cinema",
        label: "Cinemas",
        overpassFilter: '["amenity"="cinema"]',
        searchTerm: "cinema",
      },
      {
        id: "theatre",
        label: "Theaters",
        overpassFilter: '["amenity"="theatre"]',
        searchTerm: "theatre",
      },
      {
        id: "museum",
        label: "Museums",
        overpassFilter: '["tourism"="museum"]',
        searchTerm: "museum",
      },
      {
        id: "gallery",
        label: "Art galleries",
        overpassFilter: '["tourism"="gallery"]',
        searchTerm: "art gallery",
      },
      {
        id: "library",
        label: "Libraries",
        overpassFilter: '["amenity"="library"]',
        searchTerm: "library",
      },
      {
        id: "community_centre",
        label: "Community centers",
        overpassFilter: '["amenity"="community_centre"]',
        searchTerm: "community centre",
      },
    ],
  },
  {
    label: "Entertainment",
    options: [
      {
        id: "bowling_alley",
        label: "Bowling alleys",
        overpassFilter: '["leisure"="bowling_alley"]',
        searchTerm: "bowling alley",
      },
      {
        id: "amusement_arcade",
        label: "Arcades",
        overpassFilter: '["leisure"="amusement_arcade"]',
        searchTerm: "arcade",
      },
      {
        id: "escape_game",
        label: "Escape rooms",
        overpassFilter: '["leisure"="escape_game"]',
        searchTerm: "escape room",
      },
      {
        id: "casino",
        label: "Casinos",
        overpassFilter: '["amenity"="casino"]',
        searchTerm: "casino",
      },
      {
        id: "theme_park",
        label: "Theme parks",
        overpassFilter: '["tourism"="theme_park"]',
        searchTerm: "theme park",
      },
      {
        id: "water_park",
        label: "Water parks",
        overpassFilter: '["leisure"="water_park"]',
        searchTerm: "water park",
      },
      {
        id: "zoo",
        label: "Zoos",
        overpassFilter: '["tourism"="zoo"]',
        searchTerm: "zoo",
      },
      {
        id: "aquarium",
        label: "Aquariums",
        overpassFilter: '["tourism"="aquarium"]',
        searchTerm: "aquarium",
      },
      {
        id: "nightclub",
        label: "Nightclubs",
        overpassFilter: '["amenity"="nightclub"]',
        searchTerm: "nightclub",
      },
    ],
  },
  {
    label: "Outdoors & Sports",
    options: [
      {
        id: "park",
        label: "Parks",
        overpassFilter: '["leisure"="park"]',
        searchTerm: "park",
      },
      {
        id: "playground",
        label: "Playgrounds",
        overpassFilter: '["leisure"="playground"]',
        searchTerm: "playground",
      },
      {
        id: "swimming_pool",
        label: "Swimming pools",
        overpassFilter: '["leisure"="swimming_pool"]',
        searchTerm: "swimming pool",
      },
      {
        id: "sports_centre",
        label: "Sports centers",
        overpassFilter: '["leisure"="sports_centre"]',
        searchTerm: "sports centre",
      },
      {
        id: "fitness_centre",
        label: "Fitness centers",
        overpassFilter: '["leisure"="fitness_centre"]',
        searchTerm: "gym",
      },
      {
        id: "golf_course",
        label: "Golf courses",
        overpassFilter: '["leisure"="golf_course"]',
        searchTerm: "golf course",
      },
      {
        id: "miniature_golf",
        label: "Mini golf",
        overpassFilter: '["leisure"="miniature_golf"]',
        searchTerm: "miniature golf",
      },
      {
        id: "picnic_site",
        label: "Picnic areas",
        overpassFilter: '["tourism"="picnic_site"]',
        searchTerm: "picnic site",
      },
      {
        id: "viewpoint",
        label: "Viewpoints",
        overpassFilter: '["tourism"="viewpoint"]',
        searchTerm: "viewpoint",
      },
      {
        id: "attraction",
        label: "Tourist attractions",
        overpassFilter: '["tourism"="attraction"]',
        searchTerm: "tourist attraction",
      },
      {
        id: "beach",
        label: "Beaches",
        overpassFilter: '["natural"="beach"]',
        searchTerm: "beach",
      },
    ],
  },
  {
    label: "Shopping",
    options: [
      {
        id: "supermarket",
        label: "Supermarkets",
        overpassFilter: '["shop"="supermarket"]',
        searchTerm: "supermarket",
      },
      {
        id: "convenience",
        label: "Convenience stores",
        overpassFilter: '["shop"="convenience"]',
        searchTerm: "convenience store",
      },
      {
        id: "mall",
        label: "Shopping malls",
        overpassFilter: '["shop"="mall"]',
        searchTerm: "shopping mall",
      },
      {
        id: "clothes",
        label: "Clothing stores",
        overpassFilter: '["shop"="clothes"]',
        searchTerm: "clothing store",
      },
      {
        id: "books",
        label: "Bookstores",
        overpassFilter: '["shop"="books"]',
        searchTerm: "bookstore",
      },
      {
        id: "florist",
        label: "Florists",
        overpassFilter: '["shop"="florist"]',
        searchTerm: "florist",
      },
      {
        id: "gift",
        label: "Gift shops",
        overpassFilter: '["shop"="gift"]',
        searchTerm: "gift shop",
      },
      {
        id: "electronics",
        label: "Electronics stores",
        overpassFilter: '["shop"="electronics"]',
        searchTerm: "electronics store",
      },
    ],
  },
  {
    label: "Lodging & Transport",
    options: [
      {
        id: "hotel",
        label: "Hotels",
        overpassFilter: '["tourism"="hotel"]',
        searchTerm: "hotel",
      },
      {
        id: "motel",
        label: "Motels",
        overpassFilter: '["tourism"="motel"]',
        searchTerm: "motel",
      },
      {
        id: "hostel",
        label: "Hostels",
        overpassFilter: '["tourism"="hostel"]',
        searchTerm: "hostel",
      },
      {
        id: "guest_house",
        label: "Guest houses",
        overpassFilter: '["tourism"="guest_house"]',
        searchTerm: "guest house",
      },
      {
        id: "camp_site",
        label: "Campgrounds",
        overpassFilter: '["tourism"="camp_site"]',
        searchTerm: "campground",
      },
      {
        id: "fuel",
        label: "Gas stations",
        overpassFilter: '["amenity"="fuel"]',
        searchTerm: "gas station",
      },
    ],
  },
  {
    label: "Services",
    options: [
      {
        id: "pharmacy",
        label: "Pharmacies",
        overpassFilter: '["amenity"="pharmacy"]',
        searchTerm: "pharmacy",
      },
      {
        id: "bank",
        label: "Banks",
        overpassFilter: '["amenity"="bank"]',
        searchTerm: "bank",
      },
      {
        id: "atm",
        label: "ATMs",
        overpassFilter: '["amenity"="atm"]',
        searchTerm: "atm",
      },
      {
        id: "clinic",
        label: "Clinics",
        overpassFilter: '["amenity"="clinic"]',
        searchTerm: "clinic",
      },
      {
        id: "dentist",
        label: "Dentists",
        overpassFilter: '["amenity"="dentist"]',
        searchTerm: "dentist",
      },
      {
        id: "hospital",
        label: "Hospitals",
        overpassFilter: '["amenity"="hospital"]',
        searchTerm: "hospital",
      },
      {
        id: "coworking_space",
        label: "Coworking spaces",
        overpassFilter: '["amenity"="coworking_space"]',
        searchTerm: "coworking space",
      },
    ],
  },
];

export const PLACE_CATEGORIES = PLACE_CATEGORY_GROUPS.flatMap(
  (group) => group.options,
);
