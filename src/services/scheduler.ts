import cron from "node-cron";
import { fetchAndUpsertToday } from "./wbApi.js";
import { syncToSheets } from "./googleSheets.js";

export function startScheduler() {
  // Ежечасно — тянем тарифы WB
  cron.schedule("0 * * * *", async () => {
    try {
      console.log("[cron] WB fetch start");
      await fetchAndUpsertToday();
      console.log("[cron] WB fetch done");
    } catch (e: any) {
      console.error("[cron] WB fetch failed:", e?.message ?? e);
    }
  }, { timezone: "UTC" });

  // Каждые 15 минут — выгружаем в Google Sheets
  cron.schedule("*/15 * * * *", async () => {
    try {
      console.log("[cron] Sheets sync start");
      await syncToSheets();
      console.log("[cron] Sheets sync done");
    } catch (e: any) {
      console.error("[cron] Sheets sync failed:", e?.message ?? e);
    }
  }, { timezone: "UTC" });

  console.log("Scheduler started");
}
