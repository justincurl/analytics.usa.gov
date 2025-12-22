import React, { useRef, useEffect, useState } from "react";
import PropTypes from "prop-types";
import * as d3 from "d3-7";

import DataLoader from "../../lib/data_loader";
import Tooltip from "../tooltip/Tooltip";
import FilterSelect from "../select/FilterSelect";

const WORLD_GEOJSON_URL =
  "https://cdn.jsdelivr.net/npm/world-atlas@2/countries-110m.json";

const CITY_COORDINATES = {
  Ashburn: [-77.4875, 39.0438],
  Chicago: [-87.6298, 41.8781],
  "New York": [-74.006, 40.7128],
  Dallas: [-96.797, 32.7767],
  "Los Angeles": [-118.2437, 34.0522],
  Miami: [-80.1918, 25.7617],
  Atlanta: [-84.388, 33.749],
  Boston: [-71.0589, 42.3601],
  Seattle: [-122.3321, 47.6062],
  "San Jose": [-121.8863, 37.3382],
  Washington: [-77.0369, 38.9072],
  Minneapolis: [-93.265, 44.9778],
  Reston: [-77.3411, 38.9687],
  Houston: [-95.3698, 29.7604],
  Phoenix: [-112.074, 33.4484],
  Denver: [-104.9903, 39.7392],
  Philadelphia: [-75.1652, 39.9526],
  Columbus: [-82.9988, 39.9612],
  "San Antonio": [-98.4936, 29.4241],
  "San Diego": [-117.1611, 32.7157],
  Charlotte: [-80.8431, 35.2271],
  "Las Vegas": [-115.1398, 36.1699],
  Austin: [-97.7431, 30.2672],
  "San Francisco": [-122.4194, 37.7749],
  Portland: [-122.6765, 45.5231],
  Baltimore: [-76.6122, 39.2904],
  Nashville: [-86.7816, 36.1627],
  Orlando: [-81.3792, 28.5383],
  Jacksonville: [-81.6557, 30.3322],
  London: [-0.1276, 51.5074],
  Toronto: [-79.3832, 43.6532],
  "Salt Lake City": [-111.891, 40.7608],
  Indianapolis: [-86.1581, 39.7684],
  Detroit: [-83.0458, 42.3314],
  Sacramento: [-121.4944, 38.5816],
  Tampa: [-82.4572, 27.9506],
  Raleigh: [-78.6382, 35.7796],
  Bogota: [-74.0721, 4.711],
  "Sao Paulo": [-46.6333, -23.5505],
  "Mexico City": [-99.1332, 19.4326],
  Paris: [-2.3522, 48.8566],
  Berlin: [13.405, 52.52],
  Tokyo: [139.6917, 35.6895],
  Sydney: [151.2093, -33.8688],
  Mumbai: [72.8777, 19.076],
  Singapore: [103.8198, 1.3521],
  "Hong Kong": [114.1694, 22.3193],
  Dubai: [55.2708, 25.2048],
  Madrid: [-3.7038, 40.4168],
  Rome: [12.4964, 41.9028],
  Amsterdam: [4.9041, 52.3676],
  Frankfurt: [8.6821, 50.1109],
  Zurich: [8.5417, 47.3769],
  Stockholm: [18.0686, 59.3293],
  Vienna: [16.3738, 48.2082],
  Brussels: [4.3517, 50.8503],
  Dublin: [-6.2603, 53.3498],
  Seoul: [126.978, 37.5665],
  Beijing: [116.4074, 39.9042],
  Shanghai: [121.4737, 31.2304],
  Manila: [120.9842, 14.5995],
  Jakarta: [106.8456, -6.2088],
  Bangkok: [100.5018, 13.7563],
  "Kuala Lumpur": [101.6869, 3.139],
  Cairo: [31.2357, 30.0444],
  Johannesburg: [28.0473, -26.2041],
  Lagos: [3.3792, 6.5244],
  Nairobi: [36.8219, -1.2921],
  "Buenos Aires": [-58.3816, -34.6037],
  Santiago: [-70.6693, -33.4489],
  Lima: [-77.0428, -12.0464],
  Hyderabad: [78.4867, 17.385],
  Bengaluru: [77.5946, 12.9716],
  Chennai: [80.2707, 13.0827],
  Kolkata: [88.3639, 22.5726],
  Delhi: [77.1025, 28.7041],
  Lahore: [74.3587, 31.5204],
  Karachi: [67.0011, 24.8607],
  Istanbul: [28.9784, 41.0082],
  Moscow: [37.6173, 55.7558],
  "St. Petersburg": [30.3351, 59.9343],
  Warsaw: [21.0122, 52.2297],
  Prague: [14.4378, 50.0755],
  Budapest: [19.0402, 47.4979],
  Bucharest: [26.1025, 44.4268],
  Athens: [23.7275, 37.9838],
  "Tel Aviv": [34.7818, 32.0853],
  Riyadh: [46.6753, 24.7136],
  Doha: [51.531, 25.2854],
  "Kuwait City": [47.9783, 29.3759],
  Vancouver: [-123.1207, 49.2827],
  Montreal: [-73.5673, 45.5017],
  Ottawa: [-75.6972, 45.4215],
  Calgary: [-114.0719, 51.0447],
  Melbourne: [144.9631, -37.8136],
  Brisbane: [153.0251, -27.4698],
  Auckland: [174.7633, -36.8485],
  Wellington: [174.7762, -41.2865],
  "Quezon City": [121.0437, 14.6488],
  "Cebu City": [123.8854, 10.3157],
  "Santo Domingo": [-69.9312, 18.4861],
  "San Juan": [-66.1057, 18.4655],
  Honolulu: [-157.8583, 21.3069],
  Anchorage: [-149.9003, 61.2181],
};

