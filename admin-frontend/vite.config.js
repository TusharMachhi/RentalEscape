import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";

export default defineConfig({
  plugins: [react(), tailwindcss()],
  build: {
    rollupOptions: {
      output: {
        manualChunks(id) {
          if (!id.includes("node_modules")) return;
          if (/\/recharts\//.test(id)) return "charts-vendor";
          if (/\/framer-motion\//.test(id)) return "motion-vendor";
          if (/\/(react|react-dom|scheduler)\//.test(id)) return "react-vendor";
          if (/\/(formik|zod)\//.test(id)) return "forms-vendor";
          if (/\/(axios|@tanstack|@reduxjs|react-redux|immer|redux)\//.test(id)) return "data-vendor";
        },
      },
    },
  },
});
