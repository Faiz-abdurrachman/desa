'use strict';

const db = require('../../config/database');

const findAll = ({ page = 1, limit = 20 }) => {
    const offset = (page - 1) * limit;
    const query = db('deaths as d')
        .join('citizens as c', 'd.citizen_id', 'c.id')
        .select('d.*', 'c.full_name as citizen_name', 'c.nik as citizen_nik');

    const countQuery = query.clone().clearSelect().count('d.id as total').first();
    return Promise.all([
        query.clone().orderBy('d.death_date', 'desc').limit(limit).offset(offset),
        countQuery,
    ]).then(([data, c]) => ({ data, total: parseInt(c.total, 10) }));
};

const findById = (id) => db('deaths').where({ id }).first();

const create = (data) => db('deaths').insert(data).returning('*');

module.exports = { findAll, findById, create };
