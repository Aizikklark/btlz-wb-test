import knex, { migrate, seed } from "#postgres/knex.js";
import { fetchAndUpsertToday } from "./services/wbApi.js";
import { startScheduler } from "./services/scheduler.js";
import { syncToSheets } from "./services/googleSheets.js";


await migrate.latest();
await seed.run();

console.log("All migrations and seeds have been run");

try {
  await fetchAndUpsertToday();
  console.log("WB tariffs fetched and saved successfully!");
} catch (err: any) {
  console.error("WB API fetch failed:", err?.message ?? err);
}
try {
  await syncToSheets();
  console.log("Sheets sync executed (one-time on start).");
} catch (e: any) {
  console.error("Sheets one-time sync failed:", e?.message ?? e);
}


// мини-сервер, чтобы процесс не завершался
import http from "node:http";

const port = Number(process.env.APP_PORT || 5000);

const server = http.createServer((req, res) => {
  res.statusCode = 200;
  res.end("service up\n");
});

server.listen(port, () => {
  console.log(`HTTP server listening on port ${port}`);
});

startScheduler();