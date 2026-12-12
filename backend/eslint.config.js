const ts = require("typescript-eslint");
module.exports = [
  ...ts.configs.recommended,
  { files: ["tests/**/*.js"], rules: { "@typescript-eslint/no-require-imports": "off" } },
];
