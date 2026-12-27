require("node:fs").mkdirSync("../private", { recursive: true });
const { defineConfig } = require("@playwright/test");
module.exports = defineConfig({
  testMatch: "**/browser.spec.js",
  use: {
    baseURL: "http://127.0.0.1:8123",
    launchOptions: { executablePath: process.env.RADAR_BROWSER },
  },
  webServer: {
    command:
      "RADAR_DB=../private/browser.db ../.venv/bin/uvicorn --app-dir ../backend server:app --port 8123",
    url: "http://127.0.0.1:8123",
  },
});
