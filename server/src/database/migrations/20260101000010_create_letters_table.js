'use strict';

exports.up = async (knex) => {
    await knex.schema.createTable('letters', (table) => {
        table.uuid('id').primary().defaultTo(knex.raw('gen_random_uuid()'));
        table.string('letter_number', 50).unique().notNullable().comment('Generated letter number');
        table.uuid('template_id').nullable().references('id').inTable('letter_templates').onDelete('SET NULL');
        table.uuid('citizen_id').notNullable().references('id').inTable('citizens').onDelete('RESTRICT');
        table.text('purpose').notNullable().comment('Purpose of letter');
        table.jsonb('extra_data').nullable().comment('Additional template variables');
        table.text('generated_html').notNullable().comment('Rendered HTML content');
        table.string('pdf_url', 500).nullable().comment('Path to generated PDF');
        table.string('status', 20).defaultTo('draft').comment('draft, issued, revoked');
        table.timestamp('issued_at', { useTz: true }).nullable();
        table.uuid('issued_by').nullable().references('id').inTable('users').onDelete('SET NULL');
        table.uuid('signed_by').nullable().references('id').inTable('users').onDelete('SET NULL');
        table.timestamp('revoked_at', { useTz: true }).nullable();
        table.text('revoke_reason').nullable();
        table.uuid('created_by').nullable().references('id').inTable('users').onDelete('SET NULL');
        table.timestamps(true, true);

        table.check("status IN ('draft', 'issued', 'revoked')");
    });
};

exports.down = async (knex) => {
    await knex.schema.dropTableIfExists('letters');
};
