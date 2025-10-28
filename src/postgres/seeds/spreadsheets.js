/**
 * @param {import("knex").Knex} knex
 * @returns {Promise<void>}
 */
export async function seed(knex) {
  await knex("spreadsheets")
    .insert([{ spreadsheet_id: "1S7I7v4Kds444vmbVX8CBBTQmTtv_rVRZG8vKFoz19ks" }])
    .onConflict(["spreadsheet_id"])
    .ignore();
}
