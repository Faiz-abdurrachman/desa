'use strict';

const db = require('../../config/database');

/**
 * Citizen Repository — handles citizens table
 */

const SAFE_COLUMNS = [
    'id', 'nik', 'full_name', 'birth_place', 'birth_date', 'gender', 'blood_type',
    'religion', 'marital_status', 'education_level', 'occupation', 'nationality',
    'address', 'rt', 'rw', 'kelurahan', 'kecamatan', 'kabupaten', 'provinsi',
    'postal_code', 'phone', 'mother_nik', 'father_nik', 'status', 'photo_url',
    'notes', 'created_by', 'updated_by', 'created_at', 'updated_at', 'deleted_at',
];

/**
 * Find all citizens with pagination and filters
 */
const findAll = ({ page = 1, limit = 20, filters = {}, search = '' }) => {
    const offset = (page - 1) * limit;
    const query = db('citizens').select(SAFE_COLUMNS).whereNull('deleted_at');

    if (search) {
        query.where((qb) => {
            qb.where('nik', 'like', `%${search}%`)
                .orWhereRaw('full_name ILIKE ?', [`%${search}%`]);
        });
    }

    if (filters.status) query.where({ status: filters.status });
    if (filters.gender) query.where({ gender: filters.gender });
    if (filters.religion) query.where({ religion: filters.religion });
    if (filters.marital_status) query.where({ marital_status: filters.marital_status });
    if (filters.rt) query.where({ rt: filters.rt });
    if (filters.rw) query.where({ rw: filters.rw });
    if (filters.age_min) {
        const maxDate = new Date();
        maxDate.setFullYear(maxDate.getFullYear() - parseInt(filters.age_min, 10));
        query.where('birth_date', '<=', maxDate.toISOString().split('T')[0]);
    }
    if (filters.age_max) {
        const minDate = new Date();
        minDate.setFullYear(minDate.getFullYear() - parseInt(filters.age_max, 10) - 1);
        query.where('birth_date', '>=', minDate.toISOString().split('T')[0]);
    }

    const countQuery = query.clone().clearSelect().count('* as total').first();

    return Promise.all([
        query.clone().orderBy('full_name', 'asc').limit(limit).offset(offset),
        countQuery,
    ]).then(([rows, countResult]) => ({
        data: rows,
        total: parseInt(countResult.total, 10),
    }));
};

/**
 * Find citizen by ID
 */
const findById = (id) =>
    db('citizens').select(SAFE_COLUMNS).where({ id }).whereNull('deleted_at').first();

/**
 * Find citizen by NIK
 */
const findByNik = (nik) =>
    db('citizens').select(SAFE_COLUMNS).where({ nik }).whereNull('deleted_at').first();

/**
 * Create a new citizen
 */
const create = (data) =>
    db('citizens').insert(data).returning(SAFE_COLUMNS);

/**
 * Update citizen
 */
const update = (id, data) =>
    db('citizens').where({ id }).update({ ...data, updated_at: db.fn.now() }).returning(SAFE_COLUMNS);

/**
 * Soft delete citizen
 */
const softDelete = (id, userId) =>
    db('citizens').where({ id }).update({
        deleted_at: db.fn.now(),
        updated_by: userId,
        updated_at: db.fn.now(),
    });

/**
 * Count citizens by status
 */
const countByStatus = () =>
    db('citizens')
        .whereNull('deleted_at')
        .select('status')
        .count('* as count')
        .groupBy('status');

module.exports = {
    findAll,
    findById,
    findByNik,
    create,
    update,
    softDelete,
    countByStatus,
};
