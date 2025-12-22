import React, { useRef, useEffect, useState } from "react";
import PropTypes from "prop-types";
import * as d3 from "d3-7";

import DataLoader from "../../lib/data_loader";
import Tooltip from "../tooltip/Tooltip";
import FilterSelect from "../select/FilterSelect";

const WORLD_GEOJSON_URL =
  "https://cdn.jsdelivr.net/npm/world-atlas@2/countries-110m.json";

/**
 * Retrieves the top countries report from the passed data URL and creates a
 * choropleth map visualization for the count of users visiting sites for the
 * current agency from each country.
 *
 * @param {object} props the properties for the component
 * @param {string} props.dataHrefBase the URL of the base location of the data
 * to be downloaded including the agency path. In production this is proxied and
 * redirected to the S3 bucket URL.
 * @param {number} props.refreshSeconds the number of seconds to wait before
 * refreshing chart data.
 * @returns {import('react').ReactElement} The rendered element
 */
function CountriesMap({ dataHrefBase, refreshSeconds }) {
  const reportFilters = [
    ["30 Minutes", "top-countries-realtime"],
    ["Last 7 Days", "top-countries-7-days"],
    ["Last 30 Days", "top-countries-30-days"],
    ["Last 90 Days", "top-countries-90-days"],
    ["Current Calendar Year", "top-countries-current-year"],
    ["Current Fiscal Year", "top-countries-current-fiscal-year"],
    ["Previous Calendar Year", "top-countries-previous-year"],
    ["Previous Fiscal Year", "top-countries-previous-fiscal-year"],
  ];
  const [currentFilter, setCurrentFilter] = useState(reportFilters[0]);
  const [refreshInterval, setRefreshInterval] = useState(null);
  const [isRealtime, setIsRealtime] = useState(true);
  const [worldGeoData, setWorldGeoData] = useState(null);
  const [countryData, setCountryData] = useState(null);
  const mapRef = useRef(null);

  useEffect(() => {
    async function loadWorldGeoData() {
      try {
        const response = await fetch(WORLD_GEOJSON_URL);
        const topoData = await response.json();
        const topojson = await import(
          "https://cdn.skypack.dev/topojson-client"
        );
        const countries = topojson.feature(
          topoData,
          topoData.objects.countries,
        );
        setWorldGeoData(countries);
      } catch (e) {
        console.error("Failed to load world geo data:", e);
      }
    }
    loadWorldGeoData();
  }, []);

  useEffect(() => {
    const initChart = async () => {
      if (currentFilter) {
        await loadCountryData();

        if (refreshInterval) {
          clearInterval(refreshInterval);
        }

        if (isRealtime) {
          setRefreshInterval(
            setInterval(() => {
              loadCountryData();
            }, refreshSeconds * 1000),
          );
        }
      }
    };
    initChart().catch(console.error);
  }, [currentFilter, isRealtime]);

  useEffect(() => {
    if (worldGeoData && countryData && mapRef.current) {
      renderMap();
    }
  }, [worldGeoData, countryData]);

  async function loadCountryData() {
    let data;

    try {
      data = await DataLoader.loadJSON(
        `${dataHrefBase}/${currentFilter[1]}.json`,
      );
    } catch (e) {
      data = { data: [], totals: {} };
    }

    setCountryData(data);
  }

  function renderMap() {
    const container = mapRef.current;
    if (!container || !worldGeoData || !countryData) return;

    d3.select(container).selectAll("*").remove();

    const width = container.clientWidth || 600;
    const height = Math.min(width * 0.5, 400);

    const svg = d3
      .select(container)
      .append("svg")
      .attr("width", width)
      .attr("height", height)
      .attr("viewBox", `0 0 ${width} ${height}`)
      .attr("preserveAspectRatio", "xMidYMid meet");

    const projection = d3
      .geoNaturalEarth1()
      .scale(width / 5.5)
      .translate([width / 2, height / 2]);

    const path = d3.geoPath().projection(projection);

    const countryNameMap = createCountryNameMap();
    const dataByCountry = {};
    const usersKey =
      countryData.data[0] && countryData.data[0]["activeUsers"] !== undefined
        ? "activeUsers"
        : "totalUsers";

    countryData.data.forEach((d) => {
      if (d.country) {
        const normalizedName = normalizeCountryName(d.country);
        dataByCountry[normalizedName] = parseInt(d[usersKey], 10);
      }
    });

    const values = Object.values(dataByCountry).filter((v) => v > 0);
    const maxValue = d3.max(values) || 1;

    const colorScale = d3
      .scaleSequentialLog()
      .domain([1, maxValue])
      .interpolator(d3.interpolateBlues);

    svg
      .append("g")
      .selectAll("path")
      .data(worldGeoData.features)
      .enter()
      .append("path")
      .attr("d", path)
      .attr("fill", (d) => {
        const countryName = d.properties.name;
        const normalizedName = normalizeCountryName(countryName);
        const mappedName = countryNameMap[normalizedName] || normalizedName;
        const value =
          dataByCountry[mappedName] || dataByCountry[normalizedName];
        if (value && value > 0) {
          return colorScale(value);
        }
        return "#e0e0e0";
      })
      .attr("stroke", "#fff")
      .attr("stroke-width", 0.5)
      .append("title")
      .text((d) => {
        const countryName = d.properties.name;
        const normalizedName = normalizeCountryName(countryName);
        const mappedName = countryNameMap[normalizedName] || normalizedName;
        const value =
          dataByCountry[mappedName] || dataByCountry[normalizedName];
        return `${countryName}: ${value ? value.toLocaleString() : 0} users`;
      });

    const legendWidth = 200;
    const legendHeight = 10;
    const legendX = width - legendWidth - 20;
    const legendY = height - 30;

    const legendScale = d3
      .scaleLog()
      .domain([1, maxValue])
      .range([0, legendWidth]);

    const legendAxis = d3
      .axisBottom(legendScale)
      .ticks(3)
      .tickFormat(d3.format(".2s"));

    const defs = svg.append("defs");
    const linearGradient = defs
      .append("linearGradient")
      .attr("id", "countries-legend-gradient");

    linearGradient
      .selectAll("stop")
      .data(
        d3.range(0, 1.01, 0.1).map((t) => ({
          offset: `${t * 100}%`,
          color: colorScale(Math.pow(maxValue, t)),
        })),
      )
      .enter()
      .append("stop")
      .attr("offset", (d) => d.offset)
      .attr("stop-color", (d) => d.color);

    svg
      .append("rect")
      .attr("x", legendX)
      .attr("y", legendY)
      .attr("width", legendWidth)
      .attr("height", legendHeight)
      .style("fill", "url(#countries-legend-gradient)");

    svg
      .append("g")
      .attr("transform", `translate(${legendX}, ${legendY + legendHeight})`)
      .call(legendAxis)
      .selectAll("text")
      .style("font-size", "10px");
  }

  function normalizeCountryName(name) {
    if (!name) return "";
    return name
      .toLowerCase()
      .replace(/[^a-z0-9]/g, "")
      .trim();
  }

  function createCountryNameMap() {
    return {
      unitedstatesofamerica: "unitedstates",
      usa: "unitedstates",
      us: "unitedstates",
      uk: "unitedkingdom",
      greatbritain: "unitedkingdom",
      russia: "russia",
      russianfederation: "russia",
      southkorea: "southkorea",
      republicofkorea: "southkorea",
      korea: "southkorea",
      northkorea: "northkorea",
      democraticpeoplesrepublicofkorea: "northkorea",
      china: "china",
      peoplesrepublicofchina: "china",
      taiwan: "taiwan",
      republicofchina: "taiwan",
      vietnam: "vietnam",
      "viet nam": "vietnam",
      czechrepublic: "czechia",
      czech: "czechia",
      turkey: "trkiye",
      turkiye: "trkiye",
      uae: "unitedarabemirates",
      congokinshasa: "congokinshasa",
      democraticrepublicofthecongo: "congokinshasa",
      drc: "congokinshasa",
      congobrazzaville: "congobrazzaville",
      republicofthecongo: "congobrazzaville",
      ivorycoast: "ctedivoire",
      cotedivoire: "ctedivoire",
      myanmarburma: "myanmarburma",
      myanmar: "myanmarburma",
      burma: "myanmarburma",
    };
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
          <a href="/definitions#dimension_country">
            <Tooltip
              position="top"
              content="The country from which user activity originates. Location data may be affected by a user's VPN usage."
            >
              Countries Map
            </Tooltip>
          </a>
        </div>
        <div className="card:grid-col-12 mobile-lg:grid-col-fill">
          <div className="display-flex card:flex-justify-center mobile-lg:flex-justify-end">
            <FilterSelect
              filters={reportFilters}
              defaultFilterValue={reportFilters[0][1] || ""}
              onChange={filterChangeHandler}
              name={"countries map time filter"}
              className="maxw-full text--overflow-ellipsis"
            />
          </div>
        </div>
      </div>
      <figure id="chart_countries_map" ref={mapRef} className="margin-top-2">
        {!worldGeoData && (
          <div className="text-center padding-2">Loading map...</div>
        )}
      </figure>
    </div>
  );
}

CountriesMap.propTypes = {
  dataHrefBase: PropTypes.string.isRequired,
  refreshSeconds: PropTypes.number.isRequired,
};

export default CountriesMap;
