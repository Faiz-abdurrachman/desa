'use strict';

const db = require('../../config/database');

const findAll = ({ page = 1, limit = 20, filters = {} }) => {
    const offset = (page - 1) * limit;
    const query = db('letters as l')
        .join('citizens as c', 'l.citizen_id', 'c.id')
        .leftJoin('letter_templates as lt', 'l.template_id', 'lt.id')
        .leftJoin('users as u', 'l.issued_by', 'u.id')
        .select(
            'l.id', 'l.letter_number', 'l.purpose', 'l.status',
            'l.issued_at', 'l.created_at', 'l.pdf_url',
            'c.full_name as citizen_name', 'c.nik as citizen_nik',
            'lt.name as template_name', 'lt.code as template_code',
            'u.full_name as issued_by_name'
        );

    if (filters.status) query.where('l.status', filters.status);
    if (filters.citizen_id) query.where('l.citizen_id', filters.citizen_id);
    if (filters.template_code) query.where('lt.code', filters.template_code);

    const countQuery = query.clone().clearSelect().count('l.id as total').first();
    return Promise.all([
        query.clone().orderBy('l.created_at', 'desc').limit(limit).offset(offset),
        countQuery,
    ]).then(([data, c]) => ({ data, total: parseInt(c.total, 10) }));
};

const findById = (id) =>
    db('letters as l')
        .join('citizens as c', 'l.citizen_id', 'c.id')
        .leftJoin('letter_templates as lt', 'l.template_id', 'lt.id')
        .select('l.*', 'c.full_name as citizen_name', 'lt.name as template_name')
        .where('l.id', id)
        .first();

const findTemplateByCode = (code) =>
    db('letter_templates').where({ code, is_active: true }).first();

const getNextSequence = async (templateCode, year) => {
    const result = await db.raw(`
    SELECT COUNT(*) + 1 as next_seq
    FROM letters l
    JOIN letter_templates lt ON l.template_id = lt.id
    WHERE lt.code = ? AND EXTRACT(YEAR FROM l.created_at) = ?
  `, [templateCode, year]);
    return parseInt(result.rows[0].next_seq, 10);
};

const create = (data) => db('letters').insert(data).returning('*');

const update = (id, data) =>
    db('letters').where({ id }).update({ ...data, updated_at: db.fn.now() }).returning('*');

module.exports = { findAll, findById, findTemplateByCode, getNextSequence, create, update };
