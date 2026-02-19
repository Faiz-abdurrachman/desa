const pool = require('../config/db');

function validateMigrationInput(data) {
  const { type, migration_date, citizen_id, nik, full_name, gender } = data;

  if (!type || !migration_date) {
    return 'type and migration_date are required';
  }

  if (!['in', 'out'].includes(type)) {
    return "type must be 'in' or 'out'";
  }

  if (type === 'out' && !citizen_id) {
    return 'citizen_id is required for migration type out';
  }

  if (type === 'in') {
    if (!nik || !full_name) {
      return 'nik and full_name are required for migration type in';
    }

    if (String(nik).length !== 16) {
      return 'nik must be 16 characters';
    }
  }

  if (gender && !['L', 'P'].includes(gender)) {
    return "gender must be 'L' or 'P'";
  }

  return null;
}

async function createMigration(req, res) {
  let client;

  try {
    client = await pool.connect();

    const validationError = validateMigrationInput(req.body);
    if (validationError) {
      return res.status(400).json({ message: validationError });
    }

    const {
      type,
      migration_date,
      origin_address,
      destination_address,
      citizen_id,
      nik,
      full_name,
      birth_place,
      birth_date,
      gender,
      religion,
      marital_status,
      education,
      occupation,
      address,
      rt,
      rw,
    } = req.body;

    await client.query('BEGIN');

    let targetCitizenId = citizen_id;
    let insertedCitizen = null;

    if (type === 'out') {
      const citizenResult = await client.query(
        `SELECT id, status
         FROM citizens
         WHERE id = $1 AND deleted_at IS NULL`,
        [citizen_id]
      );

      if (citizenResult.rows.length === 0) {
        await client.query('ROLLBACK');
        return res.status(404).json({ message: 'Citizen not found' });
      }

      if (citizenResult.rows[0].status === 'migrated_out') {
        await client.query('ROLLBACK');
        return res.status(400).json({ message: 'Citizen is already migrated out' });
      }

      await client.query(
        `UPDATE citizens
         SET status = $1
         WHERE id = $2`,
        ['migrated_out', citizen_id]
      );

      await client.query(
        `UPDATE family_members
         SET is_active = false
         WHERE citizen_id = $1 AND is_active = true`,
        [citizen_id]
      );
    }

    if (type === 'in') {
      const citizenInsertResult = await client.query(
        `INSERT INTO citizens
        (nik, full_name, birth_place, birth_date, gender, religion,
         marital_status, education, occupation, address, rt, rw, status)
        VALUES
        ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13)
        RETURNING id, nik, full_name, birth_place, birth_date, gender, religion,
                  marital_status, education, occupation, address, rt, rw, status, created_at`,
        [
          nik,
          full_name,
          birth_place || null,
          birth_date || null,
          gender || null,
          religion || null,
          marital_status || null,
          education || null,
          occupation || null,
          address || null,
          rt || null,
          rw || null,
          'active',
        ]
      );

      insertedCitizen = citizenInsertResult.rows[0];
      targetCitizenId = insertedCitizen.id;
    }

    const migrationResult = await client.query(
      `INSERT INTO migrations
      (citizen_id, type, origin_address, destination_address, migration_date, status)
      VALUES
      ($1, $2, $3, $4, $5, $6)
      RETURNING id, citizen_id, type, origin_address, destination_address, migration_date, status, created_at`,
      [
        targetCitizenId,
        type,
        origin_address || null,
        destination_address || null,
        migration_date,
        'approved',
      ]
    );

    await client.query('COMMIT');

    const responseData = {
      message: 'Migration registered successfully',
      migration: migrationResult.rows[0],
    };

    if (insertedCitizen) {
      responseData.citizen = insertedCitizen;
    }

    return res.status(201).json(responseData);
  } catch (error) {
    if (client) {
      try {
        await client.query('ROLLBACK');
      } catch (rollbackError) {
      }
    }

    if (error.code === '23505') {
      return res.status(400).json({ message: 'nik already exists' });
    }

    return res.status(500).json({ message: 'Failed to register migration' });
  } finally {
    if (client) {
      client.release();
    }
  }
}

module.exports = {
  createMigration,
};
