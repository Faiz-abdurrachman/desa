'use strict';

exports.up = async (knex) => {
    await knex.schema.createTable('users', (table) => {
        table.uuid('id').primary().defaultTo(knex.raw('gen_random_uuid()'));
        table.string('username', 50).unique().notNullable().comment('Login username');
        table.string('email', 255).unique().notNullable().comment('Email address');
        table.string('password_hash', 255).notNullable().comment('bcrypt hashed password');
        table.string('full_name', 100).notNullable().comment('Display name');
        table.string('role', 20).notNullable().comment('admin, staff, kepala_desa');
        table.boolean('is_active').defaultTo(true).comment('Account status');
        table.timestamp('last_login_at', { useTz: true }).nullable().comment('Last successful login');
        table.integer('failed_login_attempts').defaultTo(0).comment('Brute force protection');
        table.timestamp('locked_until', { useTz: true }).nullable().comment('Account lock expiry');
        table.timestamps(true, true);
        table.timestamp('deleted_at', { useTz: true }).nullable().comment('Soft delete timestamp');

        table.check("role IN ('admin', 'staff', 'kepala_desa')");
    });
};

exports.down = async (knex) => {
    await knex.schema.dropTableIfExists('users');
};
