import { defineConfig } from "vite";
import { createHandler } from "./api/unlock.js";
export default defineConfig({
  server: {
    port: 5187,
    strictPort: true,
    fs: { deny: ["**/api/**", "**/.env*", "**/.git/**", "**/vite.config.*"] },
  },
  plugins: [
    {
      name: "birthday-local",
      configureServer(server) {
        const handler = createHandler(undefined, true);
        server.middlewares.use((req, res, next) => {
          const path = new URL(req.url, "http://localhost").pathname;
          if (path !== "/api/unlock") return next();
          let raw = "";
          req.on("data", (chunk) => {
            if (raw.length <= 256) raw += chunk;
          });
          req.on("end", async () => {
            try {
              if (raw.length > 256) throw Error();
              req.body = JSON.parse(raw || "{}");
              await handler(req, res);
            } catch {
              res.writeHead(400).end();
            }
          });
        });
      },
    },
  ],
});
