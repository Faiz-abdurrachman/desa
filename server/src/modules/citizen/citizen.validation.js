'use strict';

const Joi = require('joi');
const { RELIGION, MARITAL_STATUS, EDUCATION_LEVEL, CITIZEN_STATUS } = require('../../shared/constants/enums');

const citizenBodySchema = Joi.object({
    nik: Joi.string().length(16).pattern(/^\d+$/).required().messages({
        'string.length': 'NIK harus 16 digit',
        'string.pattern.base': 'NIK hanya boleh berisi angka',
    }),
    full_name: Joi.string().min(2).max(100).required(),
    birth_place: Joi.string().min(2).max(100).required(),
    birth_date: Joi.date().iso().max('now').required(),
    gender: Joi.string().valid('L', 'P').required(),
    blood_type: Joi.string().valid('A', 'B', 'AB', 'O').allow(null, ''),
    religion: Joi.string().valid(...Object.values(RELIGION)).required(),
    marital_status: Joi.string().valid(...Object.values(MARITAL_STATUS)).required(),
    education_level: Joi.string().valid(...EDUCATION_LEVEL).required(),
    occupation: Joi.string().max(100).allow(null, ''),
    nationality: Joi.string().valid('WNI', 'WNA').default('WNI'),
    address: Joi.string().required(),
    rt: Joi.string().max(3).required(),
    rw: Joi.string().max(3).required(),
    kelurahan: Joi.string().max(100).required(),
    kecamatan: Joi.string().max(100).required(),
    kabupaten: Joi.string().max(100).required(),
    provinsi: Joi.string().max(100).required(),
    postal_code: Joi.string().length(5).allow(null, ''),
    phone: Joi.string().max(15).allow(null, ''),
    mother_nik: Joi.string().length(16).pattern(/^\d+$/).allow(null, ''),
    father_nik: Joi.string().length(16).pattern(/^\d+$/).allow(null, ''),
    notes: Joi.string().allow(null, ''),
});

const createCitizenSchema = { body: citizenBodySchema };

const updateCitizenSchema = {
    body: citizenBodySchema.fork(
        ['nik', 'full_name', 'birth_place', 'birth_date', 'gender', 'religion', 'marital_status', 'education_level', 'address', 'rt', 'rw', 'kelurahan', 'kecamatan', 'kabupaten', 'provinsi'],
        (schema) => schema.optional()
    )
};

const listCitizenSchema = {
    query: Joi.object({
        page: Joi.number().integer().min(1).default(1),
        limit: Joi.number().integer().min(1).max(100).default(20),
        search: Joi.string().allow(''),
        status: Joi.string().valid(...Object.values(CITIZEN_STATUS)),
        gender: Joi.string().valid('L', 'P'),
        religion: Joi.string(),
        marital_status: Joi.string(),
        rt: Joi.string(),
        rw: Joi.string(),
        age_min: Joi.number().integer().min(0),
        age_max: Joi.number().integer().min(0),
    }),
};

const idParamSchema = {
    params: Joi.object({
        id: Joi.string().uuid().required(),
    }),
};

module.exports = { createCitizenSchema, updateCitizenSchema, listCitizenSchema, idParamSchema };
