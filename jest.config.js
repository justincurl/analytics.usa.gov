/**
 * @type {import('jest').Config}
 */
const config = {
  collectCoverage: true,
  collectCoverageFrom: [
    "js/**/*.js",
    "!js/lib/eventhandler.js",
    "!js/lib/react_setup.js",
    "!js/lib/touchpoints_page_helpful_survey.js",
  ],
  coverageDirectory: "./coverage",
  setupFilesAfterEnv: ["./jest_setup.js"],
  testEnvironment: "jest-environment-jsdom",
  transformIgnorePatterns: [],
  moduleNameMapper: {
    "^d3-7$": "<rootDir>/__mocks__/d3-7.js",
    "^topojson-client$": "<rootDir>/__mocks__/topojson-client.js",
  },
};

module.exports = config;
