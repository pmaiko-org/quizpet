"use strict";

module.exports = {
  async up(knex) {
    if (
      !(await knex.schema.hasTable("components_shared_links")) ||
      !(await knex.schema.hasColumn("components_shared_links", "modal_key"))
    )
      return;
    const links = await knex("components_shared_links")
      .select("id", "modal_key")
      .whereNotNull("modal_key")
      .whereNot("modal_key", "");
    if (!links.length) return;
    const key = "quizpet_modal_link_backfill";
    const previous = await knex("strapi_core_store_settings")
      .where({ key })
      .first();
    const records = new Map(
      (previous ? JSON.parse(previous.value) : []).map(link => [link.id, link])
    );
    for (const link of links) records.set(link.id, link);
    const value = JSON.stringify([...records.values()]);
    if (previous)
      await knex("strapi_core_store_settings").where({ key }).update({ value });
    else
      await knex("strapi_core_store_settings").insert({
        key,
        value,
        type: "object",
        environment: null,
        tag: null,
      });
  },
};
