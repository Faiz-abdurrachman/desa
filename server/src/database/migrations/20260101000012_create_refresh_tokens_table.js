'use strict';

exports.up = async (knex) => {
    await knex.schema.createTable('refresh_tokens', (table) => {
        table.uuid('id').primary().defaultTo(knex.raw('gen_random_uuid()'));
        table.uuid('user_id').notNullable().references('id').inTable('users').onDelete('CASCADE');
        table.string('token_hash', 255).unique().notNullable().comment('Hashed refresh token');
        table.timestamp('expires_at', { useTz: true }).notNullable();
        table.boolean('is_revoked').defaultTo(false);
        table.string('user_agent', 500).nullable();
        table.specificType('ip_address', 'INET').nullable();
        table.timestamp('created_at', { useTz: true }).defaultTo(knex.fn.now());
    });
};

exports.down = async (knex) => {
    await knex.schema.dropTableIfExists('refresh_tokens');
};
