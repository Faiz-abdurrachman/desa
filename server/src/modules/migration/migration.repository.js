'use strict';

const db = require('../../config/database');

const findAll = ({ page = 1, limit = 20, filters = {} }) => {
    const offset = (page - 1) * limit;
    const query = db('migrations as m')
        .join('citizens as c', 'm.citizen_id', 'c.id')
        .leftJoin('users as u', 'm.approved_by', 'u.id')
        .select(
            'm.*',
            'c.full_name as citizen_name', 'c.nik as citizen_nik',
            'u.full_name as approver_name'
        );

    if (filters.status) query.where('m.status', filters.status);
    if (filters.migration_type) query.where('m.migration_type', filters.migration_type);

    const countQuery = query.clone().clearSelect().count('m.id as total').first();
    return Promise.all([
        query.clone().orderBy('m.created_at', 'desc').limit(limit).offset(offset),
        countQuery,
    ]).then(([data, c]) => ({ data, total: parseInt(c.total, 10) }));
};

const findById = (id) =>
    db('migrations as m')
        .join('citizens as c', 'm.citizen_id', 'c.id')
        .select('m.*', 'c.full_name as citizen_name', 'c.nik as citizen_nik')
        .where('m.id', id)
        .first();

const create = (data) => db('migrations').insert(data).returning('*');

const update = (id, data) =>
    db('migrations').where({ id }).update({ ...data, updated_at: db.fn.now() }).returning('*');

module.exports = { findAll, findById, create, update };
