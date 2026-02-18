/**
 * @param { import("knex").Knex } knex
 * @returns { Promise<void> } 
 */
const { fakerID_ID: faker } = require('@faker-js/faker');

exports.seed = async function (knex) {
    // Deletes ALL existing data in reverse order of dependencies
    await knex('letters').del();
    await knex('migrations').del();
    await knex('deaths').del();
    await knex('births').del();
    await knex('family_card_members').del();
    await knex('family_cards').del();

    // Note: We are not deleting 'citizens' to avoid breaking 'users' foreign keys if any linked.
    // Ideally, use a clean database. for now, we append.

    const citizens = [];
    const RELIGIONS = ['Islam', 'Kristen', 'Katolik', 'Hindu', 'Budha', 'Konghucu'];
    const EDUCATIONS = ['SD', 'SMP', 'SMA', 'D3', 'S1', 'S2', 'Tidak Sekolah'];

    for (let i = 0; i < 50; i++) {
        const gender = faker.person.sexType(); // 'female' or 'male'
        const genderCode = gender === 'female' ? 'P' : 'L';

        citizens.push({
            nik: faker.string.numeric(16),
            full_name: faker.person.fullName({ sex: gender }),
            gender: genderCode,
            birth_place: faker.location.city(),
            birth_date: faker.date.birthdate({ min: 0, max: 80, mode: 'age' }),
            blood_type: faker.helpers.arrayElement(['A', 'B', 'AB', 'O']),
            religion: faker.helpers.arrayElement(RELIGIONS),
            marital_status: faker.helpers.arrayElement(['Belum Kawin', 'Kawin', 'Cerai Hidup']),
            education_level: faker.helpers.arrayElement(EDUCATIONS),
            occupation: faker.person.jobTitle(),
            nationality: 'WNI',
            address: faker.location.streetAddress(true),
            rt: faker.string.numeric(3),
            rw: faker.string.numeric(3),
            kelurahan: 'Desa Contoh',
            kecamatan: 'Kecamatan Contoh',
            kabupaten: 'Kabupaten Contoh',
            provinsi: 'Jawa Barat',
            postal_code: faker.location.zipCode('#####'),
            phone: faker.string.numeric(12),
            status: 'active',
            // Parents NIK (dummy)
            father_nik: faker.string.numeric(16),
            mother_nik: faker.string.numeric(16)
        });
    }

    const insertedCitizens = await knex('citizens').insert(citizens).returning('*');

    // Create 15 Family Cards
    const familyCards = [];
    for (let i = 0; i < 15; i++) {
        familyCards.push({
            kk_number: faker.string.numeric(16),
            // head_citizen_id set later
            head_citizen_id: insertedCitizens[0].id, // temp
            address: faker.location.streetAddress(true),
            rt: faker.string.numeric(3),
            rw: faker.string.numeric(3),
            kelurahan: 'Desa Contoh',
            kecamatan: 'Kecamatan Contoh',
            kabupaten: 'Kabupaten Contoh',
            provinsi: 'Jawa Barat',
            postal_code: faker.location.zipCode('#####'),
            is_active: true
        });
    }

    const insertedKK = await knex('family_cards').insert(familyCards).returning('*');

    // Assign Head of Families and Members
    const familyMembers = [];
    let citizenIndex = 0;

    for (const kk of insertedKK) {
        if (citizenIndex >= insertedCitizens.length) break;

        // Assign Head
        const head = insertedCitizens[citizenIndex++];
        await knex('family_cards').where({ id: kk.id }).update({ head_citizen_id: head.id });

        familyMembers.push({
            family_card_id: kk.id,
            citizen_id: head.id,
            relationship: 'Kepala Keluarga',
            is_active: true
        });

        // Spouse
        if (citizenIndex < insertedCitizens.length && Math.random() > 0.3) {
            const spouse = insertedCitizens[citizenIndex++];
            familyMembers.push({
                family_card_id: kk.id,
                citizen_id: spouse.id,
                relationship: head.gender === 'L' ? 'Istri' : 'Suami',
                is_active: true
            });
        }

        // Children
        const numChildren = Math.floor(Math.random() * 4);
        for (let k = 0; k < numChildren; k++) {
            if (citizenIndex >= insertedCitizens.length) break;
            const child = insertedCitizens[citizenIndex++];
            familyMembers.push({
                family_card_id: kk.id,
                citizen_id: child.id,
                relationship: 'Anak',
                is_active: true
            });
        }
    }

    await knex('family_card_members').insert(familyMembers);

    // Vital Events - Births
    const childMembers = familyMembers.filter(m => m.relationship === 'Anak');
    const births = childMembers.slice(0, 5).map(m => {
        const child = insertedCitizens.find(c => c.id === m.citizen_id);
        return {
            child_citizen_id: child.id,
            birth_date: child.birth_date,
            birth_place_detail: 'RSUD Kabupaten',
            birth_type: 'Tunggal',
            birth_order: 1,
            birth_attendant: 'Dokter',
            // Assuming parents are not linked for simplicity in this dummy seed, or use head
            notes: 'Data Dummy'
        };
    });
    if (births.length > 0) await knex('births').insert(births);

    // Vital Events - Deaths
    const deceasedCitizens = insertedCitizens.slice(-3);
    const deaths = deceasedCitizens.map(c => ({
        citizen_id: c.id,
        death_date: faker.date.recent(),
        death_place: 'Rumah',
        death_cause: 'Sakit',
        witness1_name: faker.person.fullName()
    }));
    if (deaths.length > 0) {
        await knex('deaths').insert(deaths);
        await knex('citizens').whereIn('id', deceasedCitizens.map(c => c.id)).update({ status: 'deceased' });
    }

    // Migrations
    const migrationCitizens = insertedCitizens.slice(-6, -3);
    const migrations = migrationCitizens.map(c => ({
        citizen_id: c.id,
        migration_type: 'out', // 'in' or 'out' based on schema constraints check
        origin_address: 'Desa Contoh', // for 'out' origin is here usually
        destination_address: faker.location.streetAddress(true),
        reason: 'Pindah Tugas',
        migration_date: faker.date.recent(),
        status: 'approved'
    }));
    // Constraint check: migration_type IN ('in', 'out')
    if (migrations.length > 0) {
        await knex('migrations').insert(migrations);
        await knex('citizens').whereIn('id', migrationCitizens.map(c => c.id)).update({ status: 'migrated_out' });
    }

    // Letters
    const template = await knex('letter_templates').first();
    if (template) {
        const letters = [];
        const letterCitizens = insertedCitizens.slice(0, 5);
        for (const c of letterCitizens) {
            letters.push({
                letter_number: `470/${faker.string.numeric(3)}/2026`,
                template_id: template.id,
                citizen_id: c.id,
                // request_date removed as it is not in schema
                status: 'issued',
                purpose: 'Keperluan Administrasi',
                extra_data: { business_name: faker.company.name() },
                generated_html: '<p>Contoh Surat</p>',
                issued_at: new Date()
            });
        }
        await knex('letters').insert(letters);
    }
};
