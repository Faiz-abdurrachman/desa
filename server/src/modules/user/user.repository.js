'use strict';

const db = require('../../config/database');

const findAll = (filters = {}) => {
    const query = db('users').select(
        'id', 'username', 'email', 'full_name', 'role', 'is_active',
        'last_login_at', 'created_at', 'updated_at'
    );
    if (filters.role) query.where({ role: filters.role });
    if (filters.is_active !== undefined) query.where({ is_active: filters.is_active });
    return query.orderBy('created_at', 'desc');
};

const findById = (id) =>
    db('users').select(
        'id', 'username', 'email', 'full_name', 'role', 'is_active',
        'last_login_at', 'created_at', 'updated_at'
    ).where({ id }).first();

const findByUsername = (username) => db('users').where({ username }).first();
const findByEmail = (email) => db('users').where({ email }).first();

const create = (data) => db('users').insert(data).returning([
    'id', 'username', 'email', 'full_name', 'role', 'is_active', 'created_at',
]);

const update = (id, data) =>
    db('users').where({ id }).update({ ...data, updated_at: db.fn.now() }).returning([
        'id', 'username', 'email', 'full_name', 'role', 'is_active', 'updated_at',
    ]);

module.exports = { findAll, findById, findByUsername, findByEmail, create, update };
