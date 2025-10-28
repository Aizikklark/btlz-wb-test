import { google } from "googleapis";
import knex from "#postgres/knex.js";

// диапазон листа
const RANGE = "'stocks_coefs'!A1";


// получить список ID таблиц из БД (или из .env)
async function getSpreadsheetIds(): Promise<string[]> {
  const dbRows = await knex("spreadsheets").select("spreadsheet_id");
  if (dbRows.length) {
    return dbRows.map(r => r.spreadsheet_id);
  }

  const envIds = process.env.GOOGLE_SHEETS_IDS || "";
  return envIds.split(",").map(s => s.trim()).filter(Boolean);
}

// получить тарифы за сегодня, отсортированные по коэффициенту
async function loadTodayTariffsSorted() {
  const rows = await knex("tariffs_daily")
    .select("warehouse", "boxtype", "tariff_code", "coefficient")
    .whereRaw("day = (CURRENT_DATE AT TIME ZONE 'UTC')")
    .orderBy("coefficient", "asc");

  return [
    ["warehouse", "boxtype", "tariff_code", "coefficient"],
    ...rows.map(r => [r.warehouse, r.boxtype, r.tariff_code, Number(r.coefficient)]),
  ];
}

// экспортировать данные в Google Sheets
export async function syncToSheets() {
  const ids = await getSpreadsheetIds();
  if (!ids.length) {
    console.log("[Sheets] No spreadsheet IDs found");
    return;
  }

  const auth = new google.auth.GoogleAuth({
    keyFile: process.env.GOOGLE_APPLICATION_CREDENTIALS || "./gcp-service-account.json",
    scopes: ["https://www.googleapis.com/auth/spreadsheets"],
  });

  const sheets = google.sheets({ version: "v4", auth });
  const values = await loadTodayTariffsSorted();

  for (const id of ids) {
    console.log(`[Sheets] Updating ${id} ...`);
    try {
      await sheets.spreadsheets.values.update({
        spreadsheetId: id,
        range: RANGE,
        valueInputOption: "RAW",
        requestBody: { values },
      });
      console.log(`[Sheets] ${id} updated successfully`);
    } catch (e: any) {
      console.error(`[Sheets] Failed to update ${id}:`, e.message);
    }
  }
}
