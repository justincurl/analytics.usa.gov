import React, { useRef, useEffect, useState } from "react";
import PropTypes from "prop-types";
import * as d3 from "d3-7";
import * as topojson from "topojson-client";

import DataLoader from "../../lib/data_loader";
import Tooltip from "../tooltip/Tooltip";
import FilterSelect from "../select/FilterSelect";
import countriesTopology from "../../lib/map_data/countries-110m.json";
import { getTopoJSONCountryName } from "../../lib/country_name_mapping";

/**
 * Retrieves the realtime top countries report from the passed data URL and
 * creates a choropleth map visualization for the count of users visiting sites
 * for the current agency from each country. Darker colors indicate more visitors.
 *
 * @param {object} props the properties for the component
 * @param {string} props.dataHrefBase the URL of the base location of the data
 * to be downloaded including the agency path. In production this is proxied and
 * redirected to the S3 bucket URL.
 * @param {number} props.refreshSeconds the number of seconds to wait before
 * refreshing chart data.
 * @returns {import('react').ReactElement} The rendered element
 */
function TopCountries({ dataHrefBase, refreshSeconds }) {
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
  const [countryData, setCountryData] = useState({});
  const [hoveredCountry, setHoveredCountry] = useState(null);
  const mapRef = useRef(null);
  const svgRef = useRef(null);

  useEffect(() => {
    const initChart = async () => {
      if (currentFilter) {
        await loadData();

        if (refreshInterval) {
          clearInterval(refreshInterval);
        }

        if (isRealtime) {
          setRefreshInterval(
            setInterval(() => {
              loadData();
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
  }, [currentFilter, isRealtime]);

  useEffect(() => {
    if (mapRef.current && Object.keys(countryData).length >= 0) {
      renderMap();
    }
  }, [countryData]);

  async function loadData() {
    let data;

    try {
      data = await DataLoader.loadJSON(
        `${dataHrefBase}/${currentFilter[1]}.json`,
      );
    } catch (e) {
      data = { data: [], totals: {} };
    }

    const countryVisitors = {};
    if (data && data.data) {
      const usersKey =
        data.data[0] && data.data[0]["activeUsers"] !== undefined
          ? "activeUsers"
          : "totalUsers";

      data.data.forEach((item) => {
        const country = item.country || "Unknown";
        const visitors = parseInt(item[usersKey], 10) || 0;
        countryVisitors[country] = visitors;
      });
    }
    setCountryData(countryVisitors);
  }

  function renderMap() {
    const container = mapRef.current;
    if (!container) return;

    d3.select(container).selectAll("*").remove();

    const width = container.clientWidth || 400;
    const height = Math.min(width * 0.6, 300);

    const svg = d3
      .select(container)
      .append("svg")
      .attr("width", width)
      .attr("height", height)
      .attr("viewBox", `0 0 ${width} ${height}`)
      .attr("preserveAspectRatio", "xMidYMid meet")
      .attr("role", "img")
      .attr("aria-label", "World map showing visitor distribution by country");

    svgRef.current = svg;

    const projection = d3
      .geoNaturalEarth1()
      .scale(width / 5.5)
      .translate([width / 2, height / 2]);

    const pathGenerator = d3.geoPath().projection(projection);

    const countries = topojson.feature(
      countriesTopology,
      countriesTopology.objects.countries,
    );

    const visitors = Object.values(countryData);
    const maxVisitors = Math.max(...visitors, 1);

    const colorScale = d3
      .scaleSequential(d3.interpolateBlues)
      .domain([0, Math.log(maxVisitors + 1)]);

    const getVisitorCount = (countryName) => {
      for (const [analyticsName, count] of Object.entries(countryData)) {
        const mappedName = getTopoJSONCountryName(analyticsName);
        if (
          mappedName === countryName ||
          analyticsName === countryName ||
          analyticsName.toLowerCase() === countryName.toLowerCase()
        ) {
          return count;
        }
      }
      return 0;
    };

    svg
      .selectAll("path")
      .data(countries.features)
      .enter()
      .append("path")
      .attr("d", pathGenerator)
      .attr("class", "country-path")
      .attr("fill", (d) => {
        const countryName = d.properties.name;
        const visitors = getVisitorCount(countryName);
        if (visitors > 0) {
          return colorScale(Math.log(visitors + 1));
        }
        return "#e0e0e0";
      })
      .attr("stroke", "#fff")
      .attr("stroke-width", 0.5)
      .style("cursor", "pointer")
      .on("mouseenter", function (event, d) {
        const countryName = d.properties.name;
        const visitors = getVisitorCount(countryName);
        d3.select(this).attr("stroke", "#333").attr("stroke-width", 1.5);
        setHoveredCountry({ name: countryName, visitors });
      })
      .on("mouseleave", function () {
        d3.select(this).attr("stroke", "#fff").attr("stroke-width", 0.5);
        setHoveredCountry(null);
      });

    const legendWidth = Math.min(150, width * 0.4);
    const legendHeight = 10;
    const legendX = width - legendWidth - 10;
    const legendY = height - 25;

    const legendScale = d3
      .scaleLinear()
      .domain([0, maxVisitors])
      .range([0, legendWidth]);

    const legendAxis = d3
      .axisBottom(legendScale)
      .ticks(3)
      .tickFormat(d3.format(".0s"));

    const defs = svg.append("defs");
    const linearGradient = defs
      .append("linearGradient")
      .attr("id", "legend-gradient");

    linearGradient
      .selectAll("stop")
      .data([
        { offset: "0%", color: colorScale(0) },
        { offset: "50%", color: colorScale(Math.log(maxVisitors + 1) / 2) },
        { offset: "100%", color: colorScale(Math.log(maxVisitors + 1)) },
      ])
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
      .style("fill", "url(#legend-gradient)");

    svg
      .append("g")
      .attr("transform", `translate(${legendX}, ${legendY + legendHeight})`)
      .call(legendAxis)
      .selectAll("text")
      .style("font-size", "8px");

    svg
      .append("text")
      .attr("x", legendX)
      .attr("y", legendY - 3)
      .style("font-size", "9px")
      .style("fill", "#333")
      .text("Visitors");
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
              name={"countries chart time filter"}
              className="maxw-full text--overflow-ellipsis"
            />
          </div>
        </div>
      </div>
      <figure id="chart_countries_map" className="margin-top-2">
        <div
          ref={mapRef}
          className="choropleth-map"
          style={{ width: "100%", minHeight: "200px", position: "relative" }}
        ></div>
        {hoveredCountry && (
          <div
            className="map-tooltip"
            style={{
              position: "absolute",
              background: "rgba(0, 0, 0, 0.8)",
              color: "white",
              padding: "8px 12px",
              borderRadius: "4px",
              fontSize: "12px",
              pointerEvents: "none",
              zIndex: 1000,
              top: "10px",
              left: "10px",
            }}
          >
            <strong>{hoveredCountry.name}</strong>
            <br />
            {hoveredCountry.visitors.toLocaleString()} visitors
          </div>
        )}
      </figure>
    </div>
  );
}

TopCountries.propTypes = {
  dataHrefBase: PropTypes.string.isRequired,
  refreshSeconds: PropTypes.number.isRequired,
};

export default TopCountries;
