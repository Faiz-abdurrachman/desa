'use strict';

const letterService = require('./letter.service');
const asyncHandler = require('../../shared/utils/asyncHandler');
const path = require('path');
const fs = require('fs');
const config = require('../../config');

const list = asyncHandler(async (req, res) => {
    const { page, limit, ...filters } = req.query;
    const result = await letterService.listLetters({ page, limit, filters });
    return res.json({ success: true, ...result });
});

const getById = asyncHandler(async (req, res) => {
    const letter = await letterService.getLetterById(req.params.id);
    return res.json({ success: true, data: letter });
});

const generate = asyncHandler(async (req, res) => {
    const { template_code, citizen_id, extra_data, purpose } = req.body;
    const letter = await letterService.generateLetter(
        template_code, citizen_id, extra_data, purpose, req.user.userId
    );
    return res.status(201).json({ success: true, data: letter });
});

const getPdf = asyncHandler(async (req, res) => {
    const letter = await letterService.getLetterById(req.params.id);
    if (!letter.pdf_url) {
        return res.status(404).json({ success: false, error: { code: 'PDF_NOT_FOUND', message: 'PDF belum tersedia' } });
    }
    const pdfPath = path.join(process.cwd(), letter.pdf_url);
    if (!fs.existsSync(pdfPath)) {
        return res.status(404).json({ success: false, error: { code: 'PDF_NOT_FOUND', message: 'File PDF tidak ditemukan' } });
    }
    res.setHeader('Content-Type', 'application/pdf');
    res.setHeader('Content-Disposition', `attachment; filename="${letter.letter_number.replace(/\//g, '-')}.pdf"`);
    return fs.createReadStream(pdfPath).pipe(res);
});

const revoke = asyncHandler(async (req, res) => {
    const { revoke_reason } = req.body;
    const letter = await letterService.revokeLetter(req.params.id, revoke_reason, req.user.userId);
    return res.json({ success: true, data: letter });
});

module.exports = { list, getById, generate, getPdf, revoke };
