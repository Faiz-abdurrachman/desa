'use strict';

const db = require('../../config/database');

const findAll = ({ page = 1, limit = 20 }) => {
    const offset = (page - 1) * limit;
    const query = db('births as b')
        .leftJoin('citizens as child', 'b.child_citizen_id', 'child.id')
        .leftJoin('citizens as mother', 'b.mother_citizen_id', 'mother.id')
        .leftJoin('citizens as father', 'b.father_citizen_id', 'father.id')
        .select(
            'b.*',
            'child.full_name as child_name', 'child.nik as child_nik',
            'mother.full_name as mother_name', 'father.full_name as father_name'
        );

    const countQuery = query.clone().clearSelect().count('b.id as total').first();
    return Promise.all([
        query.clone().orderBy('b.birth_date', 'desc').limit(limit).offset(offset),
        countQuery,
    ]).then(([data, c]) => ({ data, total: parseInt(c.total, 10) }));
};

const findById = (id) => db('births').where({ id }).first();

const create = (data) => db('births').insert(data).returning('*');

module.exports = { findAll, findById, create };
