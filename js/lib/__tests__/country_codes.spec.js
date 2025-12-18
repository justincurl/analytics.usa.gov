import {
  GA_TO_GEOJSON_COUNTRY_MAP,
  gaNameToGeoJsonName,
  createVisitorCountMap,
} from "../country_codes";

describe("country_codes", () => {
  describe("GA_TO_GEOJSON_COUNTRY_MAP", () => {
    it("contains mapping for United States", () => {
      expect(GA_TO_GEOJSON_COUNTRY_MAP["United States"]).toBe(
        "United States of America",
      );
    });

    it("contains mapping for common variations", () => {
      expect(GA_TO_GEOJSON_COUNTRY_MAP["South Korea"]).toBe("South Korea");
      expect(GA_TO_GEOJSON_COUNTRY_MAP["Russia"]).toBe("Russia");
      expect(GA_TO_GEOJSON_COUNTRY_MAP["Türkiye"]).toBe("Turkey");
    });
  });

  describe("gaNameToGeoJsonName", () => {
    it("converts known GA names to GeoJSON names", () => {
      expect(gaNameToGeoJsonName("United States")).toBe(
        "United States of America",
      );
      expect(gaNameToGeoJsonName("Türkiye")).toBe("Turkey");
      expect(gaNameToGeoJsonName("Czechia")).toBe("Czech Republic");
    });

    it("returns the original name if no mapping exists", () => {
      expect(gaNameToGeoJsonName("Canada")).toBe("Canada");
      expect(gaNameToGeoJsonName("Germany")).toBe("Germany");
      expect(gaNameToGeoJsonName("France")).toBe("France");
    });

    it("handles empty string", () => {
      expect(gaNameToGeoJsonName("")).toBe("");
    });
  });

  describe("createVisitorCountMap", () => {
    it("creates a map of GeoJSON names to visitor counts", () => {
      const data = [
        { country: "United States", active_visitors: "1000" },
        { country: "Canada", active_visitors: "500" },
      ];

      const result = createVisitorCountMap(data);

      expect(result.get("United States of America")).toBe(1000);
      expect(result.get("Canada")).toBe(500);
    });

    it("handles activeUsers field as well", () => {
      const data = [{ country: "Germany", activeUsers: "250" }];

      const result = createVisitorCountMap(data);

      expect(result.get("Germany")).toBe(250);
    });

    it("skips entries with empty country names", () => {
      const data = [
        { country: "", active_visitors: "100" },
        { country: "France", active_visitors: "200" },
      ];

      const result = createVisitorCountMap(data);

      expect(result.has("")).toBe(false);
      expect(result.get("France")).toBe(200);
    });

    it("handles null or undefined country names", () => {
      const data = [
        { country: null, active_visitors: "100" },
        { country: undefined, active_visitors: "100" },
        { country: "Spain", active_visitors: "300" },
      ];

      const result = createVisitorCountMap(data);

      expect(result.size).toBe(1);
      expect(result.get("Spain")).toBe(300);
    });

    it("returns empty map for empty array", () => {
      const result = createVisitorCountMap([]);

      expect(result.size).toBe(0);
    });

    it("aggregates duplicate countries", () => {
      const data = [
        { country: "Canada", active_visitors: "100" },
        { country: "Canada", active_visitors: "200" },
      ];

      const result = createVisitorCountMap(data);

      expect(result.get("Canada")).toBe(300);
    });
  });
});
