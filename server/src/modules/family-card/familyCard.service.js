'use strict';

const familyCardRepository = require('./familyCard.repository');
const citizenRepository = require('../citizen/citizen.repository');
const { paginate } = require('../../shared/utils/pagination');
const { validateKKNumber } = require('../../shared/utils/nikValidator');
const {
    NotFoundError, ConflictError, ValidationError, BadRequestError,
} = require('../../shared/errors/AppError');
const { FAMILY_RELATIONSHIP } = require('../../shared/constants/enums');

const listFamilyCards = async ({ page, limit, search }) => {
    const { data, total } = await familyCardRepository.findAll({ page, limit, search });
    return { data, meta: paginate(page, limit, total) };
};

const getFamilyCardById = async (id) => {
    const fc = await familyCardRepository.findById(id);
    if (!fc) throw new NotFoundError('Kartu Keluarga tidak ditemukan');
    const members = await familyCardRepository.findMembers(id);
    return { ...fc, members };
};

const createFamilyCard = async (data, userId) => {
    const kkValidation = validateKKNumber(data.kk_number);
    if (!kkValidation.valid) throw new ValidationError(kkValidation.error);

    const existing = await familyCardRepository.findByKkNumber(data.kk_number);
    if (existing) throw new ConflictError(`Nomor KK ${data.kk_number} sudah terdaftar`);

    const head = await citizenRepository.findById(data.head_citizen_id);
    if (!head) throw new NotFoundError('Kepala Keluarga tidak ditemukan');

    const [fc] = await familyCardRepository.create({ ...data, created_by: userId, updated_by: userId });

    // Add head as member
    await familyCardRepository.addMember({
        family_card_id: fc.id,
        citizen_id: data.head_citizen_id,
        relationship: FAMILY_RELATIONSHIP.KEPALA_KELUARGA,
    });

    return fc;
};

const updateFamilyCard = async (id, data, userId) => {
    const existing = await familyCardRepository.findById(id);
    if (!existing) throw new NotFoundError('Kartu Keluarga tidak ditemukan');
    const [updated] = await familyCardRepository.update(id, { ...data, updated_by: userId });
    return updated;
};

const addMember = async (familyCardId, citizenId, relationship, userId) => {
    const fc = await familyCardRepository.findById(familyCardId);
    if (!fc) throw new NotFoundError('Kartu Keluarga tidak ditemukan');

    const citizen = await citizenRepository.findById(citizenId);
    if (!citizen) throw new NotFoundError('Penduduk tidak ditemukan');

    if (relationship === FAMILY_RELATIONSHIP.KEPALA_KELUARGA) {
        const existingHead = await familyCardRepository.findMembers(familyCardId);
        if (existingHead.some((m) => m.relationship === FAMILY_RELATIONSHIP.KEPALA_KELUARGA)) {
            throw new ConflictError('Kartu Keluarga sudah memiliki Kepala Keluarga');
        }
    }

    const [member] = await familyCardRepository.addMember({
        family_card_id: familyCardId,
        citizen_id: citizenId,
        relationship,
    });
    return member;
};

const removeMember = async (familyCardId, citizenId) => {
    const fc = await familyCardRepository.findById(familyCardId);
    if (!fc) throw new NotFoundError('Kartu Keluarga tidak ditemukan');
    await familyCardRepository.removeMember(familyCardId, citizenId);
    return { message: 'Anggota berhasil dihapus dari KK' };
};

module.exports = { listFamilyCards, getFamilyCardById, createFamilyCard, updateFamilyCard, addMember, removeMember };
