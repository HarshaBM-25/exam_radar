const { defineConfig } = require("@playwright/test");
module.exports = defineConfig({
  testMatch: "**/hosted.spec.js",
  use: {
    baseURL: "http://127.0.0.1:8126",
    launchOptions: { executablePath: process.env.RADAR_BROWSER },
  },
  webServer: [
    {
      command:
        "FRONTEND_ORIGIN=http://127.0.0.1:8126 ../.venv/bin/uvicorn --app-dir ../backend hosted:app --port 8127",
      url: "http://127.0.0.1:8127/health",
    },
    {
      command:
        'python3 -m http.server 8126 --bind 127.0.0.1 --directory "${STATIC_OUT:-out}"',
      url: "http://127.0.0.1:8126",
    },
  ],
});
