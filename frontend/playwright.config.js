require("node:fs").mkdirSync("../private", { recursive: true });
const { defineConfig } = require("@playwright/test");
module.exports = defineConfig({
  testMatch: "**/browser.spec.js",
  use: {
    baseURL: "http://127.0.0.1:8123",
    launchOptions: { executablePath: process.env.RADAR_BROWSER },
  },
  webServer: {
    command: "node preview.mjs 8123",
    url: "http://127.0.0.1:8123",
  },
});
