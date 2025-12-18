/**
 * Mapping between Google Analytics country names and Natural Earth GeoJSON country names.
 * The GA names (keys) are mapped to the GeoJSON names (values).
 * Countries not in this map are assumed to have matching names.
 */
const GA_TO_GEOJSON_COUNTRY_MAP = {
  "United States": "United States of America",
  "United Kingdom": "United Kingdom",
  "South Korea": "South Korea",
  "North Korea": "North Korea",
  "Russia": "Russia",
  "Czechia": "Czech Republic",
  "Türkiye": "Turkey",
  "Taiwan": "Taiwan",
  "Vietnam": "Vietnam",
  "Côte d'Ivoire": "Ivory Coast",
  "Congo - Kinshasa": "Democratic Republic of the Congo",
  "Congo - Brazzaville": "Republic of the Congo",
  "Tanzania": "United Republic of Tanzania",
  "Syria": "Syria",
  "Laos": "Laos",
  "North Macedonia": "North Macedonia",
  "Bosnia & Herzegovina": "Bosnia and Herzegovina",
  "Trinidad & Tobago": "Trinidad and Tobago",
  "Antigua & Barbuda": "Antigua and Barbuda",
  "St. Kitts & Nevis": "Saint Kitts and Nevis",
  "St. Vincent & Grenadines": "Saint Vincent and the Grenadines",
  "St. Lucia": "Saint Lucia",
  "São Tomé & Príncipe": "Sao Tome and Principe",
  "Timor-Leste": "East Timor",
  "Myanmar (Burma)": "Myanmar",
  "Eswatini": "Swaziland",
  "Cabo Verde": "Cape Verde",
};

/**
 * Convert a GA Analytics country name to the corresponding GeoJSON country name.
 * @param {string} gaName - The country name from Google Analytics
 * @returns {string} The corresponding GeoJSON country name
 */
const gaNameToGeoJsonName = (gaName) => {
  return GA_TO_GEOJSON_COUNTRY_MAP[gaName] || gaName;
};

/**
 * Create a lookup map from country data array
 * @param {Array<{country: string, active_visitors: string}>} data - Array of country visitor data
 * @returns {Map<string, number>} Map of GeoJSON country names to visitor counts
 */
const createVisitorCountMap = (data) => {
  const map = new Map();
  data.forEach((item) => {
    if (item.country) {
      const geoJsonName = gaNameToGeoJsonName(item.country);
      const visitors = parseInt(item.active_visitors || item.activeUsers || 0, 10);
      // Add to existing count if country appears multiple times (shouldn't happen but safety)
      map.set(geoJsonName, (map.get(geoJsonName) || 0) + visitors);
    }
  });
  return map;
};

export { GA_TO_GEOJSON_COUNTRY_MAP, gaNameToGeoJsonName, createVisitorCountMap };
