import axios from "axios";
import knex from "#postgres/knex.js";

const today = new Date().toISOString().split("T")[0];
const WB_URL = `https://common-api.wildberries.ru/api/v1/tariffs/box?date=${today}`;
const { WB_TOKEN } = process.env;

// вспомогательная функция
function normalizeRow(row: any) {
  return {
    warehouse: String(row?.warehouseName || "unknown"),
    boxtype: String(row?.boxType || "unknown"),
    tariff_code: String(row?.tariffCode || `${row?.warehouseName}-${row?.boxType}`),
    coefficient: Number(row?.coefficient || 0),
    payload: row,
  };
}

// основной метод
export async function fetchAndUpsertToday() {
  const headers: Record<string, string> = {};
  if (WB_TOKEN) headers["Authorization"] = `Bearer ${WB_TOKEN}`;

  try {
    const { data } = await axios.get(WB_URL, { headers, timeout: 15000 });
    const list = Array.isArray(data) ? data : data?.data || [];

    const today = knex.raw("CURRENT_DATE AT TIME ZONE 'UTC'");

    await knex.transaction(async (trx) => {
      for (const item of list) {
        const norm = normalizeRow(item);
        await trx("tariffs_daily")
          .insert({
            day: today,
            warehouse: norm.warehouse,
            boxtype: norm.boxtype,
            tariff_code: norm.tariff_code,
            coefficient: norm.coefficient,
            payload: norm.payload,
            updated_at: trx.fn.now(),
          })
          .onConflict(["day", "warehouse", "boxtype", "tariff_code"])
          .merge({
            coefficient: norm.coefficient,
            payload: norm.payload,
            updated_at: trx.fn.now(),
          });
      }
    });

    console.log(`[WB] Saved ${list.length} tariff records`);
  } catch (err: any) {
    console.error("[WB API] Failed:", err.response?.status, err.response?.data || err.message);
  }
}
