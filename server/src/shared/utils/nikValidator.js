'use strict';

/**
 * Validates Indonesian NIK (Nomor Induk Kependudukan)
 * NIK format: 16 digits
 * - Digits 1-6: Area code (province 2, regency 2, sub-district 2)
 * - Digits 7-12: Birth date (DDMMYY, female adds 40 to DD)
 * - Digits 13-16: Sequence number
 * @param {string} nik
 * @returns {{ valid: boolean, error?: string }}
 */
const validateNIK = (nik) => {
    if (!nik) return { valid: false, error: 'NIK tidak boleh kosong' };

    const nikStr = String(nik).trim();

    if (!/^\d{16}$/.test(nikStr)) {
        return { valid: false, error: 'NIK harus terdiri dari 16 digit angka' };
    }

    // Area code validation (first 6 digits, non-zero)
    const areaCode = nikStr.substring(0, 6);
    if (areaCode === '000000') {
        return { valid: false, error: 'Kode wilayah NIK tidak valid' };
    }

    // Birth date validation (digits 7-12)
    const birthDatePart = nikStr.substring(6, 12);
    let day = parseInt(birthDatePart.substring(0, 2), 10);
    const month = parseInt(birthDatePart.substring(2, 4), 10);
    const year = parseInt(birthDatePart.substring(4, 6), 10);

    // Female: day + 40
    const isFemale = day > 40;
    if (isFemale) day -= 40;

    if (day < 1 || day > 31) {
        return { valid: false, error: 'Tanggal lahir pada NIK tidak valid' };
    }
    if (month < 1 || month > 12) {
        return { valid: false, error: 'Bulan lahir pada NIK tidak valid' };
    }

    // Sequence number (last 4 digits, non-zero)
    const sequence = nikStr.substring(12, 16);
    if (sequence === '0000') {
        return { valid: false, error: 'Nomor urut NIK tidak valid' };
    }

    return { valid: true, gender: isFemale ? 'P' : 'L' };
};

/**
 * Validates KK Number (16 digits)
 * @param {string} kkNumber
 * @returns {{ valid: boolean, error?: string }}
 */
const validateKKNumber = (kkNumber) => {
    if (!kkNumber) return { valid: false, error: 'Nomor KK tidak boleh kosong' };
    const kkStr = String(kkNumber).trim();
    if (!/^\d{16}$/.test(kkStr)) {
        return { valid: false, error: 'Nomor KK harus terdiri dari 16 digit angka' };
    }
    return { valid: true };
};

module.exports = { validateNIK, validateKKNumber };
