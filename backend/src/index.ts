import { createServer } from "node:http";
import express from "express";
import { Server } from "socket.io";
import cron from "node-cron";
import { createExpressApp } from "./app.js";
import { buildDependencies } from "./bootstrap/container.js";
import { getEnv } from "./config/env.js";
import { resolveCorsOrigins } from "./config/cors.js";
import { registerSocketServer } from "./socket/socket-server.js";

function main() {
  const env = getEnv();
  const corsOrigin = resolveCorsOrigins(env);

  const app = express();
  const httpServer = createServer(app);
  const io = new Server(httpServer, {
    cors: { origin: corsOrigin, credentials: true },
  });

  const deps = buildDependencies(io);
  createExpressApp(deps, app);
  registerSocketServer(io);

  if (env.SLA_CRON_IN_API) {
    cron.schedule("* * * * *", () => {
      void deps.slaEscalationProcessor.runOnce();
    });
    console.log("SLA escalation cron enabled in API process");
  } else {
    console.log("SLA escalation cron disabled in API (use worker:sla)");
  }

  httpServer.listen(env.PORT, () => {
    console.log(`SISMS API listening on port ${env.PORT}`);
  });
}

main();
