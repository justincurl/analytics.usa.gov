import React, { useRef, useEffect, useState } from "react";
import PropTypes from "prop-types";
import * as d3 from "d3-7";

import DataLoader from "../../lib/data_loader";
import Tooltip from "../tooltip/Tooltip";
import FilterSelect from "../select/FilterSelect";

const US_STATES_GEOJSON_URL =
  "https://cdn.jsdelivr.net/npm/us-atlas@3/states-10m.json";

const MAJOR_US_CITIES = {
  "New York": { lat: 40.7128, lon: -74.006 },
  "Los Angeles": { lat: 34.0522, lon: -118.2437 },
  Chicago: { lat: 41.8781, lon: -87.6298 },
  Houston: { lat: 29.7604, lon: -95.3698 },
  Phoenix: { lat: 33.4484, lon: -112.074 },
  Philadelphia: { lat: 39.9526, lon: -75.1652 },
  "San Antonio": { lat: 29.4241, lon: -98.4936 },
  "San Diego": { lat: 32.7157, lon: -117.1611 },
  Dallas: { lat: 32.7767, lon: -96.797 },
  "San Jose": { lat: 37.3382, lon: -121.8863 },
  Austin: { lat: 30.2672, lon: -97.7431 },
  Jacksonville: { lat: 30.3322, lon: -81.6557 },
  "Fort Worth": { lat: 32.7555, lon: -97.3308 },
  Columbus: { lat: 39.9612, lon: -82.9988 },
  Charlotte: { lat: 35.2271, lon: -80.8431 },
  "San Francisco": { lat: 37.7749, lon: -122.4194 },
  Indianapolis: { lat: 39.7684, lon: -86.1581 },
  Seattle: { lat: 47.6062, lon: -122.3321 },
  Denver: { lat: 39.7392, lon: -104.9903 },
  Washington: { lat: 38.9072, lon: -77.0369 },
  Boston: { lat: 42.3601, lon: -71.0589 },
  "El Paso": { lat: 31.7619, lon: -106.485 },
  Nashville: { lat: 36.1627, lon: -86.7816 },
  Detroit: { lat: 42.3314, lon: -83.0458 },
  "Oklahoma City": { lat: 35.4676, lon: -97.5164 },
  Portland: { lat: 45.5152, lon: -122.6784 },
  "Las Vegas": { lat: 36.1699, lon: -115.1398 },
  Memphis: { lat: 35.1495, lon: -90.049 },
  Louisville: { lat: 38.2527, lon: -85.7585 },
  Baltimore: { lat: 39.2904, lon: -76.6122 },
  Milwaukee: { lat: 43.0389, lon: -87.9065 },
  Albuquerque: { lat: 35.0844, lon: -106.6504 },
  Tucson: { lat: 32.2226, lon: -110.9747 },
  Fresno: { lat: 36.7378, lon: -119.7871 },
  Sacramento: { lat: 38.5816, lon: -121.4944 },
  "Kansas City": { lat: 39.0997, lon: -94.5786 },
  Mesa: { lat: 33.4152, lon: -111.8315 },
  Atlanta: { lat: 33.749, lon: -84.388 },
  Omaha: { lat: 41.2565, lon: -95.9345 },
  "Colorado Springs": { lat: 38.8339, lon: -104.8214 },
  Raleigh: { lat: 35.7796, lon: -78.6382 },
  Miami: { lat: 25.7617, lon: -80.1918 },
  "Long Beach": { lat: 33.7701, lon: -118.1937 },
  "Virginia Beach": { lat: 36.8529, lon: -75.978 },
  Oakland: { lat: 37.8044, lon: -122.2712 },
  Minneapolis: { lat: 44.9778, lon: -93.265 },
  Tulsa: { lat: 36.154, lon: -95.9928 },
  Tampa: { lat: 27.9506, lon: -82.4572 },
  Arlington: { lat: 32.7357, lon: -97.1081 },
  "New Orleans": { lat: 29.9511, lon: -90.0715 },
  Wichita: { lat: 37.6872, lon: -97.3301 },
  Cleveland: { lat: 41.4993, lon: -81.6944 },
  Bakersfield: { lat: 35.3733, lon: -119.0187 },
  Aurora: { lat: 39.7294, lon: -104.8319 },
  Anaheim: { lat: 33.8366, lon: -117.9143 },
  Honolulu: { lat: 21.3069, lon: -157.8583 },
  "Santa Ana": { lat: 33.7455, lon: -117.8677 },
  Riverside: { lat: 33.9806, lon: -117.3755 },
  "Corpus Christi": { lat: 27.8006, lon: -97.3964 },
  Lexington: { lat: 38.0406, lon: -84.5037 },
  Stockton: { lat: 37.9577, lon: -121.2908 },
  Henderson: { lat: 36.0395, lon: -114.9817 },
  "Saint Paul": { lat: 44.9537, lon: -93.09 },
  "St. Louis": { lat: 38.627, lon: -90.1994 },
  Cincinnati: { lat: 39.1031, lon: -84.512 },
  Pittsburgh: { lat: 40.4406, lon: -79.9959 },
  Greensboro: { lat: 36.0726, lon: -79.792 },
  Anchorage: { lat: 61.2181, lon: -149.9003 },
  Plano: { lat: 33.0198, lon: -96.6989 },
  Lincoln: { lat: 40.8258, lon: -96.6852 },
  Orlando: { lat: 28.5383, lon: -81.3792 },
  Irvine: { lat: 33.6846, lon: -117.8265 },
  Newark: { lat: 40.7357, lon: -74.1724 },
  Toledo: { lat: 41.6528, lon: -83.5379 },
  Durham: { lat: 35.994, lon: -78.8986 },
  "Chula Vista": { lat: 32.6401, lon: -117.0842 },
  "Fort Wayne": { lat: 41.0793, lon: -85.1394 },
  "Jersey City": { lat: 40.7178, lon: -74.0431 },
  "St. Petersburg": { lat: 27.7676, lon: -82.6403 },
  Laredo: { lat: 27.5306, lon: -99.4803 },
  Madison: { lat: 43.0731, lon: -89.4012 },
  Chandler: { lat: 33.3062, lon: -111.8413 },
  Buffalo: { lat: 42.8864, lon: -78.8784 },
  Lubbock: { lat: 33.5779, lon: -101.8552 },
  Scottsdale: { lat: 33.4942, lon: -111.9261 },
  Reno: { lat: 39.5296, lon: -119.8138 },
  Glendale: { lat: 33.5387, lon: -112.1859 },
  Gilbert: { lat: 33.3528, lon: -111.789 },
  "Winston-Salem": { lat: 36.0999, lon: -80.2442 },
  "North Las Vegas": { lat: 36.1989, lon: -115.1175 },
  Norfolk: { lat: 36.8508, lon: -76.2859 },
  Chesapeake: { lat: 36.7682, lon: -76.2875 },
  Garland: { lat: 32.9126, lon: -96.6389 },
  Irving: { lat: 32.814, lon: -96.9489 },
  Hialeah: { lat: 25.8576, lon: -80.2781 },
  Fremont: { lat: 37.5485, lon: -121.9886 },
  Boise: { lat: 43.615, lon: -116.2023 },
  Richmond: { lat: 37.5407, lon: -77.436 },
  "Baton Rouge": { lat: 30.4515, lon: -91.1871 },
  Spokane: { lat: 47.6588, lon: -117.426 },
  "Des Moines": { lat: 41.5868, lon: -93.625 },
  Tacoma: { lat: 47.2529, lon: -122.4443 },
  "San Bernardino": { lat: 34.1083, lon: -117.2898 },
  Modesto: { lat: 37.6391, lon: -120.9969 },
  Fontana: { lat: 34.0922, lon: -117.435 },
  "Santa Clarita": { lat: 34.3917, lon: -118.5426 },
  Birmingham: { lat: 33.5207, lon: -86.8025 },
  Oxnard: { lat: 34.1975, lon: -119.1771 },
  Fayetteville: { lat: 36.0626, lon: -94.1574 },
  "Moreno Valley": { lat: 33.9425, lon: -117.2297 },
  Rochester: { lat: 43.1566, lon: -77.6088 },
  Huntington: { lat: 33.6603, lon: -117.9992 },
  "Salt Lake City": { lat: 40.7608, lon: -111.891 },
  "Grand Rapids": { lat: 42.9634, lon: -85.6681 },
  Amarillo: { lat: 35.222, lon: -101.8313 },
  Yonkers: { lat: 40.9312, lon: -73.8987 },
  Montgomery: { lat: 32.3668, lon: -86.3 },
  Akron: { lat: 41.0814, lon: -81.519 },
  "Little Rock": { lat: 34.7465, lon: -92.2896 },
  Huntsville: { lat: 34.7304, lon: -86.5861 },
  Augusta: { lat: 33.4735, lon: -82.0105 },
  "Port St. Lucie": { lat: 27.2939, lon: -80.3503 },
  "Grand Prairie": { lat: 32.746, lon: -96.9978 },
  Tallahassee: { lat: 30.4383, lon: -84.2807 },
  Overland: { lat: 38.9822, lon: -94.6708 },
  Tempe: { lat: 33.4255, lon: -111.94 },
  McKinney: { lat: 33.1972, lon: -96.6397 },
  Mobile: { lat: 30.6954, lon: -88.0399 },
  "Cape Coral": { lat: 26.5629, lon: -81.9495 },
  Shreveport: { lat: 32.5252, lon: -93.7502 },
  Frisco: { lat: 33.1507, lon: -96.8236 },
  Knoxville: { lat: 35.9606, lon: -83.9207 },
  Worcester: { lat: 42.2626, lon: -71.8023 },
  Brownsville: { lat: 25.9017, lon: -97.4975 },
  Vancouver: { lat: 45.6387, lon: -122.6615 },
  "Fort Lauderdale": { lat: 26.1224, lon: -80.1373 },
  "Sioux Falls": { lat: 43.5446, lon: -96.7311 },
  Ontario: { lat: 34.0633, lon: -117.6509 },
  Chattanooga: { lat: 35.0456, lon: -85.3097 },
  Providence: { lat: 41.824, lon: -71.4128 },
  Newport: { lat: 33.6189, lon: -117.9298 },
  Rancho: { lat: 34.1064, lon: -117.5931 },
  "Santa Rosa": { lat: 38.4405, lon: -122.7144 },
  Peoria: { lat: 33.5806, lon: -112.2374 },
  Oceanside: { lat: 33.1959, lon: -117.3795 },
  Elk: { lat: 38.4088, lon: -121.3716 },
  Salem: { lat: 44.9429, lon: -123.0351 },
  Pembroke: { lat: 26.0128, lon: -80.3137 },
  Eugene: { lat: 44.0521, lon: -123.0868 },
  Garden: { lat: 33.8753, lon: -118.309 },
  Cary: { lat: 35.7915, lon: -78.7811 },
  "Fort Collins": { lat: 40.5853, lon: -105.0844 },
  Corona: { lat: 33.8753, lon: -117.5664 },
  Springfield: { lat: 37.2153, lon: -93.2982 },
  Jackson: { lat: 32.2988, lon: -90.1848 },
  Alexandria: { lat: 38.8048, lon: -77.0469 },
  Hayward: { lat: 37.6688, lon: -122.0808 },
  Lancaster: { lat: 34.6868, lon: -118.1542 },
  Salinas: { lat: 36.6777, lon: -121.6555 },
  Palmdale: { lat: 34.5794, lon: -118.1165 },
  Hollywood: { lat: 26.0112, lon: -80.1495 },
  Macon: { lat: 32.8407, lon: -83.6324 },
  Sunnyvale: { lat: 37.3688, lon: -122.0363 },
  Pomona: { lat: 34.0551, lon: -117.7523 },
  Killeen: { lat: 31.1171, lon: -97.7278 },
  Escondido: { lat: 33.1192, lon: -117.0864 },
  Pasadena: { lat: 34.1478, lon: -118.1445 },
  Naperville: { lat: 41.7508, lon: -88.1535 },
  Bellevue: { lat: 47.6101, lon: -122.2015 },
  Joliet: { lat: 41.525, lon: -88.0817 },
  Murfreesboro: { lat: 35.8456, lon: -86.3903 },
  Midland: { lat: 31.9973, lon: -102.0779 },
  Rockford: { lat: 42.2711, lon: -89.094 },
  Paterson: { lat: 40.9168, lon: -74.1718 },
  Savannah: { lat: 32.0809, lon: -81.0912 },
  Bridgeport: { lat: 41.1865, lon: -73.1952 },
  Torrance: { lat: 33.8358, lon: -118.3406 },
  McAllen: { lat: 26.2034, lon: -98.23 },
  Syracuse: { lat: 43.0481, lon: -76.1474 },
  Surprise: { lat: 33.6292, lon: -112.3679 },
  Denton: { lat: 33.2148, lon: -97.1331 },
  Roseville: { lat: 38.7521, lon: -121.288 },
  Thornton: { lat: 39.868, lon: -104.9719 },
  Miramar: { lat: 25.9873, lon: -80.2323 },
  Mesquite: { lat: 32.7668, lon: -96.5992 },
  Olathe: { lat: 38.8814, lon: -94.8191 },
  Dayton: { lat: 39.7589, lon: -84.1916 },
  Carrollton: { lat: 32.9537, lon: -96.8903 },
  Waco: { lat: 31.5493, lon: -97.1467 },
  Orange: { lat: 33.7879, lon: -117.8531 },
  Fullerton: { lat: 33.8703, lon: -117.9242 },
  Charleston: { lat: 32.7765, lon: -79.9311 },
  "West Valley City": { lat: 40.6916, lon: -112.0011 },
  Visalia: { lat: 36.3302, lon: -119.2921 },
  Hampton: { lat: 37.0299, lon: -76.3452 },
  Gainesville: { lat: 29.6516, lon: -82.3248 },
  Warren: { lat: 42.5145, lon: -83.0147 },
  Clarksville: { lat: 36.5298, lon: -87.3595 },
  Lakewood: { lat: 39.7047, lon: -105.0814 },
  Allentown: { lat: 40.6084, lon: -75.4902 },
  "New Haven": { lat: 41.3083, lon: -72.9279 },
  Sterling: { lat: 39.0062, lon: -77.4286 },
  Stamford: { lat: 41.0534, lon: -73.5387 },
  Hartford: { lat: 41.7658, lon: -72.6734 },
  Concord: { lat: 37.978, lon: -122.0311 },
  Roswell: { lat: 34.0232, lon: -84.3616 },
  Coral: { lat: 26.2712, lon: -80.2706 },
  Cedar: { lat: 41.9779, lon: -91.6656 },
  "College Station": { lat: 30.628, lon: -96.3344 },
  Fairfield: { lat: 38.2494, lon: -122.04 },
  "Palm Bay": { lat: 28.0345, lon: -80.5887 },
  Richardson: { lat: 32.9483, lon: -96.7299 },
  Westminster: { lat: 39.8367, lon: -105.0372 },
  Clearwater: { lat: 27.9659, lon: -82.8001 },
  Carlsbad: { lat: 33.1581, lon: -117.3506 },
  "Costa Mesa": { lat: 33.6412, lon: -117.9187 },
  "Miami Gardens": { lat: 25.9421, lon: -80.2456 },
  Temecula: { lat: 33.4936, lon: -117.1484 },
  "West Jordan": { lat: 40.6097, lon: -111.9391 },
  Victorville: { lat: 34.5362, lon: -117.2928 },
  Fargo: { lat: 46.8772, lon: -96.7898 },
  "El Monte": { lat: 34.0686, lon: -118.0276 },
  Downey: { lat: 33.9401, lon: -118.1332 },
  Arvada: { lat: 39.8028, lon: -105.0875 },
  Provo: { lat: 40.2338, lon: -111.6585 },
  Lowell: { lat: 42.6334, lon: -71.3162 },
  Elgin: { lat: 42.0354, lon: -88.2826 },
  Waterbury: { lat: 41.5582, lon: -73.0515 },
  Gresham: { lat: 45.4983, lon: -122.4313 },
  Murrieta: { lat: 33.5539, lon: -117.2139 },
  Lewisville: { lat: 33.0462, lon: -96.994 },
  "Las Cruces": { lat: 32.3199, lon: -106.7637 },
  Lansing: { lat: 42.7325, lon: -84.5555 },
  Beaumont: { lat: 30.0802, lon: -94.1266 },
  Odessa: { lat: 31.8457, lon: -102.3676 },
  Pueblo: { lat: 38.2545, lon: -104.6091 },
  Inglewood: { lat: 33.9617, lon: -118.3531 },
  "Santa Maria": { lat: 34.953, lon: -120.4357 },
  Ashburn: { lat: 39.0438, lon: -77.4874 },
  Reston: { lat: 38.9586, lon: -77.357 },
  Bethesda: { lat: 38.9847, lon: -77.0947 },
  Englewood: { lat: 39.6478, lon: -104.9878 },
  Woodlawn: { lat: 39.3229, lon: -76.7283 },
  Manassas: { lat: 38.7509, lon: -77.4753 },
  Boardman: { lat: 41.0242, lon: -80.6629 },
  "Aquia Harbour": { lat: 38.4643, lon: -77.3886 },
  "Camp Hill": { lat: 40.2398, lon: -76.9197 },
  Boydton: { lat: 36.6676, lon: -78.3875 },
  Darnestown: { lat: 39.1037, lon: -77.2914 },
  Chantilly: { lat: 38.8943, lon: -77.4311 },
  "Fort Meade": { lat: 39.1087, lon: -76.7433 },
  Germantown: { lat: 39.1732, lon: -77.2717 },
  "Suitland-Silver Hill": { lat: 38.8487, lon: -76.9241 },
  Doral: { lat: 25.8195, lon: -80.3553 },
  "North Charleston": { lat: 32.8546, lon: -79.9748 },
  Bothell: { lat: 47.7623, lon: -122.2054 },
  Berkeley: { lat: 37.8716, lon: -122.2727 },
  Allen: { lat: 33.1032, lon: -96.6706 },
  Tysons: { lat: 38.9187, lon: -77.2311 },
  "Fort Belvoir": { lat: 38.7118, lon: -77.1453 },
  "Fort Carson": { lat: 38.7374, lon: -104.7879 },
  Deerfield: { lat: 42.1711, lon: -87.8445 },
  "Egg Harbor Township": { lat: 39.3851, lon: -74.6107 },
  Frederick: { lat: 39.4143, lon: -77.4105 },
  Merrifield: { lat: 38.8743, lon: -77.2286 },
  Largo: { lat: 27.9095, lon: -82.7873 },
  Greenbelt: { lat: 38.9954, lon: -76.8897 },
  "Silver Spring": { lat: 38.9907, lon: -77.0261 },
  "Moses Lake": { lat: 47.1301, lon: -119.2781 },
  "San Juan": { lat: 18.4655, lon: -66.1057 },
};

