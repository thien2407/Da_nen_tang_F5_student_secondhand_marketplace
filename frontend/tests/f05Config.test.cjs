const test = require("node:test"),
  assert = require("node:assert/strict");
const fs = require("node:fs"),
  os = require("node:os"),
  path = require("node:path");
const configure = require("../app.config.js"),
  config = require("../app.json").expo;
test("Android push validates the Firebase client without exposing the file", (t) => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), "f05-"));
  t.after(() => fs.rmSync(dir, { recursive: true, force: true }));
  const env = { ...process.env };
  t.after(() => {
    process.env = env;
  });
  delete process.env.GOOGLE_SERVICES_JSON;
  process.env.EAS_BUILD_PLATFORM = "android";
  process.env.REQUIRE_ANDROID_PUSH = "false";
  assert.equal(configure({ config }), config);
  process.env.REQUIRE_ANDROID_PUSH = "true";
  assert.throws(() => configure({ config }), /requires/);
  const file = path.join(dir, "client.json");
  process.env.GOOGLE_SERVICES_JSON = file;
  for (const value of [
    "bad-json",
    JSON.stringify({ private_key: "dummy" }),
    JSON.stringify({
      client: [
        { client_info: { android_client_info: { package_name: "wrong" } } },
      ],
    }),
  ]) {
    fs.writeFileSync(file, value);
    assert.throws(
      () => configure({ config }),
      /^Error: Invalid Firebase Android client for this package$/,
    );
  }
  fs.writeFileSync(
    file,
    JSON.stringify({
      client: [
        {
          client_info: {
            android_client_info: { package_name: config.android.package },
          },
        },
      ],
    }),
  );
  assert.equal(configure({ config }).android.googleServicesFile, file);
});
