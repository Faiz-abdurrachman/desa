'use strict';

exports.up = async (knex) => {
    await knex.schema.createTable('deaths', (table) => {
        table.uuid('id').primary().defaultTo(knex.raw('gen_random_uuid()'));
        table.uuid('citizen_id').notNullable().references('id').inTable('citizens').onDelete('RESTRICT');
        table.string('death_certificate_no', 50).nullable();
        table.date('death_date').notNullable();
        table.time('death_time').nullable();
        table.string('death_place', 200).notNullable();
        table.string('death_cause', 50).notNullable().comment('Sakit, Kecelakaan, Bunuh Diri, Lainnya');
        table.text('death_cause_detail').nullable();
        table.uuid('reporter_citizen_id').nullable().references('id').inTable('citizens').onDelete('SET NULL');
        table.string('witness1_name', 100).notNullable();
        table.string('witness2_name', 100).nullable();
        table.text('notes').nullable();
        table.uuid('created_by').nullable().references('id').inTable('users').onDelete('SET NULL');
        table.timestamp('created_at', { useTz: true }).defaultTo(knex.fn.now());
    });
};

exports.down = async (knex) => {
    await knex.schema.dropTableIfExists('deaths');
};
