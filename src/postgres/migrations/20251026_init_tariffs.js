/** @param {import('knex').Knex} knex */
export async function up(knex) {
  await knex.schema.createTable("tariffs_daily", (t) => {
    t.bigIncrements("id").primary();
    t.date("day").notNullable().index();                       // день снимка (UTC)
    t.text("warehouse").notNullable().defaultTo("unknown");
    t.text("boxtype").notNullable().defaultTo("unknown");
    t.text("tariff_code").notNullable().defaultTo("unknown");
    t.decimal("coefficient", 10, 5).notNullable().defaultTo(0);
    t.jsonb("payload").notNullable();
    t.timestamp("updated_at", { useTz: true }).notNullable().defaultTo(knex.fn.now());

    t.unique(["day", "warehouse", "boxtype", "tariff_code"], {
      indexName: "uq_tariffs_daily_day_dim"
    });
  });

  await knex.raw(`
    CREATE VIEW tariffs_today AS
    SELECT *
    FROM tariffs_daily
    WHERE day = (CURRENT_DATE AT TIME ZONE 'UTC')
  `);
}

/** @param {import('knex').Knex} knex */
export async function down(knex) {
  await knex.schema.raw("DROP VIEW IF EXISTS tariffs_today");
  await knex.schema.dropTableIfExists("tariffs_daily");
}
