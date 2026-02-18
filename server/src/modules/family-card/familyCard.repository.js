'use strict';

const db = require('../../config/database');

const findAll = ({ page = 1, limit = 20, search = '' }) => {
    const offset = (page - 1) * limit;
    const query = db('family_cards as fc')
        .join('citizens as c', 'fc.head_citizen_id', 'c.id')
        .select(
            'fc.*',
            'c.full_name as head_name',
            'c.nik as head_nik'
        )
        .where('fc.is_active', true);

    if (search) {
        query.where((qb) => {
            qb.where('fc.kk_number', 'like', `%${search}%`)
                .orWhereRaw('c.full_name ILIKE ?', [`%${search}%`]);
        });
    }

    const countQuery = query.clone().clearSelect().count('fc.id as total').first();

    return Promise.all([
        query.clone().orderBy('fc.created_at', 'desc').limit(limit).offset(offset),
        countQuery,
    ]).then(([data, countResult]) => ({ data, total: parseInt(countResult.total, 10) }));
};

const findById = (id) =>
    db('family_cards as fc')
        .join('citizens as c', 'fc.head_citizen_id', 'c.id')
        .select('fc.*', 'c.full_name as head_name', 'c.nik as head_nik')
        .where('fc.id', id)
        .first();

const findByKkNumber = (kkNumber) =>
    db('family_cards').where({ kk_number: kkNumber }).first();

const findMembers = (familyCardId) =>
    db('family_card_members as fcm')
        .join('citizens as c', 'fcm.citizen_id', 'c.id')
        .select(
            'fcm.id', 'fcm.relationship', 'fcm.joined_at', 'fcm.is_active',
            'c.id as citizen_id', 'c.nik', 'c.full_name', 'c.gender',
            'c.birth_date', 'c.occupation', 'c.status'
        )
        .where({ 'fcm.family_card_id': familyCardId, 'fcm.is_active': true })
        .orderBy('fcm.relationship', 'asc');

const create = (data) => db('family_cards').insert(data).returning('*');

const update = (id, data) =>
    db('family_cards').where({ id }).update({ ...data, updated_at: db.fn.now() }).returning('*');

const addMember = (memberData) => db('family_card_members').insert(memberData).returning('*');

const removeMember = (familyCardId, citizenId) =>
    db('family_card_members')
        .where({ family_card_id: familyCardId, citizen_id: citizenId, is_active: true })
        .update({ is_active: false, left_at: db.fn.now() });

const findActiveMembership = (citizenId) =>
    db('family_card_members').where({ citizen_id: citizenId, is_active: true }).first();

module.exports = {
    findAll, findById, findByKkNumber, findMembers,
    create, update, addMember, removeMember, findActiveMembership,
};
