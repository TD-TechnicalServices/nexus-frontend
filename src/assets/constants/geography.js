export const GEOGRAPHY = {
  Asia: {
    China: ["Beijing", "Shanghai", "Shenzhen", "Guangzhou"],
    Japan: ["Tokyo", "Osaka", "Kyoto", "Yokohama"],
    "South Korea": ["Seoul", "Busan", "Incheon"],
    "North Korea": ["Pyongyang"],
    India: ["New Delhi", "Mumbai", "Bengaluru", "Chennai", "Kolkata"],
    Singapore: ["Singapore"],
    "United Arab Emirates": ["Dubai", "Abu Dhabi", "Sharjah"],
    "Saudi Arabia": ["Riyadh", "Jeddah", "Mecca"],
    Qatar: ["Doha"],
    Kuwait: ["Kuwait City"],
    Bahrain: ["Manama"],
    Turkey: ["Istanbul", "Ankara", "Izmir"],
    Israel: ["Tel Aviv"],
  },
  Europe: {
    "United Kingdom": ["London", "Manchester", "Edinburgh"],
    Ireland: ["Dublin", "Cork"],
    Sweden: ["Stockholm", "Gothenburg"],
    Norway: ["Oslo", "Bergen"],
    Finland: ["Helsinki", "Tampere"],
    Denmark: ["Copenhagen"],
    France: ["Paris", "Lyon", "Marseille"],
    Germany: ["Berlin", "Munich", "Frankfurt", "Hamburg"],
    Netherlands: ["Amsterdam", "Rotterdam", "The Hague"],
    Belgium: ["Brussels", "Antwerp"],
    Luxembourg: ["Luxembourg City"],
    Switzerland: ["Zurich", "Geneva", "Bern"],
    Austria: ["Vienna", "Salzburg"],
    Italy: ["Rome", "Milan", "Florence", "Venice"],
    Spain: ["Madrid", "Barcelona", "Valencia"],
    Portugal: ["Lisbon", "Porto"],
    Greece: ["Athens", "Thessaloniki"],
    Cyprus: ["Nicosia"],
    Poland: ["Warsaw", "Krakow"],
    Hungary: ["Budapest"],
    Russia: ["Moscow", "St. Petersburg", "Kazan"],
  },
  "North America": {
    Canada: ["Toronto", "Vancouver", "Montreal", "Ottawa"],
    "United States": [
      "New York City",
      "Los Angeles",
      "Chicago",
      "Miami",
      "San Francisco",
      "Dallas",
      "Washington D.C.",
      "Colorado",
    ],
  },
  Oceania: {
    Australia: ["Sydney", "Melbourne", "Brisbane", "Perth"],
    "New Zealand": ["Auckland", "Wellington", "Christchurch"],
  },
};

export const getRegions = () => Object.keys(GEOGRAPHY);

export const getCountries = (region) => {
  if (!region || !GEOGRAPHY[region]) return [];
  return Object.keys(GEOGRAPHY[region]);
};

export const getCities = (region, country) => {
  if (!region || !country) return [];
  return GEOGRAPHY[region]?.[country] ?? [];
};
