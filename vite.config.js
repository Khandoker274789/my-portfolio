import { defineConfig } from "vite";

// While you develop, any request that starts with /api is passed
// to our small bot server running on port 3001.
export default defineConfig({
  base: "/my-portfolio/",
  server: {
    proxy: {
      "/api": "http://localhost:3001",
    },
  },
});
