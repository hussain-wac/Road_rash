import react from "@vitejs/plugin-react";
import { defineConfig } from "vite";
import tailwindcss from "@tailwindcss/vite";

// React plugin is required for JSX transform and fast refresh
export default defineConfig({
  plugins: [react(), tailwindcss()],
});
