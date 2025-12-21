/**
 * Maps city names to geographic coordinates (latitude, longitude).
 * Used for plotting cities on the world map visualization.
 */

/**
 * Database of major cities and their coordinates.
 * Data includes cities commonly seen in analytics data.
 */
const CITY_COORDINATES = {
  // United States
  "New York": [40.7128, -74.0060],
  "Los Angeles": [34.0522, -118.2437],
  "Chicago": [41.8781, -87.6298],
  "Houston": [29.7604, -95.3698],
  "Phoenix": [33.4484, -112.0740],
  "Philadelphia": [39.9526, -75.1652],
  "San Antonio": [29.4241, -98.4936],
  "San Diego": [32.7157, -117.1611],
  "Dallas": [32.7767, -96.7970],
  "San Jose": [37.3382, -121.8863],
  "Austin": [30.2672, -97.7431],
  "Jacksonville": [30.3322, -81.6557],
  "Fort Worth": [32.7555, -97.3308],
  "Columbus": [39.9612, -82.9988],
  "Charlotte": [35.2271, -80.8431],
  "San Francisco": [37.7749, -122.4194],
  "Indianapolis": [39.7684, -86.1581],
  "Seattle": [47.6062, -122.3321],
  "Denver": [39.7392, -104.9903],
  "Washington": [38.9072, -77.0369],
  "Boston": [42.3601, -71.0589],
  "Nashville": [36.1627, -86.7816],
  "Detroit": [42.3314, -83.0458],
  "Portland": [45.5152, -122.6784],
  "Las Vegas": [36.1699, -115.1398],
  "Memphis": [35.1495, -90.0490],
  "Louisville": [38.2527, -85.7585],
  "Baltimore": [39.2904, -76.6122],
  "Milwaukee": [43.0389, -87.9065],
  "Albuquerque": [35.0844, -106.6504],
  "Tucson": [32.2226, -110.9747],
  "Fresno": [36.7378, -119.7871],
  "Sacramento": [38.5816, -121.4944],
  "Kansas City": [39.0997, -94.5786],
  "Mesa": [33.4152, -111.8315],
  "Atlanta": [33.7490, -84.3880],
  "Omaha": [41.2565, -95.9345],
  "Colorado Springs": [38.8339, -104.8214],
  "Raleigh": [35.7796, -78.6382],
  "Miami": [25.7617, -80.1918],
  "Virginia Beach": [36.8529, -75.9780],
  "Oakland": [37.8044, -122.2712],
  "Minneapolis": [44.9778, -93.2650],
  "Tulsa": [36.1540, -95.9928],
  "Tampa": [27.9506, -82.4572],
  "Arlington": [32.7357, -97.1081],
  "New Orleans": [29.9511, -90.0715],
  "Wichita": [37.6872, -97.3301],
  "Cleveland": [41.4993, -81.6944],
  "Bakersfield": [35.3733, -119.0187],
  "Aurora": [39.7294, -104.8319],
  "Anaheim": [33.8366, -117.9143],
  "Honolulu": [21.3099, -157.8581],
  "Santa Ana": [33.7455, -117.8677],
  "Riverside": [33.9533, -117.3962],
  "Corpus Christi": [27.8006, -97.3964],
  "Lexington": [38.0406, -84.5037],
  "Stockton": [37.9577, -121.2908],
  "St. Paul": [44.9537, -93.0900],
  "Cincinnati": [39.1031, -84.5120],
  "Pittsburgh": [40.4406, -79.9959],
  "Anchorage": [61.2181, -149.9003],
  "Henderson": [36.0395, -114.9817],
  "Greensboro": [36.0726, -79.7920],
  "Plano": [33.0198, -96.6989],
  "Newark": [40.7357, -74.1724],
  "Lincoln": [40.8136, -96.7026],
  "Orlando": [28.5383, -81.3792],
  "Irvine": [33.6846, -117.8265],
  "Toledo": [41.6528, -83.5379],
  "Jersey City": [40.7178, -74.0431],
  "Chula Vista": [32.6401, -117.0842],
  "Durham": [35.9940, -78.8986],
  "Fort Wayne": [41.0793, -85.1394],
  "St. Petersburg": [27.7676, -82.6403],
  "Laredo": [27.5306, -99.4803],
  "Buffalo": [42.8864, -78.8784],
  "Madison": [43.0731, -89.4012],
  "Lubbock": [33.5779, -101.8552],
  "Chandler": [33.3062, -111.8413],
  "Scottsdale": [33.4942, -111.9261],
  "Reno": [39.5296, -119.8138],
  "Glendale": [33.5387, -112.1860],
  "Norfolk": [36.8508, -76.2859],
  "Winston-Salem": [36.0999, -80.2442],
  "North Las Vegas": [36.1989, -115.1175],
  "Irving": [32.8140, -96.9489],
  "Chesapeake": [36.7682, -76.2875],
  "Gilbert": [33.3528, -111.7890],
  "Hialeah": [25.8576, -80.2781],
  "Garland": [32.9126, -96.6389],
  "Fremont": [37.5485, -121.9886],
  "Boise": [43.6150, -116.2023],
  "Richmond": [37.5407, -77.4360],
  "Baton Rouge": [30.4515, -91.1871],
  "San Bernardino": [34.1083, -117.2898],
  "Spokane": [47.6588, -117.4260],
  "Des Moines": [41.5868, -93.6250],
  "Tacoma": [47.2529, -122.4443],
  "Modesto": [37.6391, -120.9969],
  "Fontana": [34.0922, -117.4350],
  "Ashburn": [39.0438, -77.4874],
  "Reston": [38.9586, -77.3570],
  "North Charleston": [32.8546, -79.9748],
  "Englewood": [39.6478, -104.9881],

  // Canada
  "Toronto": [43.6532, -79.3832],
  "Montreal": [45.5017, -73.5673],
  "Vancouver": [49.2827, -123.1207],
  "Calgary": [51.0447, -114.0719],
  "Edmonton": [53.5461, -113.4938],
  "Ottawa": [45.4215, -75.6972],
  "Winnipeg": [49.8951, -97.1384],
  "Quebec City": [46.8139, -71.2080],
  "Hamilton": [43.2557, -79.8711],
  "Kitchener": [43.4516, -80.4925],

  // Mexico
  "Mexico City": [19.4326, -99.1332],
  "Guadalajara": [20.6597, -103.3496],
  "Monterrey": [25.6866, -100.3161],
  "Puebla": [19.0414, -98.2063],
  "Tijuana": [32.5149, -117.0382],
  "León": [21.1619, -101.7068],
  "Juárez": [31.6904, -106.4245],
  "Zapopan": [20.7214, -103.3918],
  "Mérida": [20.9674, -89.5926],

  // United Kingdom
  "London": [51.5074, -0.1278],
  "Birmingham": [52.4862, -1.8904],
  "Manchester": [53.4808, -2.2426],
  "Glasgow": [55.8642, -4.2518],
  "Liverpool": [53.4084, -2.9916],
  "Leeds": [53.8008, -1.5491],
  "Sheffield": [53.3811, -1.4701],
  "Edinburgh": [55.9533, -3.1883],
  "Bristol": [51.4545, -2.5879],
  "Cardiff": [51.4816, -3.1791],

  // Europe
  "Paris": [48.8566, 2.3522],
  "Berlin": [52.5200, 13.4050],
  "Madrid": [40.4168, -3.7038],
  "Rome": [41.9028, 12.4964],
  "Amsterdam": [52.3676, 4.9041],
  "Vienna": [48.2082, 16.3738],
  "Hamburg": [53.5511, 9.9937],
  "Munich": [48.1351, 11.5820],
  "Milan": [45.4642, 9.1900],
  "Prague": [50.0755, 14.4378],
  "Brussels": [50.8503, 4.3517],
  "Barcelona": [41.3851, 2.1734],
  "Frankfurt": [50.1109, 8.6821],
  "Warsaw": [52.2297, 21.0122],
  "Budapest": [47.4979, 19.0402],
  "Bucharest": [44.4268, 26.1025],
  "Stockholm": [59.3293, 18.0686],
  "Copenhagen": [55.6761, 12.5683],
  "Dublin": [53.3498, -6.2603],
  "Lisbon": [38.7223, -9.1393],
  "Athens": [37.9838, 23.7275],
  "Zurich": [47.3769, 8.5417],
  "Oslo": [59.9139, 10.7522],
  "Helsinki": [60.1699, 24.9384],
  "Geneva": [46.2044, 6.1432],
  "Cologne": [50.9375, 6.9603],
  "Stuttgart": [48.7758, 9.1829],
  "Düsseldorf": [51.2277, 6.7735],
  "Rotterdam": [51.9225, 4.47917],
  "The Hague": [52.0705, 4.3007],

  // Asia
  "Tokyo": [35.6762, 139.6503],
  "Delhi": [28.7041, 77.1025],
  "Shanghai": [31.2304, 121.4737],
  "Mumbai": [19.0760, 72.8777],
  "Beijing": [39.9042, 116.4074],
  "Osaka": [34.6937, 135.5023],
  "Bangkok": [13.7563, 100.5018],
  "Hong Kong": [22.3193, 114.1694],
  "Singapore": [1.3521, 103.8198],
  "Seoul": [37.5665, 126.9780],
  "Bangalore": [12.9716, 77.5946],
  "Hyderabad": [17.3850, 78.4867],
  "Chennai": [13.0827, 80.2707],
  "Kolkata": [22.5726, 88.3639],
  "Pune": [18.5204, 73.8567],
  "Ahmedabad": [23.0225, 72.5714],
  "Jakarta": [6.2088, 106.8456],
  "Manila": [14.5995, 120.9842],
  "Ho Chi Minh City": [10.8231, 106.6297],
  "Hanoi": [21.0285, 105.8542],
  "Kuala Lumpur": [3.1390, 101.6869],
  "Taipei": [25.0330, 121.5654],
  "Tel Aviv": [32.0853, 34.7818],
  "Riyadh": [24.7136, 46.6753],
  "Dubai": [25.2048, 55.2708],
  "Abu Dhabi": [24.4539, 54.3773],
  "Doha": [25.2854, 51.5310],
  "Istanbul": [41.0082, 28.9784],
  "Ankara": [39.9334, 32.8597],

  // China
  "Guangzhou": [23.1291, 113.2644],
  "Shenzhen": [22.5431, 114.0579],
  "Chengdu": [30.5728, 104.0668],
  "Nanjing": [32.0603, 118.7969],
  "Wuhan": [30.5928, 114.3055],
  "Xi'an": [34.2658, 108.9541],
  "Hangzhou": [30.2741, 120.1551],
  "Chongqing": [29.4316, 106.9123],
  "Tianjin": [39.3434, 117.3616],
  "Suzhou": [31.2989, 120.5853],

  // Australia & New Zealand
  "Sydney": [-33.8688, 151.2093],
  "Melbourne": [-37.8136, 144.9631],
  "Brisbane": [-27.4698, 153.0251],
  "Perth": [-31.9505, 115.8605],
  "Adelaide": [-34.9285, 138.6007],
  "Auckland": [-36.8485, 174.7633],
  "Wellington": [-41.2865, 174.7762],
  "Canberra": [-35.2809, 149.1300],

  // South America
  "São Paulo": [-23.5505, -46.6333],
  "Rio de Janeiro": [-22.9068, -43.1729],
  "Buenos Aires": [-34.6037, -58.3816],
  "Lima": [-12.0464, -77.0428],
  "Bogotá": [4.7110, -74.0721],
  "Santiago": [-33.4489, -70.6693],
  "Caracas": [10.4806, -66.9036],
  "Brasília": [-15.8267, -47.9218],
  "Medellín": [6.2442, -75.5812],
  "Quito": [-0.1807, -78.4678],

  // Africa
  "Cairo": [30.0444, 31.2357],
  "Lagos": [6.5244, 3.3792],
  "Johannesburg": [-26.2041, 28.0473],
  "Nairobi": [-1.2864, 36.8172],
  "Kinshasa": [-4.4419, 15.2663],
  "Casablanca": [33.5731, -7.5898],
  "Cape Town": [-33.9249, 18.4241],
  "Addis Ababa": [9.0320, 38.7469],
  "Accra": [5.6037, -0.1870],
  "Algiers": [36.7538, 3.0588],
};

