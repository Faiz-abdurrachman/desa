'use strict';

exports.up = async (knex) => {
    await knex.raw('CREATE EXTENSION IF NOT EXISTS "uuid-ossp"');
    await knex.raw('CREATE EXTENSION IF NOT EXISTS "pg_trgm"');
};

exports.down = async (knex) => {
    await knex.raw('DROP EXTENSION IF EXISTS "pg_trgm"');
    await knex.raw('DROP EXTENSION IF EXISTS "uuid-ossp"');
};
