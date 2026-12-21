import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

const projectPaths = new Set([
  "/projects/",
  "/projects/api-contract-guard/",
  "/projects/toolcall-replay/",
  "/projects/entity-resolution-workbench/",
  "/projects/evidencedesk/",
  "/projects/postgres-migration-rehearsal/",
  "/projects/retail-data-platform/",
  "/projects/procurement-ai-copilot/",
  "/projects/synthevia/",
  "/results/evidencedesk/",
  "/results/navigation/",
]);

function serveProjectIndexes(server) {
  server.middlewares.use((request, response, next) => {
    const path = request.url?.split("?")[0];
    if (projectPaths.has(path + "/")) {
      // Match Vercel so relative assets resolve inside the study, even for a shared URL.
      response.writeHead(308, { Location: path + "/" + request.url.slice(path.length) });
      return response.end();
    }
    if (projectPaths.has(path)) {
      request.url = request.url.replace(path, path + "index.html");
    }
    next();
  });
}

export default defineConfig({
  build: {
    outDir: "dist/client",
  },
  optimizeDeps: {
    include: ["react", "react-dom/client"],
  },
  preview: { host: "127.0.0.1", cors: false },
  server: {
    host: "127.0.0.1",
    cors: false,
    warmup: {
      clientFiles: ["./src/main.jsx"],
    },
  },
  plugins: [react(), {
    name: 'project-demo-indexes',
    configureServer: serveProjectIndexes,
    configurePreviewServer: serveProjectIndexes,
  }],
});
