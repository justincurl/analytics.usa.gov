import React from "react";
import { render, screen, waitFor } from "@testing-library/react";
import WorldMapVisualization from "../WorldMapVisualization";

// Mock fetch for world map data
const mockTopoJson = {
  type: "Topology",
  objects: {
    countries: {
      type: "GeometryCollection",
      geometries: [
        {
          type: "Polygon",
          arcs: [[0]],
          properties: { name: "United States of America" },
        },
        {
          type: "Polygon",
          arcs: [[1]],
          properties: { name: "Canada" },
        },
      ],
    },
  },
  arcs: [
    [
      [0, 0],
      [1, 0],
      [1, 1],
      [0, 1],
      [0, 0],
    ],
    [
      [2, 0],
      [3, 0],
      [3, 1],
      [2, 1],
      [2, 0],
    ],
  ],
  transform: {
    scale: [1, 1],
    translate: [0, 0],
  },
};

describe("WorldMapVisualization", () => {
  beforeEach(() => {
    global.fetch = jest.fn(() =>
      Promise.resolve({
        ok: true,
        json: () => Promise.resolve(mockTopoJson),
      }),
    );
  });

  afterEach(() => {
    jest.resetAllMocks();
  });

  describe("when loading", () => {
    it("shows loading state initially", () => {
      // Make fetch hang to capture loading state
      global.fetch = jest.fn(() => new Promise(() => {}));

      render(<WorldMapVisualization data={[]} />);

      expect(screen.getByText("Loading map...")).toBeInTheDocument();
    });
  });

  describe("when map data fails to load", () => {
    beforeEach(() => {
      global.fetch = jest.fn(() =>
        Promise.resolve({
          ok: false,
        }),
      );
    });

    it("shows error state", async () => {
      render(<WorldMapVisualization data={[]} />);

      await waitFor(() => {
        expect(
          screen.getByText("Unable to load map visualization"),
        ).toBeInTheDocument();
      });
    });
  });

  describe("when map data loads successfully", () => {
    const mockCountryData = [
      { country: "United States", active_visitors: "1000" },
      { country: "Canada", active_visitors: "500" },
      { country: "Germany", active_visitors: "200" },
    ];

    it("renders the map container", async () => {
      const { container } = render(
        <WorldMapVisualization data={mockCountryData} />,
      );

      await waitFor(() => {
        expect(
          container.querySelector(".world-map-container"),
        ).toBeInTheDocument();
      });
    });

    it("renders an SVG element", async () => {
      const { container } = render(
        <WorldMapVisualization data={mockCountryData} />,
      );

      await waitFor(() => {
        expect(container.querySelector("svg")).toBeInTheDocument();
      });
    });

    it("renders with empty data array", async () => {
      const { container } = render(<WorldMapVisualization data={[]} />);

      await waitFor(() => {
        expect(container.querySelector("svg")).toBeInTheDocument();
      });
    });

    it("has accessible attributes on SVG", async () => {
      const { container } = render(
        <WorldMapVisualization data={mockCountryData} />,
      );

      await waitFor(() => {
        const svg = container.querySelector("svg");
        expect(svg).toHaveAttribute("role", "img");
        expect(svg).toHaveAttribute("aria-label");
      });
    });
  });
});
