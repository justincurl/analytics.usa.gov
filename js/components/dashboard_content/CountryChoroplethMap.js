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
function CountryChoroplethMap({ dataHrefBase, refreshSeconds }) {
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

    const countryNameMapping = {
      "United States of America": "United States",
      "Russian Federation": "Russia",
      "Korea, Republic of": "South Korea",
      "Korea, Democratic People's Republic of": "North Korea",
      "Viet Nam": "Vietnam",
      "Iran, Islamic Republic of": "Iran",
      "Syrian Arab Republic": "Syria",
      "Venezuela, Bolivarian Republic of": "Venezuela",
      "Bolivia, Plurinational State of": "Bolivia",
      "Tanzania, United Republic of": "Tanzania",
      "Côte d'Ivoire": "Côte d'Ivoire",
      "Congo, Democratic Republic of the": "Congo - Kinshasa",
      Congo: "Congo - Brazzaville",
      "Lao People's Democratic Republic": "Laos",
      "Moldova, Republic of": "Moldova",
      "North Macedonia": "North Macedonia",
      "Bosnia and Herzegovina": "Bosnia & Herzegovina",
      "Trinidad and Tobago": "Trinidad & Tobago",
      "Antigua and Barbuda": "Antigua & Barbuda",
      "Saint Kitts and Nevis": "St. Kitts & Nevis",
      "Saint Lucia": "St. Lucia",
      "Saint Vincent and the Grenadines": "St. Vincent & Grenadines",
      Türkiye: "Türkiye",
      Turkey: "Türkiye",
      "Czech Republic": "Czechia",
      Czechia: "Czechia",
      "United Kingdom of Great Britain and Northern Ireland": "United Kingdom",
      Myanmar: "Myanmar (Burma)",
    };

    const countryData = {};
    if (data && data.data) {
      const usersKey =
        data.data[0] && data.data[0]["activeUsers"] !== undefined
          ? "activeUsers"
          : "totalUsers";
      data.data.forEach((d) => {
        if (d.country) {
          countryData[d.country] = parseInt(d[usersKey], 10);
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

    const values = Object.values(countryData).filter((v) => v > 0);
    const maxValue = d3.max(values) || 1;

    const colorScale = d3
      .scaleSequentialLog()
      .domain([1, maxValue])
      .interpolator(d3.interpolateBlues);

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
      .selectAll("path")
      .data(worldGeoData.features)
      .join("path")
      .attr("d", path)
      .attr("fill", (d) => {
        const geoName = d.properties.name;
        const mappedName = countryNameMapping[geoName] || geoName;
        const value = countryData[mappedName] || countryData[geoName];
        return value ? colorScale(value) : "#f0f0f0";
      })
      .attr("stroke", "#fff")
      .attr("stroke-width", 0.5)
      .on("mouseover", function (event, d) {
        const geoName = d.properties.name;
        const mappedName = countryNameMapping[geoName] || geoName;
        const value = countryData[mappedName] || countryData[geoName] || 0;

        d3.select(this).attr("stroke", "#333").attr("stroke-width", 1.5);

        tooltip
          .style("visibility", "visible")
          .html(
            `<strong>${mappedName || geoName}</strong><br/>Users: ${value.toLocaleString()}`,
          );
      })
      .on("mousemove", function (event) {
        tooltip
          .style("top", event.offsetY - 10 + "px")
          .style("left", event.offsetX + 10 + "px");
      })
      .on("mouseout", function () {
        d3.select(this).attr("stroke", "#fff").attr("stroke-width", 0.5);
        tooltip.style("visibility", "hidden");
      });

    const legendWidth = 200;
    const legendHeight = 10;

    const legendSvg = svg
      .append("g")
      .attr(
        "transform",
        `translate(${width - legendWidth - 20}, ${height - 40})`,
      );

    const legendScale = d3
      .scaleLog()
      .domain([1, maxValue])
      .range([0, legendWidth]);

    const legendAxis = d3
      .axisBottom(legendScale)
      .ticks(5, "~s")
      .tickSize(legendHeight);

    const defs = svg.append("defs");
    const linearGradient = defs
      .append("linearGradient")
      .attr("id", "legend-gradient");

    linearGradient
      .selectAll("stop")
      .data(
        d3.range(0, 1.01, 0.1).map((t) => ({
          offset: `${t * 100}%`,
          color: colorScale(Math.pow(maxValue, t)),
        })),
      )
      .join("stop")
      .attr("offset", (d) => d.offset)
      .attr("stop-color", (d) => d.color);

    legendSvg
      .append("rect")
      .attr("width", legendWidth)
      .attr("height", legendHeight)
      .style("fill", "url(#legend-gradient)");

    legendSvg
      .append("g")
      .attr("transform", `translate(0, ${legendHeight})`)
      .call(legendAxis)
      .select(".domain")
      .remove();

    legendSvg
      .append("text")
      .attr("x", legendWidth / 2)
      .attr("y", -5)
      .attr("text-anchor", "middle")
      .attr("font-size", "10px")
      .text("Users");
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
              Countries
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
      <figure
        ref={mapRef}
        className="margin-0 margin-top-2 position-relative"
      ></figure>
    </div>
  );
}

CountryChoroplethMap.propTypes = {
  dataHrefBase: PropTypes.string.isRequired,
  refreshSeconds: PropTypes.number.isRequired,
};

export default CountryChoroplethMap;
