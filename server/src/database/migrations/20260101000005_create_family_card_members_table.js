'use strict';

exports.up = async (knex) => {
    await knex.schema.createTable('family_card_members', (table) => {
        table.uuid('id').primary().defaultTo(knex.raw('gen_random_uuid()'));
        table.uuid('family_card_id').notNullable().references('id').inTable('family_cards').onDelete('CASCADE');
        table.uuid('citizen_id').notNullable().references('id').inTable('citizens').onDelete('RESTRICT');
        table.string('relationship', 30).notNullable().comment('Kepala Keluarga, Istri, Anak, Mertua, Cucu, Famili Lain, Lainnya');
        table.date('joined_at').defaultTo(knex.fn.now());
        table.date('left_at').nullable();
        table.boolean('is_active').defaultTo(true);
        table.timestamp('created_at', { useTz: true }).defaultTo(knex.fn.now());
    });

    // Unique partial index: prevent duplicate active memberships
    await knex.raw(`
    CREATE UNIQUE INDEX idx_fcm_unique_active_member
    ON family_card_members (family_card_id, citizen_id)
    WHERE is_active = true
  `);
};

exports.down = async (knex) => {
    await knex.schema.dropTableIfExists('family_card_members');
};
