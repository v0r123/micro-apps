import "dotenv/config";
import http from "http";
import { createApp } from "./app";
import { env } from "./core/config/env";

(async () => {
  const app = await createApp();
  const server = http.createServer(app);

  server.listen(env.PORT, () => {
    console.log(`[server] running on http://localhost:${env.PORT}`);
    console.log(`[server] environment: ${env.NODE_ENV}`);
  });
})();