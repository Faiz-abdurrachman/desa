'use strict';

require('dotenv').config({ path: require('path').join(__dirname, '../../..', '.env') });

const config = {
    client: 'pg',
    connection: {
        host: process.env.DB_HOST || 'localhost',
        port: parseInt(process.env.DB_PORT, 10) || 5432,
        database: process.env.DB_NAME || 'sidesa',
        user: process.env.DB_USER || 'sidesa_app',
        password: process.env.DB_PASSWORD || '',
    },
    pool: {
        min: 2,
        max: 10,
    },
    migrations: {
        directory: './migrations',
        tableName: 'knex_migrations',
    },
    seeds: {
        directory: './seeds',
    },
};

module.exports = config;
