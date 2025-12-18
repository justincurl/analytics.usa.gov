import React, { useRef, useEffect, useState } from "react";
import PropTypes from "prop-types";
import * as d3 from "d3-7";
import { createVisitorCountMap } from "../../lib/country_codes";

// Natural Earth world map TopoJSON URL (110m resolution for fast loading)
const WORLD_MAP_URL =
  "https://cdn.jsdelivr.net/npm/world-atlas@2/countries-110m.json";

/**
 * WorldMapVisualization renders a choropleth world map showing visitor counts
 * by country. Countries with more visitors are shaded darker.
 *
 * @param {object} props - Component properties
 * @param {Array<{country: string, active_visitors: string}>} props.data - Array of country visitor data
 * @returns {import('react').ReactElement} The rendered element
 */
function WorldMapVisualization({ data }) {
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

  function renderMap() {
    const container = svgRef.current;
    const containerWidth = container.parentElement?.clientWidth || 600;

    // Clear previous content
    d3.select(container).selectAll("*").remove();

    // Calculate dimensions maintaining aspect ratio
    const width = Math.min(containerWidth, 800);
    const height = width * 0.5;

    // Create visitor count map
    const visitorMap = createVisitorCountMap(data);

    // Find max visitors for color scale (exclude extreme outliers for better distribution)
    const visitorCounts = Array.from(visitorMap.values()).sort((a, b) => a - b);
    const maxVisitors =
      visitorCounts.length > 0
        ? visitorCounts[Math.floor(visitorCounts.length * 0.95)] || 1
        : 1;

    // Color scale - sequential blue scale with log for better distribution
    const colorScale = d3
      .scaleSequential()
      .domain([0, Math.log10(maxVisitors + 1)])
      .interpolator(d3.interpolateBlues);

    // Create projection - Natural Earth projection for world map
    const projection = d3
      .geoNaturalEarth1()
      .scale(width / 5.5)
      .translate([width / 2, height / 2]);

    // Create path generator
    const path = d3.geoPath().projection(projection);

    // Convert TopoJSON to GeoJSON
    const topojson = window.topojson || {
      feature: (topology, object) => {
        // Simple fallback if topojson library not available
        // The CDN provides TopoJSON, so we need to convert it
        return {
          type: "FeatureCollection",
          features: object.geometries.map((geom) => ({
            type: "Feature",
            properties: geom.properties,
            geometry: geom,
          })),
        };
      },
    };

    // Import topojson-client functionality inline since it's not a dependency
    // Convert TopoJSON to GeoJSON manually
    const countries = topoJsonToGeoJson(mapData);

    // Create SVG
    const svg = d3
      .select(container)
      .append("svg")
      .attr("viewBox", `0 0 ${width} ${height}`)
      .attr("width", "100%")
      .attr("height", "auto")
      .attr("class", "world-map-svg")
      .attr("role", "img")
      .attr("aria-label", "World map showing visitor distribution by country");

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

    // Draw countries
    svg
      .append("g")
      .selectAll("path")
      .data(countries.features)
      .join("path")
      .attr("d", path)
      .attr("fill", (d) => {
        const countryName = d.properties.name;
        const visitors = visitorMap.get(countryName) || 0;
        if (visitors === 0) {
          return "#e0e0e0"; // Gray for countries with no data
        }
        return colorScale(Math.log10(visitors + 1));
      })
      .attr("stroke", "#fff")
      .attr("stroke-width", 0.5)
      .attr("class", "country-path")
      .on("mouseover", function (event, d) {
        const countryName = d.properties.name;
        const visitors = visitorMap.get(countryName) || 0;

        d3.select(this).attr("stroke", "#333").attr("stroke-width", 1.5);

        tooltip
          .style("visibility", "visible")
          .html(
            `<strong>${countryName}</strong><br/>Visitors: ${visitors.toLocaleString()}`,
          );
      })
      .on("mousemove", function (event) {
        tooltip
          .style("top", event.pageY - 10 + "px")
          .style("left", event.pageX + 10 + "px");
      })
      .on("mouseout", function () {
        d3.select(this).attr("stroke", "#fff").attr("stroke-width", 0.5);

        tooltip.style("visibility", "hidden");
      });

    // Add legend
    const legendWidth = Math.min(200, width * 0.3);
    const legendHeight = 10;
    const legendX = width - legendWidth - 20;
    const legendY = height - 30;

    // Legend gradient
    const defs = svg.append("defs");
    const gradient = defs
      .append("linearGradient")
      .attr("id", "legend-gradient")
      .attr("x1", "0%")
      .attr("x2", "100%");

    gradient.append("stop").attr("offset", "0%").attr("stop-color", "#e0e0e0");

    gradient
      .append("stop")
      .attr("offset", "100%")
      .attr("stop-color", d3.interpolateBlues(1));

    const legend = svg
      .append("g")
      .attr("transform", `translate(${legendX}, ${legendY})`);

    legend
      .append("rect")
      .attr("width", legendWidth)
      .attr("height", legendHeight)
      .attr("fill", "url(#legend-gradient)");

    legend
      .append("text")
      .attr("x", 0)
      .attr("y", -5)
      .attr("font-size", "10px")
      .attr("fill", "#333")
      .text("0");

    legend
      .append("text")
      .attr("x", legendWidth)
      .attr("y", -5)
      .attr("font-size", "10px")
      .attr("fill", "#333")
      .attr("text-anchor", "end")
      .text(`${Math.round(maxVisitors).toLocaleString()}+`);
  }

  /**
   * Convert TopoJSON to GeoJSON features
   * @param {object} topology - TopoJSON topology object
   * @returns {object} GeoJSON FeatureCollection
   */
  function topoJsonToGeoJson(topology) {
    const objectName = Object.keys(topology.objects)[0];
    const geometries = topology.objects[objectName].geometries;
    const arcs = topology.arcs;
    const transform = topology.transform;

    const features = geometries.map((geom) => {
      const feature = {
        type: "Feature",
        properties: geom.properties || {},
        geometry: decodeGeometry(geom, arcs, transform),
      };
      return feature;
    });

    return {
      type: "FeatureCollection",
      features,
    };
  }

  /**
   * Decode TopoJSON geometry to GeoJSON geometry
   */
  function decodeGeometry(geom, arcs, transform) {
    if (geom.type === "Polygon") {
      return {
        type: "Polygon",
        coordinates: geom.arcs.map((ring) => decodeRing(ring, arcs, transform)),
      };
    } else if (geom.type === "MultiPolygon") {
      return {
        type: "MultiPolygon",
        coordinates: geom.arcs.map((polygon) =>
          polygon.map((ring) => decodeRing(ring, arcs, transform)),
        ),
      };
    }
    return null;
  }

  /**
   * Decode a ring of arc indices to coordinates
   */
  function decodeRing(arcIndices, arcs, transform) {
    const coordinates = [];

    arcIndices.forEach((arcIndex) => {
      const reverse = arcIndex < 0;
      const arc = arcs[reverse ? ~arcIndex : arcIndex];
      let arcCoords = decodeArc(arc, transform);

      if (reverse) {
        arcCoords = arcCoords.slice().reverse();
      }

      // Skip first point if not first arc (to avoid duplicates)
      const startIndex = coordinates.length > 0 ? 1 : 0;
      for (let i = startIndex; i < arcCoords.length; i++) {
        coordinates.push(arcCoords[i]);
      }
    });

    return coordinates;
  }

  /**
   * Decode delta-encoded arc coordinates
   */
  function decodeArc(arc, transform) {
    const scale = transform?.scale || [1, 1];
    const translate = transform?.translate || [0, 0];
    const coordinates = [];
    let x = 0;
    let y = 0;

    arc.forEach((point) => {
      x += point[0];
      y += point[1];
      coordinates.push([x * scale[0] + translate[0], y * scale[1] + translate[1]]);
    });

    return coordinates;
  }

  if (error) {
    return (
      <div className="world-map-error text-center padding-2">
        <p>{error}</p>
      </div>
    );
  }

  if (!mapData) {
    return (
      <div className="world-map-loading text-center padding-2">
        <p>Loading map...</p>
      </div>
    );
  }

  return (
    <div className="world-map-container" style={{ position: "relative" }}>
      <div ref={svgRef} className="world-map-svg-container"></div>
      <div ref={tooltipRef} className="world-map-tooltip"></div>
    </div>
  );
}

WorldMapVisualization.propTypes = {
  data: PropTypes.arrayOf(
    PropTypes.shape({
      country: PropTypes.string,
      active_visitors: PropTypes.string,
    }),
  ).isRequired,
};

export default WorldMapVisualization;
