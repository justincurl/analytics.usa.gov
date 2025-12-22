import React, { useEffect, useState, useRef } from "react";
import PropTypes from "prop-types";
import * as d3 from "d3-7";

import DataLoader from "../../lib/data_loader";
import Tooltip from "../tooltip/Tooltip";
import FilterSelect from "../select/FilterSelect";
import cityCoordinates from "../../lib/geo/city-coordinates";

/**
 * @param root0
 * @param root0.dataHrefBase
 * @param root0.refreshSeconds
 */
function CityChoroplethMap({ dataHrefBase, refreshSeconds }) {
  const reportFilters = [
    ["30 Minutes", "top-cities-realtime"],
    ["Last 7 Days", "top-cities-7-days"],
    ["Last 30 Days", "top-cities-30-days"],
    ["Last 90 Days", "top-cities-90-days"],
  ];
  const [currentFilter, setCurrentFilter] = useState(reportFilters[0]);
  const [refreshInterval, setRefreshInterval] = useState(null);
  const [isRealtime, setIsRealtime] = useState(true);
  const [data, setData] = useState(null);
  const svgRef = useRef(null);
  const containerRef = useRef(null);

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
    if (data && svgRef.current && containerRef.current) {
      renderMap();
    }
  }, [data]);

  useEffect(() => {
    const handleResize = () => {
      if (data && svgRef.current && containerRef.current) {
        renderMap();
      }
    };

    window.addEventListener("resize", handleResize);
    return () => window.removeEventListener("resize", handleResize);
  }, [data]);

  async function loadData() {
    let loadedData;

    try {
      loadedData = await DataLoader.loadJSON(
        `${dataHrefBase}/${currentFilter[1]}.json`,
      );
    } catch (e) {
      loadedData = { data: [], totals: {} };
    }

    setData(loadedData);
  }

  function renderMap() {
    const container = containerRef.current;
    const svg = d3.select(svgRef.current);

    svg.selectAll("*").remove();

    const existingTooltip = d3.select(container).select(".choropleth-tooltip");
    if (!existingTooltip.empty()) {
      existingTooltip.remove();
    }

    const width = container.clientWidth;
    const height = Math.min(width * 0.5, 400);

    svg.attr("width", width).attr("height", height);

    const cityData = [];
    let maxUsers = 0;

    if (data && data.data) {
      data.data.forEach((item) => {
        const users = parseInt(item.activeUsers || item.totalUsers || 0, 10);
        const cityName = item.city;

        if (cityName && cityCoordinates[cityName]) {
          cityData.push({
            city: cityName,
            users: users,
            coordinates: cityCoordinates[cityName],
          });
          if (users > maxUsers) {
            maxUsers = users;
          }
        }
      });
    }

    const projection = d3
      .geoNaturalEarth1()
      .scale(width / 5.5)
      .translate([width / 2, height / 2]);

    const path = d3.geoPath().projection(projection);

    const tooltip = d3
      .select(container)
      .append("div")
      .attr("class", "choropleth-tooltip")
      .style("position", "absolute")
      .style("visibility", "hidden")
      .style("background-color", "white")
      .style("border", "1px solid #ccc")
      .style("padding", "8px")
      .style("border-radius", "4px")
      .style("font-size", "12px")
      .style("pointer-events", "none")
      .style("z-index", "1000");

    const graticule = d3.geoGraticule();
    svg
      .append("path")
      .datum(graticule())
      .attr("d", path)
      .attr("fill", "none")
      .attr("stroke", "#e0e0e0")
      .attr("stroke-width", 0.5);

    svg
      .append("path")
      .datum({ type: "Sphere" })
      .attr("d", path)
      .attr("fill", "#f8f9fa")
      .attr("stroke", "#ccc")
      .attr("stroke-width", 1);

    const radiusScale = d3.scaleSqrt().domain([0, maxUsers]).range([2, 20]);

    const colorScale = d3
      .scaleSequential(d3.interpolateOranges)
      .domain([0, Math.log(maxUsers + 1)]);

    cityData
      .sort((a, b) => b.users - a.users)
      .forEach((city) => {
        const projectedCoords = projection(city.coordinates);
        if (!projectedCoords) return;

        const radius = radiusScale(city.users);

        svg
          .append("circle")
          .attr("cx", projectedCoords[0])
          .attr("cy", projectedCoords[1])
          .attr("r", radius)
          .attr("fill", colorScale(Math.log(city.users + 1)))
          .attr("stroke", "#fff")
          .attr("stroke-width", 1)
          .attr("opacity", 0.7)
          .style("cursor", "pointer")
          .on("mouseover", function () {
            d3.select(this).attr("opacity", 1).attr("stroke-width", 2);
            tooltip
              .style("visibility", "visible")
              .html(
                `<strong>${city.city}</strong><br/>Users: ${city.users.toLocaleString()}`,
              );
          })
          .on("mousemove", function (event) {
            tooltip
              .style(
                "top",
                event.pageY - container.getBoundingClientRect().top - 10 + "px",
              )
              .style(
                "left",
                event.pageX -
                  container.getBoundingClientRect().left +
                  10 +
                  "px",
              );
          })
          .on("mouseout", function () {
            d3.select(this).attr("opacity", 0.7).attr("stroke-width", 1);
            tooltip.style("visibility", "hidden");
          });
      });

    const legendWidth = 200;
    const legendHeight = 10;
    const legendX = width - legendWidth - 20;
    const legendY = height - 30;

    const legendScale = d3
      .scaleLinear()
      .domain([0, maxUsers])
      .range([0, legendWidth]);

    const legendAxis = d3
      .axisBottom(legendScale)
      .ticks(5)
      .tickFormat(d3.format(".2s"));

    const defs = svg.append("defs");
    const linearGradient = defs
      .append("linearGradient")
      .attr("id", "city-legend-gradient");

    linearGradient
      .selectAll("stop")
      .data(
        d3.range(0, 1.1, 0.1).map((t) => ({
          offset: `${t * 100}%`,
          color: colorScale(t * Math.log(maxUsers + 1)),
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
      .style("fill", "url(#city-legend-gradient)");

    svg
      .append("g")
      .attr("transform", `translate(${legendX}, ${legendY + legendHeight})`)
      .call(legendAxis)
      .selectAll("text")
      .style("font-size", "10px");

    svg
      .append("text")
      .attr("x", legendX)
      .attr("y", legendY - 5)
      .style("font-size", "11px")
      .style("font-weight", "bold")
      .text("Users");

    const circleLegendX = 20;
    const circleLegendY = height - 60;
    const sampleSizes = [
      maxUsers * 0.01,
      maxUsers * 0.1,
      maxUsers * 0.5,
    ].filter((v) => v > 0);

    svg
      .append("text")
      .attr("x", circleLegendX)
      .attr("y", circleLegendY - 35)
      .style("font-size", "11px")
      .style("font-weight", "bold")
      .text("Circle Size");

    sampleSizes.forEach((size, i) => {
      const radius = radiusScale(size);
      svg
        .append("circle")
        .attr("cx", circleLegendX + 15 + i * 50)
        .attr("cy", circleLegendY)
        .attr("r", radius)
        .attr("fill", "none")
        .attr("stroke", "#666")
        .attr("stroke-width", 1);

      svg
        .append("text")
        .attr("x", circleLegendX + 15 + i * 50)
        .attr("y", circleLegendY + 30)
        .attr("text-anchor", "middle")
        .style("font-size", "9px")
        .text(d3.format(".2s")(size));
    });
  }

  async function filterChangeHandler(fileName) {
    if (!fileName) return;

    const selectedFilter = reportFilters.find((reportFilter) => {
      return reportFilter[1] === fileName;
    });

    setIsRealtime(selectedFilter === reportFilters[0]);
    setCurrentFilter(selectedFilter);
  }

  return (
    <div className="city-choropleth-map">
      <div className="grid-row margin-bottom-1">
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
              content="Geographic distribution of users by city. Circle size represents user count."
            >
              User Locations by City
            </Tooltip>
          </a>
        </div>
        <div className="card:grid-col-12 mobile-lg:grid-col-fill">
          <div className="display-flex card:flex-justify-center mobile-lg:flex-justify-end">
            <FilterSelect
              filters={reportFilters}
              defaultFilterValue={reportFilters[0][1] || ""}
              onChange={filterChangeHandler}
              name={"city map time filter"}
              className="maxw-full text--overflow-ellipsis"
            />
          </div>
        </div>
      </div>
      <div
        ref={containerRef}
        className="choropleth-container"
        style={{ position: "relative", width: "100%" }}
      >
        <svg ref={svgRef}></svg>
      </div>
    </div>
  );
}

CityChoroplethMap.propTypes = {
  dataHrefBase: PropTypes.string.isRequired,
  refreshSeconds: PropTypes.number.isRequired,
};

export default CityChoroplethMap;
