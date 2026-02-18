'use strict';

exports.up = async (knex) => {
    await knex.schema.createTable('citizens', (table) => {
        table.uuid('id').primary().defaultTo(knex.raw('gen_random_uuid()'));
        table.string('nik', 16).unique().notNullable().comment('Nomor Induk Kependudukan');
        table.string('full_name', 100).notNullable().comment('Citizen full name');
        table.string('birth_place', 100).notNullable().comment('Place of birth');
        table.date('birth_date').notNullable().comment('Date of birth');
        table.string('gender', 1).notNullable().comment('L=Laki-laki, P=Perempuan');
        table.string('blood_type', 2).nullable().comment('A, B, AB, O');
        table.string('religion', 20).notNullable().comment('Religion');
        table.string('marital_status', 20).notNullable().comment('Marital status');
        table.string('education_level', 30).notNullable().comment('Education level');
        table.string('occupation', 100).nullable().comment('Occupation');
        table.string('nationality', 3).defaultTo('WNI').comment('WNI or WNA');
        table.text('address').notNullable().comment('Full address');
        table.string('rt', 3).notNullable().comment('RT number');
        table.string('rw', 3).notNullable().comment('RW number');
        table.string('kelurahan', 100).notNullable().comment('Kelurahan/Desa name');
        table.string('kecamatan', 100).notNullable().comment('Kecamatan name');
        table.string('kabupaten', 100).notNullable().comment('Kabupaten/Kota name');
        table.string('provinsi', 100).notNullable().comment('Province name');
        table.string('postal_code', 5).nullable().comment('Postal code');
        table.string('phone', 15).nullable().comment('Phone number');
        table.string('mother_nik', 16).nullable().comment('Biological mother NIK');
        table.string('father_nik', 16).nullable().comment('Biological father NIK');
        table.string('status', 20).defaultTo('active').comment('active, deceased, migrated_out, inactive');
        table.string('photo_url', 500).nullable().comment('Path to citizen photo');
        table.text('notes').nullable().comment('Administrative notes');
        table.uuid('created_by').nullable().references('id').inTable('users').onDelete('SET NULL');
        table.uuid('updated_by').nullable().references('id').inTable('users').onDelete('SET NULL');
        table.timestamps(true, true);
        table.timestamp('deleted_at', { useTz: true }).nullable().comment('Soft delete timestamp');

        table.check("gender IN ('L', 'P')");
        table.check("blood_type IN ('A', 'B', 'AB', 'O') OR blood_type IS NULL");
        table.check("status IN ('active', 'deceased', 'migrated_out', 'inactive')");
        table.check("nationality IN ('WNI', 'WNA')");
    });
};

exports.down = async (knex) => {
    await knex.schema.dropTableIfExists('citizens');
};
