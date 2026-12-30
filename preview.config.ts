import config from "./playwright.config";
const baseURL = "http://127.0.0.1:5296";
export default {
  ...config,
  outputDir: "../../work/preview-results",
  use: { baseURL, reducedMotion: "no-preference" },
  webServer: {
    command: "npm run preview -- --host 127.0.0.1 --port 5296 --strictPort",
    url: baseURL,
  },
};
