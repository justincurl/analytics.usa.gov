import React, { useRef, useEffect, useState } from "react";
import PropTypes from "prop-types";
import * as d3 from "d3-7";
import { createCityVisitorMap } from "../../lib/city_coordinates";

// Natural Earth world map TopoJSON URL (110m resolution for fast loading)
const WORLD_MAP_URL =
  "https://cdn.jsdelivr.net/npm/world-atlas@2/countries-110m.json";

/**
 * CityMapVisualization renders a world map with bubble markers showing visitor
 * counts by city. Larger bubbles indicate more visitors from that city.
 *
 * @param {object} props - Component properties
 * @param {Array<{city: string, totalUsers: string}>} props.data - Array of city visitor data
 * @returns {import('react').ReactElement} The rendered element
 */
function CityMapVisualization({ data }) {
  const svgRef = useRef(null);
  const tooltipRef = useRef(null);
  const [mapData, setMapData] = useState(null);
  const [error, setError] = useState(null);

  // Load world map data once
  useEffect(() => {
    const loadMap = async () => {
      try {
        const response = await fetch(WORLD_MAP_URL);
        if (!response.ok) {
          throw new Error("Failed to load map data");
        }
        const topology = await response.json();
        setMapData(topology);
      } catch (e) {
        console.error("Error loading world map:", e);
        setError("Unable to load map visualization");
      }
    };
    loadMap();
  }, []);

  // Render map when data or mapData changes
  useEffect(() => {
    if (!mapData || !data || !svgRef.current) return;

    renderMap();
  }, [mapData, data]);

  function topoJsonToGeoJson(topology) {
    // Manual TopoJSON to GeoJSON conversion
    // Simplified implementation that works for Natural Earth data
    const countries = topology.objects.countries;

    // Arc decoder function
    function decodeArcs(arcs, transform) {
      return arcs.map((arc) => {
        let x = 0,
          y = 0;
        return arc.map((point) => {
          x += point[0];
          y += point[1];
          return [
            x * transform.scale[0] + transform.translate[0],
            y * transform.scale[1] + transform.translate[1],
          ];
        });
      });
    }

    // Decode all arcs
    const decodedArcs = decodeArcs(topology.arcs, topology.transform);

    // Convert geometries to GeoJSON features
    const features = countries.geometries.map((geom) => {
      let coordinates;

      if (geom.type === "Polygon") {
        coordinates = geom.arcs.map((arcIndices) => {
          return arcIndices.flatMap((arcIndex) => {
            const arc =
              arcIndex < 0
                ? decodedArcs[~arcIndex].slice().reverse()
                : decodedArcs[arcIndex];
            return arc;
          });
        });
      } else if (geom.type === "MultiPolygon") {
        coordinates = geom.arcs.map((polygon) => {
          return polygon.map((arcIndices) => {
            return arcIndices.flatMap((arcIndex) => {
              const arc =
                arcIndex < 0
                  ? decodedArcs[~arcIndex].slice().reverse()
                  : decodedArcs[arcIndex];
              return arc;
            });
          });
        });
      }

      return {
        type: "Feature",
        properties: geom.properties,
        geometry: {
          type: geom.type,
          coordinates,
        },
      };
    });

    return {
      type: "FeatureCollection",
      features,
    };
  }

  function renderMap() {
    const container = svgRef.current;
    const containerWidth = container.parentElement?.clientWidth || 600;

    // Clear previous content
    d3.select(container).selectAll("*").remove();

    // Calculate dimensions maintaining aspect ratio
    const width = Math.min(containerWidth, 800);
    const height = width * 0.5;

    // Create city visitor map with coordinates
    const cityMap = createCityVisitorMap(data);
    const cityData = Array.from(cityMap.values());

    if (cityData.length === 0) {
      d3.select(container)
        .append("div")
        .attr("class", "city-map-no-data")
        .text("No city data available with coordinates");
      return;
    }

    // Find max visitors for bubble size scale
    const maxVisitors = d3.max(cityData, (d) => d.visitors) || 1;
    const minVisitors = d3.min(cityData, (d) => d.visitors) || 0;

    // Bubble size scale - sqrt scale for better area representation
    const radiusScale = d3
      .scaleSqrt()
      .domain([minVisitors, maxVisitors])
      .range([3, 25]); // Min and max bubble radius in pixels

    // Color scale - sequential blue scale
    const colorScale = d3
      .scaleSequential()
      .domain([minVisitors, maxVisitors])
      .interpolator(d3.interpolateBlues);

    // Create projection - Natural Earth projection for world map
    const projection = d3
      .geoNaturalEarth1()
      .scale(width / 5.5)
      .translate([width / 2, height / 2]);

    // Create path generator
    const path = d3.geoPath().projection(projection);

    // Convert TopoJSON to GeoJSON
    const countries = topoJsonToGeoJson(mapData);

    // Create SVG
    const svg = d3
      .select(container)
      .append("svg")
      .attr("viewBox", `0 0 ${width} ${height}`)
      .attr("width", "100%")
      .attr("height", "auto")
      .attr("class", "city-map-svg")
      .attr("role", "img")
      .attr("aria-label", "World map showing visitor distribution by city");

    // Add background
    svg
      .append("rect")
      .attr("width", width)
      .attr("height", height)
      .attr("fill", "#f0f4f8");

    // Create tooltip
    const tooltip = d3
      .select(tooltipRef.current)
      .style("position", "absolute")
      .style("visibility", "hidden")
      .style("background-color", "rgba(0, 0, 0, 0.8)")
      .style("color", "white")
      .style("padding", "8px 12px")
      .style("border-radius", "4px")
      .style("font-size", "14px")
      .style("pointer-events", "none")
      .style("z-index", "1000");

    // Draw country borders (light gray background)
    svg
      .append("g")
      .attr("class", "countries")
      .selectAll("path")
      .data(countries.features)
      .join("path")
      .attr("d", path)
      .attr("fill", "#e8eef3")
      .attr("stroke", "#ccc")
      .attr("stroke-width", 0.5);

    // Prepare city bubble data
    const cityBubbles = [];
    cityMap.forEach((data, cityName) => {
      const coords = projection(data.coordinates);
      if (coords) {
        cityBubbles.push({
          name: cityName,
          visitors: data.visitors,
          x: coords[0],
          y: coords[1],
        });
      }
    });

    // Draw city bubbles
    const bubbles = svg
      .append("g")
      .attr("class", "city-bubbles")
      .selectAll("circle")
      .data(cityBubbles)
      .join("circle")
      .attr("cx", (d) => d.x)
      .attr("cy", (d) => d.y)
      .attr("r", (d) => radiusScale(d.visitors))
      .attr("fill", (d) => colorScale(d.visitors))
      .attr("fill-opacity", 0.7)
      .attr("stroke", "#1a4480")
      .attr("stroke-width", 1)
      .attr("class", "city-bubble")
      .on("mouseover", function (event, d) {
        // Highlight bubble
        d3.select(this)
          .transition()
          .duration(200)
          .attr("fill-opacity", 0.9)
          .attr("stroke-width", 2);

        // Show tooltip
        const formattedVisitors = d.visitors.toLocaleString();
        tooltip
          .html(`<strong>${d.name}</strong><br/>${formattedVisitors} visitors`)
          .style("visibility", "visible");
      })
      .on("mousemove", function (event) {
        tooltip
          .style("top", event.pageY - 10 + "px")
          .style("left", event.pageX + 10 + "px");
      })
      .on("mouseout", function () {
        // Reset bubble
        d3.select(this)
          .transition()
          .duration(200)
          .attr("fill-opacity", 0.7)
          .attr("stroke-width", 1);

        // Hide tooltip
        tooltip.style("visibility", "hidden");
      });

    // Add legend
    const legendData = [
      { label: "Low", value: minVisitors },
      { label: "High", value: maxVisitors },
    ];

    const legend = svg
      .append("g")
      .attr("class", "legend")
      .attr("transform", `translate(${width - 120}, ${height - 60})`);

    // Legend background
    legend
      .append("rect")
      .attr("x", -10)
      .attr("y", -10)
      .attr("width", 120)
      .attr("height", 65)
      .attr("fill", "white")
      .attr("fill-opacity", 0.8)
      .attr("stroke", "#ccc")
      .attr("stroke-width", 1)
      .attr("rx", 4);

    // Legend title
    legend
      .append("text")
      .attr("x", 0)
      .attr("y", 5)
      .attr("font-size", "12px")
      .attr("font-weight", "bold")
      .text("Visitors");

    // Legend items
    legendData.forEach((item, i) => {
      const legendItem = legend
        .append("g")
        .attr("transform", `translate(0, ${20 + i * 20})`);

      legendItem
        .append("circle")
        .attr("cx", 8)
        .attr("cy", 0)
        .attr("r", radiusScale(item.value))
        .attr("fill", colorScale(item.value))
        .attr("fill-opacity", 0.7)
        .attr("stroke", "#1a4480")
        .attr("stroke-width", 1);

      legendItem
        .append("text")
        .attr("x", 30)
        .attr("y", 4)
        .attr("font-size", "11px")
        .text(`${item.label}: ${item.value.toLocaleString()}`);
    });
  }

  if (error) {
    return <div className="city-map-error">{error}</div>;
  }

  if (!mapData) {
    return <div className="city-map-loading">Loading map...</div>;
  }

  return (
    <div className="city-map-container">
      <div className="city-map-svg-container" ref={svgRef}></div>
      <div ref={tooltipRef}></div>
    </div>
  );
}

CityMapVisualization.propTypes = {
  data: PropTypes.array.isRequired,
};

export default CityMapVisualization;
