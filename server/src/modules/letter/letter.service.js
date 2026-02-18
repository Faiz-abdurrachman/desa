'use strict';

const Handlebars = require('handlebars');
const path = require('path');
const fs = require('fs').promises;
const letterRepository = require('./letter.repository');
const citizenRepository = require('../citizen/citizen.repository');
const { paginate } = require('../../shared/utils/pagination');
const { NotFoundError, BadRequestError } = require('../../shared/errors/AppError');
const config = require('../../config');

// Roman numeral helper for month
const ROMAN_MONTHS = ['I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII', 'IX', 'X', 'XI', 'XII'];

/**
 * Generate sequential letter number
 */
const generateLetterNumber = async (templateCode, templateId) => {
    const now = new Date();
    const year = now.getFullYear();
    const month = ROMAN_MONTHS[now.getMonth()];
    const seq = await letterRepository.getNextSequence(templateCode, year);
    return `${String(seq).padStart(3, '0')}/${templateCode}/${month}/${year}`;
};

/**
 * Format date to Indonesian format
 */
const formatDateIndonesian = (date) => {
    const d = new Date(date);
    const months = ['Januari', 'Februari', 'Maret', 'April', 'Mei', 'Juni',
        'Juli', 'Agustus', 'September', 'Oktober', 'November', 'Desember'];
    return `${d.getDate()} ${months[d.getMonth()]} ${d.getFullYear()}`;
};

/**
 * List letters with pagination
 */
const listLetters = async ({ page, limit, filters }) => {
    const { data, total } = await letterRepository.findAll({ page, limit, filters });
    return { data, meta: paginate(page, limit, total) };
};

/**
 * Get letter by ID
 */
const getLetterById = async (id) => {
    const letter = await letterRepository.findById(id);
    if (!letter) throw new NotFoundError('Surat tidak ditemukan');
    return letter;
};

/**
 * Generate a letter from template
 */
const generateLetter = async (templateCode, citizenId, extraData, purpose, userId) => {
    const template = await letterRepository.findTemplateByCode(templateCode);
    if (!template) throw new NotFoundError(`Template surat ${templateCode} tidak ditemukan`);

    const citizen = await citizenRepository.findById(citizenId);
    if (!citizen) throw new NotFoundError('Penduduk tidak ditemukan');

    const letterNumber = await generateLetterNumber(templateCode, template.id);
    const now = new Date();

    // Compile Handlebars template
    const hbsTemplate = Handlebars.compile(template.body_template);
    const generatedHtml = hbsTemplate({
        citizen: {
            ...citizen,
            birth_date_formatted: formatDateIndonesian(citizen.birth_date),
        },
        letter: {
            number: letterNumber,
            date: formatDateIndonesian(now),
            purpose,
        },
        village: config.village,
        extra: extraData || {},
    });

    // Generate PDF using Puppeteer
    let pdfUrl = null;
    try {
        const puppeteer = require('puppeteer');
        const browser = await puppeteer.launch({
            headless: 'new',
            args: ['--no-sandbox', '--disable-setuid-sandbox'],
        });
        const page = await browser.newPage();
        await page.setContent(generatedHtml, { waitUntil: 'networkidle0' });

        const pdfDir = path.join(process.cwd(), config.upload.dir, 'letters');
        await fs.mkdir(pdfDir, { recursive: true });

        const pdfFilename = `${letterNumber.replace(/\//g, '-')}-${Date.now()}.pdf`;
        const pdfPath = path.join(pdfDir, pdfFilename);

        await page.pdf({
            path: pdfPath,
            format: 'A4',
            margin: { top: '20mm', right: '20mm', bottom: '20mm', left: '25mm' },
            printBackground: true,
        });
        await browser.close();

        pdfUrl = `/uploads/letters/${pdfFilename}`;
    } catch (err) {
        // PDF generation failure is non-fatal; letter is still saved as HTML
        console.error('PDF generation failed:', err.message);
    }

    const [letter] = await letterRepository.create({
        letter_number: letterNumber,
        template_id: template.id,
        citizen_id: citizenId,
        purpose,
        extra_data: extraData ? JSON.stringify(extraData) : null,
        generated_html: generatedHtml,
        pdf_url: pdfUrl,
        status: 'issued',
        issued_at: now,
        issued_by: userId,
        created_by: userId,
    });

    return letter;
};

/**
 * Revoke a letter
 */
const revokeLetter = async (id, revokeReason, userId) => {
    const letter = await letterRepository.findById(id);
    if (!letter) throw new NotFoundError('Surat tidak ditemukan');
    if (letter.status === 'revoked') throw new BadRequestError('Surat sudah dicabut');

    const [updated] = await letterRepository.update(id, {
        status: 'revoked',
        revoked_at: new Date(),
        revoke_reason: revokeReason,
    });
    return updated;
};

module.exports = { listLetters, getLetterById, generateLetter, revokeLetter };
