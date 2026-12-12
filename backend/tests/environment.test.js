const { serverConfig } = require("../dist/config/environment.js");

test("local defaults work without service credentials", () => {
  expect(serverConfig({})).toEqual({ port: 3000, stage: "development" });
});
test.each(["staging", "production"])("%s rejects demo seeds", stage => {
  expect(serverConfig({ APP_ENV: stage, PORT: "4000" })).toEqual({ port: 4000, stage });
  expect(() => serverConfig({ APP_ENV: stage, SEED_DEMO: "true" })).toThrow();
});
test("invalid server options stop startup", () => {
  expect(() => serverConfig({ APP_ENV: "typo" })).toThrow();
  for (const PORT of ["0", "65536", "3.5", "NaN", ""]) expect(() => serverConfig({ PORT })).toThrow();
});
