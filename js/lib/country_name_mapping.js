const COUNTRY_NAME_MAPPING = {
  "United States": "United States of America",
  "United Kingdom": "United Kingdom",
  Türkiye: "Turkey",
  "South Korea": "South Korea",
  "North Korea": "North Korea",
  "Czech Republic": "Czechia",
  Czechia: "Czechia",
  Russia: "Russia",
  Iran: "Iran",
  Syria: "Syria",
  Venezuela: "Venezuela",
  Bolivia: "Bolivia",
  Tanzania: "Tanzania",
  Vietnam: "Vietnam",
  Laos: "Laos",
  "Myanmar (Burma)": "Myanmar",
  "Congo - Kinshasa": "Dem. Rep. Congo",
  "Congo - Brazzaville": "Congo",
  "Côte d'Ivoire": "Côte d'Ivoire",
  "Ivory Coast": "Côte d'Ivoire",
  Eswatini: "eSwatini",
  Swaziland: "eSwatini",
  "North Macedonia": "North Macedonia",
  Macedonia: "North Macedonia",
  "Bosnia & Herzegovina": "Bosnia and Herz.",
  "Bosnia and Herzegovina": "Bosnia and Herz.",
  Serbia: "Serbia",
  Kosovo: "Kosovo",
  Montenegro: "Montenegro",
  Croatia: "Croatia",
  Slovenia: "Slovenia",
  Slovakia: "Slovakia",
  "Dominican Republic": "Dominican Rep.",
  "Central African Republic": "Central African Rep.",
  "South Sudan": "S. Sudan",
  "Equatorial Guinea": "Eq. Guinea",
  "Western Sahara": "W. Sahara",
  Brunei: "Brunei",
  "Timor-Leste": "Timor-Leste",
  "East Timor": "Timor-Leste",
  "Papua New Guinea": "Papua New Guinea",
  "Solomon Islands": "Solomon Is.",
  "New Caledonia": "New Caledonia",
  Vanuatu: "Vanuatu",
  Fiji: "Fiji",
  "French Polynesia": "Fr. Polynesia",
  "Falkland Islands": "Falkland Is.",
  "Falkland Islands (Islas Malvinas)": "Falkland Is.",
  "French Southern Territories": "Fr. S. Antarctic Lands",
  "Hong Kong": "Hong Kong",
  Macau: "Macau",
  Taiwan: "Taiwan",
  "Puerto Rico": "Puerto Rico",
  "U.S. Virgin Islands": "U.S. Virgin Is.",
  "British Virgin Islands": "British Virgin Is.",
  "Cayman Islands": "Cayman Is.",
  "Turks & Caicos Islands": "Turks and Caicos Is.",
  "Turks and Caicos Islands": "Turks and Caicos Is.",
  "St. Martin": "St-Martin",
  "Sint Maarten": "Sint Maarten",
  Curaçao: "Curaçao",
  Aruba: "Aruba",
  Greenland: "Greenland",
  Iceland: "Iceland",
  "Faroe Islands": "Faeroe Is.",
  "Svalbard & Jan Mayen": "Svalbard",
  "Åland Islands": "Aland",
  "Isle of Man": "Isle of Man",
  Jersey: "Jersey",
  Guernsey: "Guernsey",
  Gibraltar: "Gibraltar",
  Andorra: "Andorra",
  Monaco: "Monaco",
  "San Marino": "San Marino",
  "Vatican City": "Vatican",
  Liechtenstein: "Liechtenstein",
  Luxembourg: "Luxembourg",
  Malta: "Malta",
  Cyprus: "Cyprus",
  "Northern Cyprus": "N. Cyprus",
  Palestine: "Palestine",
  "Palestinian Territories": "Palestine",
  Somaliland: "Somaliland",
  Guam: "Guam",
  "American Samoa": "American Samoa",
  "Northern Mariana Islands": "N. Mariana Is.",
};

/**
 * Normalizes a country name to match the TopoJSON country names.
 *
 * @param {string} name - The country name to normalize
 * @returns {string|null} The normalized country name or null if input is falsy
 */
const normalizeCountryName = (name) => {
  if (!name) return null;
  return COUNTRY_NAME_MAPPING[name] || name;
};

/**
 * Gets the TopoJSON country name for an analytics country name.
 *
 * @param {string} analyticsCountryName - The country name from analytics data
 * @returns {string|null} The corresponding TopoJSON country name
 */
const getTopoJSONCountryName = (analyticsCountryName) => {
  return normalizeCountryName(analyticsCountryName);
};

export { COUNTRY_NAME_MAPPING, normalizeCountryName, getTopoJSONCountryName };
