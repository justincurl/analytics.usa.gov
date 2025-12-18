const createChainableMock = () => {
  const mock = {};
  const chainableMethods = [
    "select",
    "selectAll",
    "append",
    "attr",
    "style",
    "on",
    "call",
    "text",
    "data",
    "enter",
    "exit",
    "remove",
    "merge",
    "transition",
    "duration",
    "ease",
    "classed",
    "property",
    "html",
    "raise",
    "lower",
    "insert",
    "sort",
    "order",
    "node",
    "nodes",
    "filter",
    "each",
  ];

  chainableMethods.forEach((method) => {
    mock[method] = jest.fn(() => mock);
  });

  return mock;
};

const d3Mock = {
  select: jest.fn(() => createChainableMock()),
  selectAll: jest.fn(() => createChainableMock()),
  geoNaturalEarth1: jest.fn(() => ({
    scale: jest.fn(() => ({
      translate: jest.fn(() => jest.fn()),
    })),
  })),
  geoPath: jest.fn(() => ({
    projection: jest.fn(() => jest.fn()),
  })),
  scaleSequential: jest.fn(() => {
    const scale = jest.fn(() => "#3182bd");
    scale.domain = jest.fn(() => scale);
    return scale;
  }),
  scaleLinear: jest.fn(() => {
    const scale = jest.fn(() => 0);
    scale.domain = jest.fn(() => scale);
    scale.range = jest.fn(() => scale);
    return scale;
  }),
  axisBottom: jest.fn(() => {
    const axis = jest.fn();
    axis.ticks = jest.fn(() => axis);
    axis.tickFormat = jest.fn(() => axis);
    return axis;
  }),
  format: jest.fn(() => jest.fn()),
  interpolateBlues: jest.fn(() => "#3182bd"),
};

module.exports = d3Mock;
