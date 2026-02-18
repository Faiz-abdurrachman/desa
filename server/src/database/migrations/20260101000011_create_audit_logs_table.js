'use strict';

exports.up = async (knex) => {
    await knex.schema.createTable('audit_logs', (table) => {
        table.bigIncrements('id').primary().comment('Auto-incrementing BIGINT for high volume');
        table.uuid('user_id').nullable().references('id').inTable('users').onDelete('SET NULL');
        table.string('action', 20).notNullable().comment('CREATE, UPDATE, DELETE, LOGIN, LOGOUT, EXPORT');
        table.string('entity_type', 50).notNullable().comment('Table/entity name');
        table.string('entity_id', 100).notNullable().comment('Record identifier');
        table.jsonb('old_values').nullable().comment('Previous state');
        table.jsonb('new_values').nullable().comment('New state');
        table.specificType('ip_address', 'INET').nullable().comment('Client IP address');
        table.text('user_agent').nullable();
        table.jsonb('metadata').nullable().comment('Additional context');
        table.timestamp('created_at', { useTz: true }).defaultTo(knex.fn.now());
    });
};

exports.down = async (knex) => {
    await knex.schema.dropTableIfExists('audit_logs');
};
