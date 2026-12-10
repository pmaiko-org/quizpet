"use strict";

const content = require("../../scripts/seed/public-pages.json");

module.exports = {
  async up(knex) {
    if (!(await knex.schema.hasTable("pages_cmps"))) return;

    const pages = await knex("pages")
      .whereIn("route_name", ["index", "privacy"])
      .select("id", "locale", "route_name");
    for (const page of pages) {
      const copy = content[page.locale];
      if (!copy) continue;

      await knex("pages").where({ id: page.id }).update({ access: "public" });
      const home = page.route_name === "index";
      const block = await knex("pages_cmps")
        .where({
          entity_id: page.id,
          field: "blocks",
          component_type: home ? "widgets.hero-widget" : "widgets.rich-text-widget",
        })
        .orderBy("order")
        .first("cmp_id");
      if (!block) continue;

      if (home) {
        await knex("components_widgets_hero_widgets")
          .where({ id: block.cmp_id })
          .update({ title: copy.title, summary: copy.summary });
      } else {
        const body = copy.policy.map(text => ({
          type: "paragraph",
          children: [{ type: "text", text }],
        }));
        await knex("components_widgets_rich_text_widgets")
          .where({ id: block.cmp_id })
          .update({ body: JSON.stringify(body) });
      }
    }
  },
};