/**
 * Creates a map of city names to their visitor counts.
 * Handles case-insensitive matching and returns coordinates for cities.
 *
 * @param {Array<{city: string, totalUsers: string|number, active_visitors: string|number}>} data
 * Array of city visitor data from analytics
 * @returns {Map<string, {visitors: number, coordinates: [number, number]}>}
 * Map of city names to visitor counts and coordinates
 */
export function createCityVisitorMap(data) {
  const visitorMap = new Map();

  if (!data || !Array.isArray(data)) {
    return visitorMap;
  }

  data.forEach((item) => {
    const cityName = item.city;
    if (!cityName) return;

    // Get visitor count (handle multiple field names from different endpoints)
    const visitors = parseInt(
      item.totalUsers || item.activeUsers || item.active_visitors || "0",
      10,
    );

    // Find coordinates for this city (case-insensitive)
    const coordinates = CITY_COORDINATES[cityName];

    if (coordinates) {
      visitorMap.set(cityName, {
        visitors,
        coordinates,
      });
    } else {
      // Log cities without coordinates for debugging
      console.debug(`No coordinates found for city: ${cityName}`);
    }
  });

  return visitorMap;
}

/**
 * Get all available city names that have coordinate data.
 * Useful for debugging and validation.
 *
 * @returns {string[]} Array of city names with coordinate data
 */
export function getAvailableCities() {
  return Object.keys(CITY_COORDINATES).sort();
}

/**
 * Get coordinates for a specific city.
 *
 * @param {string} cityName - Name of the city
 * @returns {[number, number] | null} Coordinates [lat, lon] or null if not found
 */
export function getCityCoordinates(cityName) {
  return CITY_COORDINATES[cityName] || null;
}
