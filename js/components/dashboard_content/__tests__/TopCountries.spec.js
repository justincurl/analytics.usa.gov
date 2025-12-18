import React from "react";
import { render, screen, waitFor } from "@testing-library/react";

import { delay } from "../../../../spec/support/test_utilities";
import DataLoader from "../../../lib/data_loader";
import TopCountries from "../TopCountries";
import CountriesReportFactory from "../../../../spec/factories/reports/countries";

jest.mock("../../../lib/data_loader", () => ({
  ...jest.requireActual("../../../lib/data_loader"),
  loadJSON: jest.fn(),
}));

// Mock fetch for world map data
global.fetch = jest.fn(() =>
  Promise.resolve({
    ok: true,
    json: () =>
      Promise.resolve({
        type: "Topology",
        objects: {
          countries: {
            type: "GeometryCollection",
            geometries: [],
          },
        },
        arcs: [],
      }),
  }),
);

describe("TopCountries", () => {
  let component;

  beforeEach(() => {
    fetch.mockClear();
  });

  describe("when data is not loaded", () => {
    beforeEach(async () => {
      DataLoader.loadJSON.mockImplementation(() => {
        return Promise.resolve(null);
      });
      component = render(
        <TopCountries
          dataHrefBase={"http://www.example.com/data/"}
          refreshSeconds={30}
        />,
      );
      await delay(500);
    });

    it("renders a component in loading state", () => {
      expect(component.asFragment()).toMatchSnapshot();
    });
  });

  describe("when data is loaded", () => {
    let data;

    describe("and all country names are valid", () => {
      beforeEach(async () => {
        data = CountriesReportFactory.build();
        DataLoader.loadJSON.mockImplementation(() => {
          return Promise.resolve(data);
        });
        component = render(
          <TopCountries
            dataHrefBase={"http://www.example.com/data/"}
            refreshSeconds={30}
          />,
        );
        // Wait for component to render with the map
        await waitFor(() => screen.getByText("Countries"));
        await delay(500);
      });

      it("renders a component with data loaded", async () => {
        expect(component.asFragment()).toMatchSnapshot();
      });

      it("renders the Countries title", () => {
        expect(screen.getByText("Countries")).toBeInTheDocument();
      });
    });

    describe('and a country with name "" exists', () => {
      beforeEach(async () => {
        data = CountriesReportFactory.build();
        data.data[0].country = "";
        DataLoader.loadJSON.mockImplementation(() => {
          return Promise.resolve(data);
        });
        component = render(
          <TopCountries
            dataHrefBase={"http://www.example.com/data/"}
            refreshSeconds={30}
          />,
        );
        await waitFor(() => screen.getByText("Countries"));
        await delay(500);
      });

      it("renders a component with data loaded", async () => {
        expect(component.asFragment()).toMatchSnapshot();
      });
    });

    describe("and a country with name null exists", () => {
      beforeEach(async () => {
        data = CountriesReportFactory.build();
        data.data[0].country = null;
        DataLoader.loadJSON.mockImplementation(() => {
          return Promise.resolve(data);
        });
        component = render(
          <TopCountries
            dataHrefBase={"http://www.example.com/data/"}
            refreshSeconds={30}
          />,
        );
        await waitFor(() => screen.getByText("Countries"));
        await delay(500);
      });

      it("renders a component with data loaded", async () => {
        expect(component.asFragment()).toMatchSnapshot();
      });
    });

    describe("and a country with name undefined exists", () => {
      beforeEach(async () => {
        data = CountriesReportFactory.build();
        data.data[0].country = undefined;
        DataLoader.loadJSON.mockImplementation(() => {
          return Promise.resolve(data);
        });
        component = render(
          <TopCountries
            dataHrefBase={"http://www.example.com/data/"}
            refreshSeconds={30}
          />,
        );
        await waitFor(() => screen.getByText("Countries"));
        await delay(500);
      });

      it("renders a component with data loaded", async () => {
        expect(component.asFragment()).toMatchSnapshot();
      });
    });
  });

  describe("when data loading has an error", () => {
    const error = "you broke it";

    beforeEach(async () => {
      console.error = jest.fn();
      DataLoader.loadJSON.mockImplementation(() => {
        return Promise.reject(error);
      });
      component = render(
        <TopCountries
          dataHrefBase={"http://www.example.com/data/"}
          refreshSeconds={30}
        />,
      );
      await delay(500);
    });

    it("renders a component in error state", () => {
      expect(component.asFragment()).toMatchSnapshot();
    });
  });
});
