"use strict";

module.exports = {
  async up(knex) {
    if (!(await knex.schema.hasTable("pages_cmps"))) return;
    const pages = await knex("pages").where("route_name", "index").select("id");
    for (const page of pages) {
      const blocks = await knex("pages_cmps")
        .where({ entity_id: page.id, field: "blocks" })
        .orderBy("order")
        .select("id", "component_type");
      const rhythmIndex = blocks.findIndex(
        block => block.component_type === "widgets.study-rhythm-widget"
      );
      const newsIndex = blocks.findIndex(
        block => block.component_type === "widgets.news-widget"
      );
      if (rhythmIndex < 0 || newsIndex < 0 || rhythmIndex < newsIndex) continue;
      const [rhythm] = blocks.splice(rhythmIndex, 1);
      blocks.splice(newsIndex, 0, rhythm);
      for (const [index, block] of blocks.entries())
        await knex("pages_cmps")
          .where({ id: block.id })
          .update({ order: index + 1 });
    }
  },
};
