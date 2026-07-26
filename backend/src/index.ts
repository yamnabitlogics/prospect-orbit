import "dotenv/config";
import { buildApp } from "./app.js";
import { config } from "./config.js";
import { startScheduler } from "./services/scheduler.service.js";

async function main() {
  const app = await buildApp();
  startScheduler();
  await app.listen({ port: config.port, host: config.host });
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
