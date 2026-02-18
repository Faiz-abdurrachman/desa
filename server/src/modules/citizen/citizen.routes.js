'use strict';

const express = require('express');
const citizenController = require('./citizen.controller');
const authenticate = require('../../middleware/authenticate');
const authorize = require('../../middleware/authorize');
const validate = require('../../middleware/validate');
const {
    createCitizenSchema,
    updateCitizenSchema,
    listCitizenSchema,
    idParamSchema,
} = require('./citizen.validation');

const router = express.Router();

router.use(authenticate);

router.get('/', authorize('citizen:read'), validate(listCitizenSchema), citizenController.list);
router.get('/:id', authorize('citizen:read'), validate(idParamSchema), citizenController.getById);
router.post('/', authorize('citizen:create'), validate(createCitizenSchema), citizenController.create);
router.put('/:id', authorize('citizen:update'), validate({ ...idParamSchema, ...updateCitizenSchema }), citizenController.update);
router.delete('/:id', authorize('citizen:delete'), validate(idParamSchema), citizenController.remove);

module.exports = router;