/**
 * Retrieves the top cities report from the passed data URL and creates a
 * bubble map visualization with circles sized proportionally to the count of
 * users visiting sites for the current agency from each city.
 *
 * @param {object} props the properties for the component
 * @param {string} props.dataHrefBase the URL of the base location of the data
 * to be downloaded including the agency path. In production this is proxied and
 * redirected to the S3 bucket URL.
 * @param {number} props.refreshSeconds the number of seconds to wait before
 * refreshing chart data.
 * @returns {import('react').ReactElement} The rendered element
 */
function CityBubbleMap({ dataHrefBase, refreshSeconds }) {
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
  const [worldGeoData, setWorldGeoData] = useState(null);
  const mapRef = useRef(null);

  useEffect(() => {
    async function loadWorldData() {
      try {
        const response = await fetch(WORLD_GEOJSON_URL);
        const topoData = await response.json();
        const topojson = await import("topojson-client");
        const countries = topojson.feature(
          topoData,
          topoData.objects.countries,
        );
        setWorldGeoData(countries);
      } catch (e) {
        console.error("Failed to load world map data:", e);
      }
    }
    loadWorldData();
  }, []);

  useEffect(() => {
    const initChart = async () => {
      if (currentFilter && worldGeoData) {
        await loadDataAndBuildChart();

        if (refreshInterval) {
          clearInterval(refreshInterval);
        }

        if (isRealtime) {
          setRefreshInterval(
            setInterval(() => {
              loadDataAndBuildChart();
            }, refreshSeconds * 1000),
          );
        }
      }
    };
    initChart().catch(console.error);

    return () => {
      if (refreshInterval) {
        clearInterval(refreshInterval);
      }
    };
  }, [currentFilter, isRealtime, worldGeoData]);

  async function loadDataAndBuildChart() {
    let data;

    try {
      data = await DataLoader.loadJSON(
        `${dataHrefBase}/${currentFilter[1]}.json`,
      );
    } catch (e) {
      data = { data: [], totals: {} };
    }

    if (worldGeoData) {
      drawMap(data);
    }
  }

  function drawMap(data) {
    if (!mapRef.current || !worldGeoData) return;

    mapRef.current.innerHTML = "";

    const cityData = [];
    if (data && data.data) {
      const usersKey =
        data.data[0] && data.data[0]["activeUsers"] !== undefined
          ? "activeUsers"
          : "totalUsers";

      data.data.forEach((d) => {
        if (d.city && CITY_COORDINATES[d.city]) {
          cityData.push({
            city: d.city,
            users: parseInt(d[usersKey], 10),
            coordinates: CITY_COORDINATES[d.city],
          });
        }
      });
    }

    const width = 960;
    const height = 500;

    const svg = d3
      .select(mapRef.current)
      .append("svg")
      .attr("viewBox", `0 0 ${width} ${height}`)
      .attr("preserveAspectRatio", "xMidYMid meet")
      .attr("class", "width-full height-auto");

    const projection = d3
      .geoNaturalEarth1()
      .scale(170)
      .translate([width / 2, height / 2]);

    const path = d3.geoPath().projection(projection);

    svg
      .append("g")
      .selectAll("path")
      .data(worldGeoData.features)
      .join("path")
      .attr("d", path)
      .attr("fill", "#e8e8e8")
      .attr("stroke", "#fff")
      .attr("stroke-width", 0.5);

    const maxUsers = d3.max(cityData, (d) => d.users) || 1;

    const radiusScale = d3.scaleSqrt().domain([0, maxUsers]).range([2, 20]);

    const tooltip = d3
      .select(mapRef.current)
      .append("div")
      .attr("class", "map-tooltip")
      .style("position", "absolute")
      .style("visibility", "hidden")
      .style("background-color", "white")
      .style("border", "1px solid #ddd")
      .style("border-radius", "4px")
      .style("padding", "8px")
      .style("font-size", "12px")
      .style("pointer-events", "none")
      .style("z-index", "1000");

    svg
      .append("g")
      .selectAll("circle")
      .data(cityData.sort((a, b) => b.users - a.users))
      .join("circle")
      .attr("cx", (d) => projection(d.coordinates)[0])
      .attr("cy", (d) => projection(d.coordinates)[1])
      .attr("r", (d) => radiusScale(d.users))
      .attr("fill", "rgba(8, 48, 107, 0.6)")
      .attr("stroke", "#08306b")
      .attr("stroke-width", 1)
      .on("mouseover", function (event, d) {
        d3.select(this)
          .attr("fill", "rgba(8, 48, 107, 0.9)")
          .attr("stroke-width", 2);

        tooltip
          .style("visibility", "visible")
          .html(
            `<strong>${d.city}</strong><br/>Users: ${d.users.toLocaleString()}`,
          );
      })
      .on("mousemove", function (event) {
        tooltip
          .style("top", event.offsetY - 10 + "px")
          .style("left", event.offsetX + 10 + "px");
      })
      .on("mouseout", function () {
        d3.select(this)
          .attr("fill", "rgba(8, 48, 107, 0.6)")
          .attr("stroke-width", 1);
        tooltip.style("visibility", "hidden");
      });

    if (cityData.length > 0) {
      const legendData = [1000, 10000, 50000].filter((d) => d <= maxUsers * 2);
      if (legendData.length > 0) {
        const legendX = width - 100;
        const legendY = height - 100;

        const legend = svg
          .append("g")
          .attr("class", "legend")
          .attr("transform", `translate(${legendX}, ${legendY})`);

        legend
          .selectAll("circle")
          .data(legendData)
          .join("circle")
          .attr("cx", 0)
          .attr("cy", (d) => -radiusScale(d))
          .attr("r", (d) => radiusScale(d))
          .attr("fill", "none")
          .attr("stroke", "#08306b")
          .attr("stroke-width", 1);

        legend
          .selectAll("text")
          .data(legendData)
          .join("text")
          .attr("x", 35)
          .attr("y", (d) => -2 * radiusScale(d) + 4)
          .attr("font-size", "10px")
          .text((d) => d3.format("~s")(d));

        legend
          .append("text")
          .attr("x", 0)
          .attr("y", 20)
          .attr("text-anchor", "middle")
          .attr("font-size", "10px")
          .text("Users");
      }
    }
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
              Cities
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
      <figure
        ref={mapRef}
        className="margin-0 margin-top-2 position-relative"
      ></figure>
    </div>
  );
}

CityBubbleMap.propTypes = {
  dataHrefBase: PropTypes.string.isRequired,
  refreshSeconds: PropTypes.number.isRequired,
};

export default CityBubbleMap;
