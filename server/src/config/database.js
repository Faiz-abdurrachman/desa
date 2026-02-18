'use strict';

const config = require('./index');
const knex = require('knex');

const db = knex({
    client: 'pg',
    connection: {
        host: config.db.host,
        port: config.db.port,
        database: config.db.name,
        user: config.db.user,
        password: config.db.password,
    },
    pool: {
        min: config.db.poolMin,
        max: config.db.poolMax,
        acquireTimeoutMillis: 30000,
        idleTimeoutMillis: 600000,
    },
    acquireConnectionTimeout: 10000,
});

module.exports = db;
