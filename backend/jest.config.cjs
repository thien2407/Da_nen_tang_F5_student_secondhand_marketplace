module.exports = {
  testEnvironment: "node",
  roots: ["<rootDir>/tests"],
  testMatch: ["**/*.test.js"],
  clearMocks: true,
  restoreMocks: true,
  collectCoverageFrom: ["dist/**/*.js", "!dist/server.js"],
};
