'use strict';

const express = require('express');
const familyCardController = require('./familyCard.controller');
const authenticate = require('../../middleware/authenticate');
const authorize = require('../../middleware/authorize');

const router = express.Router();
router.use(authenticate);

router.get('/', authorize('family_card:read'), familyCardController.list);
router.get('/:id', authorize('family_card:read'), familyCardController.getById);
router.post('/', authorize('family_card:create'), familyCardController.create);
router.put('/:id', authorize('family_card:update'), familyCardController.update);
router.post('/:id/members', authorize('family_card:update'), familyCardController.addMember);
router.delete('/:id/members/:citizenId', authorize('family_card:update'), familyCardController.removeMember);

module.exports = router;
