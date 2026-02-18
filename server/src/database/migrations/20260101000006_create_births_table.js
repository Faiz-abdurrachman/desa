'use strict';

exports.up = async (knex) => {
    await knex.schema.createTable('births', (table) => {
        table.uuid('id').primary().defaultTo(knex.raw('gen_random_uuid()'));
        table.uuid('child_citizen_id').nullable().references('id').inTable('citizens').onDelete('SET NULL');
        table.string('birth_certificate_no', 50).nullable();
        table.date('birth_date').notNullable();
        table.time('birth_time').nullable();
        table.string('birth_place_detail', 200).notNullable().comment('Hospital name, etc.');
        table.string('birth_type', 20).notNullable().comment('Tunggal, Kembar 2, Kembar 3, etc.');
        table.integer('birth_order').notNullable().comment('Child order in family');
        table.integer('birth_weight_grams').nullable();
        table.integer('birth_length_cm').nullable();
        table.string('birth_attendant', 30).notNullable().comment('Dokter, Bidan, Dukun, Lainnya');
        table.uuid('mother_citizen_id').nullable().references('id').inTable('citizens').onDelete('SET NULL');
        table.uuid('father_citizen_id').nullable().references('id').inTable('citizens').onDelete('SET NULL');
        table.uuid('reporter_citizen_id').nullable().references('id').inTable('citizens').onDelete('SET NULL');
        table.text('notes').nullable();
        table.uuid('created_by').nullable().references('id').inTable('users').onDelete('SET NULL');
        table.timestamp('created_at', { useTz: true }).defaultTo(knex.fn.now());
    });
};

exports.down = async (knex) => {
    await knex.schema.dropTableIfExists('births');
};
