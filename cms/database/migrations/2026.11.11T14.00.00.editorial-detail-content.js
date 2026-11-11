"use strict";

const newsContent = require("../../scripts/seed/news-content.json");

module.exports = {
  async up(knex) {
    if (await knex.schema.hasTable("reviews")) {
      const rows = await knex("reviews")
        .whereIn("seed_key", [
          "sample-review-1",
          "sample-review-2",
          "sample-review-3",
        ])
        .select("id", "author");
      for (const row of rows) {
        const author = row.author.replace(/ \((?:приклад|sample)\)$/, "");
        if (author !== row.author)
          await knex("reviews").where({ id: row.id }).update({ author });
      }
    }
    if (await knex.schema.hasTable("news_items")) {
      const rows = await knex("news_items")
        .whereIn("seed_key", Object.keys(newsContent))
        .select("id", "seed_key", "locale", "body");
      for (const row of rows) {
        const body =
          typeof row.body === "string" ? JSON.parse(row.body) : row.body;
        const content = newsContent[row.seed_key]?.[row.locale];
        if (
          content &&
          body?.length === 1 &&
          body[0]?.children?.[0]?.text === content[0].children[0].text
        ) {
          await knex("news_items")
            .where({ id: row.id })
            .update({ body: JSON.stringify(content) });
        }
      }
    }
  },
};
