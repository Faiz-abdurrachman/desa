'use strict';

const citizenRepository = require('./citizen.repository');
const { validateNIK } = require('../../shared/utils/nikValidator');
const { paginate } = require('../../shared/utils/pagination');
const {
    NotFoundError,
    ConflictError,
    ValidationError,
    BadRequestError,
} = require('../../shared/errors/AppError');
const { CITIZEN_STATUS } = require('../../shared/constants/enums');

/**
 * List citizens with pagination and filters
 */
const listCitizens = async ({ page, limit, filters, search }) => {
    const { data, total } = await citizenRepository.findAll({ page, limit, filters, search });
    const meta = paginate(page, limit, total);
    return { data, meta };
};

/**
 * Get citizen by ID
 */
const getCitizenById = async (id) => {
    const citizen = await citizenRepository.findById(id);
    if (!citizen) throw new NotFoundError('Penduduk tidak ditemukan');
    return citizen;
};

/**
 * Create a new citizen
 */
const createCitizen = async (data, userId) => {
    // Validate NIK
    const nikValidation = validateNIK(data.nik);
    if (!nikValidation.valid) throw new ValidationError(nikValidation.error);

    // Check NIK uniqueness
    const existing = await citizenRepository.findByNik(data.nik);
    if (existing) throw new ConflictError(`NIK ${data.nik} sudah terdaftar`);

    const citizenData = {
        ...data,
        created_by: userId,
        updated_by: userId,
    };

    const [citizen] = await citizenRepository.create(citizenData);
    return citizen;
};

/**
 * Update citizen
 */
const updateCitizen = async (id, data, userId) => {
    const existing = await citizenRepository.findById(id);
    if (!existing) throw new NotFoundError('Penduduk tidak ditemukan');

    // If NIK is being changed, validate and check uniqueness
    if (data.nik && data.nik !== existing.nik) {
        const nikValidation = validateNIK(data.nik);
        if (!nikValidation.valid) throw new ValidationError(nikValidation.error);

        const nikExists = await citizenRepository.findByNik(data.nik);
        if (nikExists) throw new ConflictError(`NIK ${data.nik} sudah terdaftar`);
    }

    const [updated] = await citizenRepository.update(id, {
        ...data,
        updated_by: userId,
    });
    return updated;
};

/**
 * Soft delete citizen
 */
const deleteCitizen = async (id, userId) => {
    const existing = await citizenRepository.findById(id);
    if (!existing) throw new NotFoundError('Penduduk tidak ditemukan');

    await citizenRepository.softDelete(id, userId);
    return { message: 'Penduduk berhasil dihapus' };
};

module.exports = {
    listCitizens,
    getCitizenById,
    createCitizen,
    updateCitizen,
    deleteCitizen,
};
