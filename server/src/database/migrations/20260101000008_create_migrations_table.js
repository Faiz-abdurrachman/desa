'use strict';

exports.up = async (knex) => {
    await knex.schema.createTable('migrations', (table) => {
        table.uuid('id').primary().defaultTo(knex.raw('gen_random_uuid()'));
        table.uuid('citizen_id').notNullable().references('id').inTable('citizens').onDelete('RESTRICT');
        table.string('migration_type', 10).notNullable().comment('in or out');
        table.text('origin_address').nullable();
        table.string('origin_village', 100).nullable();
        table.string('origin_district', 100).nullable();
        table.text('destination_address').nullable();
        table.string('destination_village', 100).nullable();
        table.string('destination_district', 100).nullable();
        table.text('reason').notNullable();
        table.date('migration_date').notNullable();
        table.string('reference_letter_no', 50).nullable();
        table.string('status', 20).defaultTo('pending').comment('pending, approved, rejected');
        table.uuid('approved_by').nullable().references('id').inTable('users').onDelete('SET NULL');
        table.timestamp('approved_at', { useTz: true }).nullable();
        table.text('rejection_reason').nullable();
        table.uuid('created_by').nullable().references('id').inTable('users').onDelete('SET NULL');
        table.timestamps(true, true);

        table.check("migration_type IN ('in', 'out')");
        table.check("status IN ('pending', 'approved', 'rejected')");
    });
};

exports.down = async (knex) => {
    await knex.schema.dropTableIfExists('migrations');
};