/**
 * Retrieves the top cities report from the passed data URL and creates a
 * map visualization for the count of users visiting sites for the current
 * agency from each city.
 *
 * @param {object} props the properties for the component
 * @param {string} props.dataHrefBase the URL of the base location of the data
 * to be downloaded including the agency path. In production this is proxied and
 * redirected to the S3 bucket URL.
 * @param {number} props.refreshSeconds the number of seconds to wait before
 * refreshing chart data.
 * @returns {import('react').ReactElement} The rendered element
 */
function CitiesMap({ dataHrefBase, refreshSeconds }) {
  const reportFilters = [
    ["30 Minutes", "top-cities-realtime"],
    ["Last 7 Days", "top-cities-7-days"],
    ["Last 30 Days", "top-cities-30-days"],
    ["Last 90 Days", "top-cities-90-days"],
    ["Current Calendar Year", "top-cities-current-year"],
    ["Current Fiscal Year", "top-cities-current-fiscal-year"],
    ["Previous Calendar Year", "top-cities-previous-year"],
    ["Previous Fiscal Year", "top-cities-previous-fiscal-year"],
  ];
  const [currentFilter, setCurrentFilter] = useState(reportFilters[0]);
  const [refreshInterval, setRefreshInterval] = useState(null);
  const [isRealtime, setIsRealtime] = useState(true);
  const [usGeoData, setUsGeoData] = useState(null);
  const [cityData, setCityData] = useState(null);
  const mapRef = useRef(null);

  useEffect(() => {
    async function loadUSGeoData() {
      try {
        const response = await fetch(US_STATES_GEOJSON_URL);
        const topoData = await response.json();
        const topojson = await import(
          "https://cdn.skypack.dev/topojson-client"
        );
        const states = topojson.feature(topoData, topoData.objects.states);
        const nation = topojson.feature(topoData, topoData.objects.nation);
        setUsGeoData({ states, nation });
      } catch (e) {
        console.error("Failed to load US geo data:", e);
      }
    }
    loadUSGeoData();
  }, []);

  useEffect(() => {
    const initChart = async () => {
      if (currentFilter) {
        await loadCityData();

        if (refreshInterval) {
          clearInterval(refreshInterval);
        }

        if (isRealtime) {
          setRefreshInterval(
            setInterval(() => {
              loadCityData();
            }, refreshSeconds * 1000),
          );
        }
      }
    };
    initChart().catch(console.error);
  }, [currentFilter, isRealtime]);

  useEffect(() => {
    if (usGeoData && cityData && mapRef.current) {
      renderMap();
    }
  }, [usGeoData, cityData]);

  async function loadCityData() {
    let data;

    try {
      data = await DataLoader.loadJSON(
        `${dataHrefBase}/${currentFilter[1]}.json`,
      );
    } catch (e) {
      data = { data: [], totals: {} };
    }

    setCityData(data);
  }

  function renderMap() {
    const container = mapRef.current;
    if (!container || !usGeoData || !cityData) return;

    d3.select(container).selectAll("*").remove();

    const width = container.clientWidth || 600;
    const height = Math.min(width * 0.6, 400);

    const svg = d3
      .select(container)
      .append("svg")
      .attr("width", width)
      .attr("height", height)
      .attr("viewBox", `0 0 ${width} ${height}`)
      .attr("preserveAspectRatio", "xMidYMid meet");

    const projection = d3
      .geoAlbersUsa()
      .scale(width * 1.1)
      .translate([width / 2, height / 2]);

    const path = d3.geoPath().projection(projection);

    svg
      .append("g")
      .selectAll("path")
      .data(usGeoData.states.features)
      .enter()
      .append("path")
      .attr("d", path)
      .attr("fill", "#e8e8e8")
      .attr("stroke", "#fff")
      .attr("stroke-width", 0.5);

    const usersKey =
      cityData.data[0] && cityData.data[0]["activeUsers"] !== undefined
        ? "activeUsers"
        : "totalUsers";

    const citiesWithCoords = cityData.data
      .filter((d) => {
        const cityName = d.city;
        return MAJOR_US_CITIES[cityName] !== undefined;
      })
      .map((d) => {
        const coords = MAJOR_US_CITIES[d.city];
        const projected = projection([coords.lon, coords.lat]);
        return {
          ...d,
          coords: coords,
          projected: projected,
          value: parseInt(d[usersKey], 10),
        };
      })
      .filter((d) => d.projected !== null)
      .slice(0, 50);

    const maxValue = d3.max(citiesWithCoords, (d) => d.value) || 1;

    const radiusScale = d3.scaleSqrt().domain([0, maxValue]).range([3, 25]);

    const colorScale = d3
      .scaleSequentialLog()
      .domain([1, maxValue])
      .interpolator(d3.interpolateBlues);

    svg
      .append("g")
      .selectAll("circle")
      .data(citiesWithCoords)
      .enter()
      .append("circle")
      .attr("cx", (d) => d.projected[0])
      .attr("cy", (d) => d.projected[1])
      .attr("r", (d) => radiusScale(d.value))
      .attr("fill", (d) => colorScale(d.value))
      .attr("fill-opacity", 0.7)
      .attr("stroke", "#fff")
      .attr("stroke-width", 1)
      .append("title")
      .text((d) => `${d.city}: ${d.value.toLocaleString()} users`);

    const legendWidth = 150;
    const legendX = width - legendWidth - 20;
    const legendY = height - 60;

    const legendData = [
      { label: "Low", value: 1 },
      { label: "Medium", value: maxValue / 2 },
      { label: "High", value: maxValue },
    ];

    const legendGroup = svg
      .append("g")
      .attr("transform", `translate(${legendX}, ${legendY})`);

    legendGroup
      .selectAll("circle")
      .data(legendData)
      .enter()
      .append("circle")
      .attr("cx", (d, i) => i * 50)
      .attr("cy", 0)
      .attr("r", (d) => radiusScale(d.value))
      .attr("fill", (d) => colorScale(d.value))
      .attr("fill-opacity", 0.7)
      .attr("stroke", "#fff")
      .attr("stroke-width", 1);

    legendGroup
      .selectAll("text")
      .data(legendData)
      .enter()
      .append("text")
      .attr("x", (d, i) => i * 50)
      .attr("y", 35)
      .attr("text-anchor", "middle")
      .style("font-size", "10px")
      .text((d) => d.label);
  }

  async function filterChangeHandler(fileName) {
    if (!fileName) return;

    const selectedFilter = reportFilters.find((reportFilter) => {
      return reportFilter[1] == fileName;
    });

    await setIsRealtime(selectedFilter == reportFilters[0]);
    await setCurrentFilter(selectedFilter);
  }

  return (
    <div className="padding-0">
      <div className="grid-row">
        <div className="chart__title display-flex card:grid-col-12 mobile-lg:grid-col-auto card:flex-justify-center mobile-lg:flex-justify-start card:padding-bottom-105 mobile-lg:padding-bottom-0 padding-right-1">
          <a
            href={`${dataHrefBase}/${currentFilter[1]}.csv`}
            aria-label={`${currentFilter[1]}.csv`}
          >
            <svg
              className="usa-icon margin-bottom-neg-05 margin-left-05"
              aria-hidden="true"
              focusable="false"
              role="img"
            >
              <use xlinkHref="/assets/uswds/img/sprite.svg#file_present"></use>
            </svg>
          </a>
          <a href="/definitions#dimension_city">
            <Tooltip
              position="top"
              content="The city from which user activity originates. Location data may be affected by a user's VPN usage."
            >
              Cities Map
            </Tooltip>
          </a>
        </div>
        <div className="card:grid-col-12 mobile-lg:grid-col-fill">
          <div className="display-flex card:flex-justify-center mobile-lg:flex-justify-end">
            <FilterSelect
              filters={reportFilters}
              defaultFilterValue={reportFilters[0][1] || ""}
              onChange={filterChangeHandler}
              name={"cities map time filter"}
              className="maxw-full text--overflow-ellipsis"
            />
          </div>
        </div>
      </div>
      <figure id="chart_cities_map" ref={mapRef} className="margin-top-2">
        {!usGeoData && (
          <div className="text-center padding-2">Loading map...</div>
        )}
      </figure>
    </div>
  );
}

CitiesMap.propTypes = {
  dataHrefBase: PropTypes.string.isRequired,
  refreshSeconds: PropTypes.number.isRequired,
};

export default CitiesMap;
