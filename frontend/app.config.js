const fs = require("node:fs");
module.exports = ({ config }) => {
  const path = process.env.GOOGLE_SERVICES_JSON;
  if (!path) {
    if (
      process.env.EAS_BUILD_PLATFORM === "android" &&
      process.env.REQUIRE_ANDROID_PUSH === "true"
    )
      throw Error("Android push requires GOOGLE_SERVICES_JSON");
    return config;
  }
  let valid = false;
  try {
    const data = JSON.parse(fs.readFileSync(path, "utf8"));
    valid =
      !data.private_key &&
      data.client?.some(
        (client) =>
          client.client_info?.android_client_info?.package_name ===
          config.android.package,
      );
  } catch {
    // Keep paths and file contents out of build logs.
  }
  if (!valid) throw Error("Invalid Firebase Android client for this package");
  return {
    ...config,
    android: { ...config.android, googleServicesFile: path },
  };
};
