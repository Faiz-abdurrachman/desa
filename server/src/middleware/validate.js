'use strict';

const { ValidationError } = require('../shared/errors/AppError');

/**
 * Joi schema validation middleware factory
 * @param {Object} schema - Joi schema with optional body, query, params
 * @returns {Function} Express middleware
 */
const validate = (schema) => (req, res, next) => {
    const errors = [];

    if (schema.body) {
        const { error } = schema.body.validate(req.body, { abortEarly: false });
        if (error) {
            errors.push(...error.details.map((d) => ({ field: d.path.join('.'), message: d.message })));
        }
    }

    if (schema.query) {
        const { error } = schema.query.validate(req.query, { abortEarly: false });
        if (error) {
            errors.push(...error.details.map((d) => ({ field: d.path.join('.'), message: d.message })));
        }
    }

    if (schema.params) {
        const { error } = schema.params.validate(req.params, { abortEarly: false });
        if (error) {
            errors.push(...error.details.map((d) => ({ field: d.path.join('.'), message: d.message })));
        }
    }

    if (errors.length > 0) {
        return next(new ValidationError('Validasi gagal', errors));
    }

    return next();
};

module.exports = validate;
