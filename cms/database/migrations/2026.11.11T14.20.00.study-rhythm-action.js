"use strict";

module.exports = {
  async up(knex) {
    const table = "components_widgets_study_rhythm_widgets_cmps";
    if (!(await knex.schema.hasTable(table))) return;
    const blocks = await knex("pages_cmps as blocks")
      .join("pages", "pages.id", "blocks.entity_id")
      .where("pages.route_name", "index")
      .where("blocks.component_type", "widgets.study-rhythm-widget")
      .select("blocks.cmp_id", "pages.locale");
    for (const block of blocks) {
      if (await knex(table).where({ entity_id: block.cmp_id, field: "primaryLink" }).first()) continue;
      const [link] = await knex("components_shared_links").insert({
        label: block.locale === "uk" ? "Почати свою історію" : "Start your story",
        url: "/login",
        is_external: false,
      }).returning("id");
      await knex(table).insert({ entity_id: block.cmp_id, cmp_id: link.id, component_type: "shared.link", field: "primaryLink", order: 1 });
    }
  },
};
