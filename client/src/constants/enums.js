export const CITIZEN_STATUS = ['active', 'deceased', 'migrated_out', 'inactive'];

export const GENDER = ['L', 'P'];

export const BLOOD_TYPE = ['A', 'B', 'AB', 'O', 'A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-'];

export const RELIGION = ['Islam', 'Kristen', 'Katolik', 'Hindu', 'Budha', 'Konghucu', 'Kepercayaan'];

export const MARITAL_STATUS = ['Belum Kawin', 'Kawin', 'Cerai Hidup', 'Cerai Mati'];

export const FAMILY_RELATIONSHIP = ['Kepala Keluarga', 'Suami', 'Istri', 'Anak', 'Menantu', 'Cucu', 'Orang Tua', 'Mertua', 'Famili Lain', 'Pembantu', 'Lainnya'];

export const EDUCATION_LEVEL = [
    'Tidak/Belum Sekolah',
    'Belum Tamat SD/Sederajat',
    'Tamat SD/Sederajat',
    'SLTP/Sederajat',
    'SLTA/Sederajat',
    'Diploma I/II',
    'Akademi/Diploma III/Sarjana Muda',
    'Diploma IV/Strata I',
    'Strata II',
    'Strata III'
];

export const NATIONALITY = ['WNI', 'WNA'];

export const MIGRATION_TYPE = ['Masuk', 'Keluar'];

export const LETTER_STATUS = ['Pending', 'Approved', 'Rejected'];

export const ROLE = ['admin', 'operator', 'kepala_desa', 'user'];

export const BIRTH_TYPE = ['Tunggal', 'Kembar 2', 'Kembar 3', 'Kembar 4'];

export const BIRTH_ATTENDANT = ['Dokter', 'Bidan', 'Dukun', 'Lainnya'];

export const DEATH_CAUSE = ['Sakit', 'Kecelakaan', 'Bunuh Diri', 'Lainnya'];

export const AUDIT_ACTIONS = ['CREATE', 'UPDATE', 'DELETE', 'LOGIN', 'LOGIN_FAILURE', 'LOGOUT', 'APPROVE', 'REJECT', 'GENERATE', 'REVOKE'];

export const LETTER_TEMPLATE_CODES = {
    SKD: 'SKD',   // Surat Keterangan Domisili
    SKU: 'SKU',   // Surat Keterangan Usaha
    SKTM: 'SKTM', // Surat Keterangan Tidak Mampu
    SKL: 'SKL',   // Surat Keterangan Kelahiran
    SKKM: 'SKKM', // Surat Keterangan Kematian
    SP: 'SP',     // Surat Pengantar
    SKBM: 'SKBM', // Surat Keterangan Belum Menikah
    SKP: 'SKP',   // Surat Keterangan Pindah
};
