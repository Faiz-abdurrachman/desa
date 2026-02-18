'use strict';

const birthRepository = require('./birth.repository');
const citizenRepository = require('../citizen/citizen.repository');
const familyCardRepository = require('../family-card/familyCard.repository');
const { paginate } = require('../../shared/utils/pagination');
const { NotFoundError, BadRequestError } = require('../../shared/errors/AppError');
const { CITIZEN_STATUS } = require('../../shared/constants/enums');
const db = require('../../config/database');

const listBirths = async ({ page, limit }) => {
    const { data, total } = await birthRepository.findAll({ page, limit });
    return { data, meta: paginate(page, limit, total) };
};

const getBirthById = async (id) => {
    const birth = await birthRepository.findById(id);
    if (!birth) throw new NotFoundError('Data kelahiran tidak ditemukan');
    return birth;
};

const registerBirth = async (data, userId) => {
    const { mother_citizen_id, father_citizen_id, child_data } = data;

    const mother = await citizenRepository.findById(mother_citizen_id);
    if (!mother) throw new NotFoundError('Data ibu tidak ditemukan');

    // Create child citizen record
    const childNik = child_data.nik || null; // May be null pending Dukcapil
    const [child] = await citizenRepository.create({
        ...child_data,
        mother_nik: mother.nik,
        father_nik: father_citizen_id ? (await citizenRepository.findById(father_citizen_id))?.nik : null,
        status: CITIZEN_STATUS.ACTIVE,
        created_by: userId,
        updated_by: userId,
    });

    // Auto-link to mother's KK
    const motherMembership = await familyCardRepository.findActiveMembership(mother_citizen_id);
    if (motherMembership) {
        await familyCardRepository.addMember({
            family_card_id: motherMembership.family_card_id,
            citizen_id: child.id,
            relationship: 'Anak',
        });
    }

    // Create birth record
    const [birth] = await birthRepository.create({
        child_citizen_id: child.id,
        mother_citizen_id,
        father_citizen_id: father_citizen_id || null,
        reporter_citizen_id: data.reporter_citizen_id || null,
        birth_date: child_data.birth_date,
        birth_time: data.birth_time || null,
        birth_place_detail: data.birth_place_detail,
        birth_type: data.birth_type,
        birth_order: data.birth_order,
        birth_weight_grams: data.birth_weight_grams || null,
        birth_length_cm: data.birth_length_cm || null,
        birth_attendant: data.birth_attendant,
        birth_certificate_no: data.birth_certificate_no || null,
        notes: data.notes || null,
        created_by: userId,
    });

    return { birth, child };
};

module.exports = { listBirths, getBirthById, registerBirth };
