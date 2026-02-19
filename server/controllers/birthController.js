const pool = require('../config/db');

function validateBirthInput(data) {
  const {
    child_nik,
    child_full_name,
    birth_date,
    birth_place,
    family_card_id,
    child_gender,
  } = data;

  if (!child_nik || !child_full_name || !birth_date || !birth_place || !family_card_id) {
    return 'child_nik, child_full_name, birth_date, birth_place, and family_card_id are required';
  }

  if (String(child_nik).length !== 16) {
    return 'child_nik must be 16 characters';
  }

  if (child_gender && !['L', 'P'].includes(child_gender)) {
    return "child_gender must be 'L' or 'P'";
  }

  return null;
}

async function createBirth(req, res) {
  let client;

  try {
    client = await pool.connect();

    const validationError = validateBirthInput(req.body);
    if (validationError) {
      return res.status(400).json({ message: validationError });
    }

    const {
      child_nik,
      child_full_name,
      birth_date,
      birth_place,
      family_card_id,
      mother_id,
      father_id,
      child_gender,
      child_religion,
      relationship,
    } = req.body;

    await client.query('BEGIN');

    const familyCardResult = await client.query(
      'SELECT id FROM family_cards WHERE id = $1',
      [family_card_id]
    );

    if (familyCardResult.rows.length === 0) {
      await client.query('ROLLBACK');
      return res.status(404).json({ message: 'Family card not found' });
    }

    if (mother_id) {
      const motherResult = await client.query(
        'SELECT id FROM citizens WHERE id = $1 AND deleted_at IS NULL',
        [mother_id]
      );

      if (motherResult.rows.length === 0) {
        await client.query('ROLLBACK');
        return res.status(404).json({ message: 'Mother not found' });
      }
    }

    if (father_id) {
      const fatherResult = await client.query(
        'SELECT id FROM citizens WHERE id = $1 AND deleted_at IS NULL',
        [father_id]
      );

      if (fatherResult.rows.length === 0) {
        await client.query('ROLLBACK');
        return res.status(404).json({ message: 'Father not found' });
      }
    }

    const childResult = await client.query(
      `INSERT INTO citizens (nik, full_name, birth_place, birth_date, gender, religion, status)
       VALUES ($1, $2, $3, $4, $5, $6, $7)
       RETURNING id, nik, full_name, birth_place, birth_date, gender, religion, status, created_at`,
      [
        child_nik,
        child_full_name,
        birth_place,
        birth_date,
        child_gender || null,
        child_religion || null,
        'active',
      ]
    );

    const childCitizen = childResult.rows[0];

    const birthResult = await client.query(
      `INSERT INTO births (child_citizen_id, mother_id, father_id, birth_date, birth_place)
       VALUES ($1, $2, $3, $4, $5)
       RETURNING id, child_citizen_id, mother_id, father_id, birth_date, birth_place, created_at`,
      [childCitizen.id, mother_id || null, father_id || null, birth_date, birth_place]
    );

    const familyMemberResult = await client.query(
      `INSERT INTO family_members (family_card_id, citizen_id, relationship, is_active)
       VALUES ($1, $2, $3, $4)
       RETURNING id, family_card_id, citizen_id, relationship, is_active`,
      [family_card_id, childCitizen.id, relationship || 'anak', true]
    );

    await client.query('COMMIT');

    return res.status(201).json({
      message: 'Birth registered successfully',
      child: childCitizen,
      birth: birthResult.rows[0],
      family_member: familyMemberResult.rows[0],
    });
  } catch (error) {
    if (client) {
      try {
        await client.query('ROLLBACK');
      } catch (rollbackError) {
      }
    }

    if (error.code === '23505') {
      return res.status(400).json({ message: 'child_nik already exists' });
    }

    return res.status(500).json({ message: 'Failed to register birth' });
  } finally {
    if (client) {
      client.release();
    }
  }
}

module.exports = {
  createBirth,
};
