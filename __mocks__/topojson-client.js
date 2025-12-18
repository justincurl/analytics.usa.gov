const topojsonMock = {
  feature: jest.fn(() => ({
    features: [
      {
        type: "Feature",
        properties: { name: "United States of America" },
        geometry: { type: "Polygon", coordinates: [] },
      },
      {
        type: "Feature",
        properties: { name: "Canada" },
        geometry: { type: "Polygon", coordinates: [] },
      },
    ],
  })),
};

module.exports = topojsonMock;
