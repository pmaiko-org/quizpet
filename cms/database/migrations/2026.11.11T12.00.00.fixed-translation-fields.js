"use strict";

const WIDGETS = [
  "home",
  "login",
  "people_hero",
  "people_grid",
  "pitanyachka",
  "profile",
  "sets_list",
  "create_set",
  "set_edit_form",
  "learn",
  "match",
];

module.exports = {
  async up(knex) {
    if (
      (await knex.schema.hasTable("translations")) &&
      (await knex.schema.hasColumn("translations", "key"))
    ) {
      await knex("translations").del();
    }

    for (const name of WIDGETS) {
      const table = `components_widgets_${name}_widgets_cmps`;
      if (await knex.schema.hasTable(table)) {
        await knex(table).where("component_type", "shared.translation").del();
      }
    }
    await knex.schema.dropTableIfExists("components_shared_translations");
  },

  async down() {
    throw new Error(
      "Legacy translation records cannot be restored automatically",
    );
  },
};
