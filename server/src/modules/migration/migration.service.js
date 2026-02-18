'use strict';

const migrationRepository = require('./migration.repository');
const citizenRepository = require('../citizen/citizen.repository');
const { paginate } = require('../../shared/utils/pagination');
const { NotFoundError, BadRequestError } = require('../../shared/errors/AppError');
const { CITIZEN_STATUS, MIGRATION_STATUS, MIGRATION_TYPE } = require('../../shared/constants/enums');

const listMigrations = async ({ page, limit, filters }) => {
    const { data, total } = await migrationRepository.findAll({ page, limit, filters });
    return { data, meta: paginate(page, limit, total) };
};

const getMigrationById = async (id) => {
    const migration = await migrationRepository.findById(id);
    if (!migration) throw new NotFoundError('Data mutasi tidak ditemukan');
    return migration;
};

const createMigration = async (data, userId) => {
    const citizen = await citizenRepository.findById(data.citizen_id);
    if (!citizen) throw new NotFoundError('Penduduk tidak ditemukan');

    const [migration] = await migrationRepository.create({
        ...data,
        status: MIGRATION_STATUS.PENDING,
        created_by: userId,
    });
    return migration;
};

const approveMigration = async (id, userId) => {
    const migration = await migrationRepository.findById(id);
    if (!migration) throw new NotFoundError('Data mutasi tidak ditemukan');
    if (migration.status !== MIGRATION_STATUS.PENDING) {
        throw new BadRequestError('Mutasi sudah diproses sebelumnya');
    }

    // Update citizen status if migration out
    if (migration.migration_type === MIGRATION_TYPE.OUT) {
        await citizenRepository.update(migration.citizen_id, {
            status: CITIZEN_STATUS.MIGRATED_OUT,
            updated_by: userId,
        });
    }

    const [updated] = await migrationRepository.update(id, {
        status: MIGRATION_STATUS.APPROVED,
        approved_by: userId,
        approved_at: new Date(),
    });
    return updated;
};

const rejectMigration = async (id, rejectionReason, userId) => {
    const migration = await migrationRepository.findById(id);
    if (!migration) throw new NotFoundError('Data mutasi tidak ditemukan');
    if (migration.status !== MIGRATION_STATUS.PENDING) {
        throw new BadRequestError('Mutasi sudah diproses sebelumnya');
    }

    const [updated] = await migrationRepository.update(id, {
        status: MIGRATION_STATUS.REJECTED,
        rejection_reason: rejectionReason,
        approved_by: userId,
        approved_at: new Date(),
    });
    return updated;
};

module.exports = { listMigrations, getMigrationById, createMigration, approveMigration, rejectMigration };
