'use strict';

const CITIZEN_STATUS = {
    ACTIVE: 'active',
    DECEASED: 'deceased',
    MIGRATED_OUT: 'migrated_out',
    INACTIVE: 'inactive',
};

const GENDER = {
    MALE: 'L',
    FEMALE: 'P',
};

const BLOOD_TYPE = ['A', 'B', 'AB', 'O'];

const RELIGION = {
    ISLAM: 'Islam',
    KRISTEN: 'Kristen',
    KATOLIK: 'Katolik',
    HINDU: 'Hindu',
    BUDHA: 'Budha',
    KONGHUCU: 'Konghucu',
    KEPERCAYAAN: 'Kepercayaan',
};

const MARITAL_STATUS = {
    BELUM_KAWIN: 'Belum Kawin',
    KAWIN: 'Kawin',
    CERAI_HIDUP: 'Cerai Hidup',
    CERAI_MATI: 'Cerai Mati',
};

const EDUCATION_LEVEL = [
    'Tidak/Belum Sekolah',
    'Belum Tamat SD/Sederajat',
    'Tamat SD/Sederajat',
    'SLTP/Sederajat',
    'SLTA/Sederajat',
    'Diploma I/II',
    'Akademi/Diploma III/Sarjana Muda',
    'Diploma IV/Strata I',
    'Strata II',
    'Strata III',
];

const NATIONALITY = {
    WNI: 'WNI',
    WNA: 'WNA',
};

const FAMILY_RELATIONSHIP = {
    KEPALA_KELUARGA: 'Kepala Keluarga',
    ISTRI: 'Istri',
    ANAK: 'Anak',
    MERTUA: 'Mertua',
    CUCU: 'Cucu',
    FAMILI_LAIN: 'Famili Lain',
    LAINNYA: 'Lainnya',
};

const BIRTH_TYPE = ['Tunggal', 'Kembar 2', 'Kembar 3', 'Kembar 4'];

const BIRTH_ATTENDANT = ['Dokter', 'Bidan', 'Dukun', 'Lainnya'];

const DEATH_CAUSE = ['Sakit', 'Kecelakaan', 'Bunuh Diri', 'Lainnya'];

const MIGRATION_TYPE = {
    IN: 'in',
    OUT: 'out',
};

const MIGRATION_STATUS = {
    PENDING: 'pending',
    APPROVED: 'approved',
    REJECTED: 'rejected',
};

const LETTER_STATUS = {
    DRAFT: 'draft',
    ISSUED: 'issued',
    REVOKED: 'revoked',
};

const LETTER_TEMPLATE_CODES = {
    SKD: 'SKD',   // Surat Keterangan Domisili
    SKU: 'SKU',   // Surat Keterangan Usaha
    SKTM: 'SKTM', // Surat Keterangan Tidak Mampu
    SKL: 'SKL',   // Surat Keterangan Kelahiran
    SKKM: 'SKKM', // Surat Keterangan Kematian
    SP: 'SP',     // Surat Pengantar
    SKBM: 'SKBM', // Surat Keterangan Belum Menikah
    SKP: 'SKP',   // Surat Keterangan Pindah
};

const AUDIT_ACTIONS = {
    CREATE: 'CREATE',
    UPDATE: 'UPDATE',
    DELETE: 'DELETE',
    LOGIN: 'LOGIN',
    LOGOUT: 'LOGOUT',
    LOGIN_FAILURE: 'LOGIN_FAILURE',
    TOKEN_REFRESH: 'TOKEN_REFRESH',
    EXPORT: 'EXPORT',
};

module.exports = {
    CITIZEN_STATUS,
    GENDER,
    BLOOD_TYPE,
    RELIGION,
    MARITAL_STATUS,
    EDUCATION_LEVEL,
    NATIONALITY,
    FAMILY_RELATIONSHIP,
    BIRTH_TYPE,
    BIRTH_ATTENDANT,
    DEATH_CAUSE,
    MIGRATION_TYPE,
    MIGRATION_STATUS,
    LETTER_STATUS,
    LETTER_TEMPLATE_CODES,
    AUDIT_ACTIONS,
};
