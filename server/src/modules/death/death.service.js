'use strict';

const deathRepository = require('./death.repository');
const citizenRepository = require('../citizen/citizen.repository');
const familyCardRepository = require('../family-card/familyCard.repository');
const { paginate } = require('../../shared/utils/pagination');
const { NotFoundError, BadRequestError } = require('../../shared/errors/AppError');
const { CITIZEN_STATUS } = require('../../shared/constants/enums');

const listDeaths = async ({ page, limit }) => {
    const { data, total } = await deathRepository.findAll({ page, limit });
    return { data, meta: paginate(page, limit, total) };
};

const getDeathById = async (id) => {
    const death = await deathRepository.findById(id);
    if (!death) throw new NotFoundError('Data kematian tidak ditemukan');
    return death;
};

const registerDeath = async (data, userId) => {
    const citizen = await citizenRepository.findById(data.citizen_id);
    if (!citizen) throw new NotFoundError('Penduduk tidak ditemukan');
    if (citizen.status === CITIZEN_STATUS.DECEASED) {
        throw new BadRequestError('Penduduk sudah tercatat meninggal dunia');
    }

    // Update citizen status to deceased
    await citizenRepository.update(data.citizen_id, {
        status: CITIZEN_STATUS.DECEASED,
        updated_by: userId,
    });

    // Remove from active KK membership
    const membership = await familyCardRepository.findActiveMembership(data.citizen_id);
    if (membership) {
        await familyCardRepository.removeMember(membership.family_card_id, data.citizen_id);
    }

    const [death] = await deathRepository.create({ ...data, created_by: userId });
    return death;
};

module.exports = { listDeaths, getDeathById, registerDeath };
