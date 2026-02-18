'use strict';

const Joi = require('joi');

const loginSchema = {
    body: Joi.object({
        username: Joi.string().min(3).max(50).required().messages({
            'string.empty': 'Username tidak boleh kosong',
            'any.required': 'Username diperlukan',
        }),
        password: Joi.string().min(8).required().messages({
            'string.empty': 'Password tidak boleh kosong',
            'string.min': 'Password minimal 8 karakter',
            'any.required': 'Password diperlukan',
        }),
    }),
};

const createUserSchema = {
    body: Joi.object({
        username: Joi.string().alphanum().min(3).max(50).required(),
        email: Joi.string().email().required(),
        password: Joi.string()
            .min(8)
            .pattern(/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&])[A-Za-z\d@$!%*?&]/)
            .required()
            .messages({
                'string.pattern.base': 'Password harus mengandung huruf besar, huruf kecil, angka, dan karakter khusus',
            }),
        full_name: Joi.string().min(2).max(100).required(),
        role: Joi.string().valid('admin', 'staff', 'kepala_desa').required(),
    }),
};

const updateUserSchema = {
    body: Joi.object({
        email: Joi.string().email(),
        full_name: Joi.string().min(2).max(100),
        role: Joi.string().valid('admin', 'staff', 'kepala_desa'),
        is_active: Joi.boolean(),
        password: Joi.string()
            .min(8)
            .pattern(/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&])[A-Za-z\d@$!%*?&]/),
    }).min(1),
};

module.exports = { loginSchema, createUserSchema, updateUserSchema };
