'use strict';

exports.up = async (knex) => {
    await knex.schema.createTable('letter_templates', (table) => {
        table.uuid('id').primary().defaultTo(knex.raw('gen_random_uuid()'));
        table.string('code', 30).unique().notNullable().comment('Template code: SKD, SKU, SKTM, etc.');
        table.string('name', 100).notNullable().comment('Template display name');
        table.string('category', 50).notNullable();
        table.text('body_template').notNullable().comment('Handlebars HTML template body');
        table.jsonb('required_fields').notNullable().defaultTo('[]').comment('Array of required fields');
        table.boolean('is_active').defaultTo(true);
        table.timestamps(true, true);
    });
};

exports.down = async (knex) => {
    await knex.schema.dropTableIfExists('letter_templates');
};
