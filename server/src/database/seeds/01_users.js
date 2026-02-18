'use strict';

const bcrypt = require('bcrypt');

exports.seed = async (knex) => {
    // Clear existing data
    await knex('refresh_tokens').del();
    await knex('audit_logs').del();
    await knex('users').del();

    const adminHash = await bcrypt.hash('Admin@SiDesa2026!', 12);
    const staffHash = await bcrypt.hash('Staff@SiDesa2026!', 12);
    const kepalaHash = await bcrypt.hash('Kepala@SiDesa2026!', 12);

    await knex('users').insert([
        {
            username: 'admin',
            email: 'admin@sidesa.id',
            password_hash: adminHash,
            full_name: 'Administrator Sistem',
            role: 'admin',
            is_active: true,
        },
        {
            username: 'staff1',
            email: 'staff1@sidesa.id',
            password_hash: staffHash,
            full_name: 'Budi Santoso',
            role: 'staff',
            is_active: true,
        },
        {
            username: 'kepaladesa',
            email: 'kepala@sidesa.id',
            password_hash: kepalaHash,
            full_name: 'H. Suharto Wijaya',
            role: 'kepala_desa',
            is_active: true,
        },
    ]);

    console.log('✅ Users seeded');
};
