'use strict';

exports.up = async (knex) => {
    await knex.schema.createTable('family_cards', (table) => {
        table.uuid('id').primary().defaultTo(knex.raw('gen_random_uuid()'));
        table.string('kk_number', 16).unique().notNullable().comment('Nomor Kartu Keluarga');
        table.uuid('head_citizen_id').notNullable().references('id').inTable('citizens').onDelete('RESTRICT');
        table.text('address').notNullable().comment('KK registered address');
        table.string('rt', 3).notNullable();
        table.string('rw', 3).notNullable();
        table.string('kelurahan', 100).notNullable();
        table.string('kecamatan', 100).notNullable();
        table.string('kabupaten', 100).notNullable();
        table.string('provinsi', 100).notNullable();
        table.string('postal_code', 5).nullable();
        table.boolean('is_active').defaultTo(true);
        table.uuid('created_by').nullable().references('id').inTable('users').onDelete('SET NULL');
        table.uuid('updated_by').nullable().references('id').inTable('users').onDelete('SET NULL');
        table.timestamps(true, true);
    });
};

exports.down = async (knex) => {
    await knex.schema.dropTableIfExists('family_cards');
};
