'use strict';

exports.up = async (knex) => {
    // Extensions are enabled manually by superuser to avoid permission issues
    // await knex.raw('CREATE EXTENSION IF NOT EXISTS "uuid-ossp"');
    // await knex.raw('CREATE EXTENSION IF NOT EXISTS "pg_trgm"');
    console.log('Extensions assumed enabled by superuser');
};

exports.down = async (knex) => {
    // await knex.raw('DROP EXTENSION IF EXISTS "pg_trgm"');
    // await knex.raw('DROP EXTENSION IF EXISTS "uuid-ossp"');
};
