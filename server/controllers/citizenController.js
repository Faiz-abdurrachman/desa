const pool = require('../config/db');

function validateCitizenInput(data) {
  const { nik, full_name, gender, status } = data;

  if (!nik || !full_name) {
    return 'nik and full_name are required';
  }

  if (String(nik).length !== 16) {
    return 'nik must be 16 characters';
  }

  if (gender && !['L', 'P'].includes(gender)) {
    return "gender must be 'L' or 'P'";
  }

  if (status && !['active', 'deceased', 'migrated_out'].includes(status)) {
    return "status must be 'active', 'deceased', or 'migrated_out'";
  }

  return null;
}

async function getCitizens(req, res) {
  try {
    const result = await pool.query(
      `SELECT id, nik, full_name, birth_place, birth_date, gender, religion,
              marital_status, education, occupation, address, rt, rw, status, created_at
       FROM citizens
       WHERE deleted_at IS NULL
       ORDER BY created_at DESC`
    );

    return res.json(result.rows);
  } catch (error) {
    return res.status(500).json({ message: 'Failed to get citizens' });
  }
}

async function createCitizen(req, res) {
  try {
    const validationError = validateCitizenInput(req.body);
    if (validationError) {
      return res.status(400).json({ message: validationError });
    }

    const {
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
      status,
    } = req.body;

    const result = await pool.query(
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
        status || 'active',
      ]
    );

    return res.status(201).json(result.rows[0]);
  } catch (error) {
    if (error.code === '23505') {
      return res.status(400).json({ message: 'nik already exists' });
    }

    return res.status(500).json({ message: 'Failed to create citizen' });
  }
}

async function updateCitizen(req, res) {
  try {
    const { id } = req.params;
    const validationError = validateCitizenInput(req.body);

    if (validationError) {
      return res.status(400).json({ message: validationError });
    }

    const {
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
      status,
    } = req.body;

    const result = await pool.query(
      `UPDATE citizens
       SET nik = $1,
           full_name = $2,
           birth_place = $3,
           birth_date = $4,
           gender = $5,
           religion = $6,
           marital_status = $7,
           education = $8,
           occupation = $9,
           address = $10,
           rt = $11,
           rw = $12,
           status = $13
       WHERE id = $14 AND deleted_at IS NULL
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
        status || 'active',
        id,
      ]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ message: 'Citizen not found' });
    }

    return res.json(result.rows[0]);
  } catch (error) {
    if (error.code === '23505') {
      return res.status(400).json({ message: 'nik already exists' });
    }

    return res.status(500).json({ message: 'Failed to update citizen' });
  }
}

async function deleteCitizen(req, res) {
  try {
    const { id } = req.params;

    const result = await pool.query(
      `UPDATE citizens
       SET deleted_at = CURRENT_TIMESTAMP
       WHERE id = $1 AND deleted_at IS NULL
       RETURNING id`,
      [id]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ message: 'Citizen not found' });
    }

    return res.json({ message: 'Citizen soft deleted successfully' });
  } catch (error) {
    return res.status(500).json({ message: 'Failed to delete citizen' });
  }
}

module.exports = {
  getCitizens,
  createCitizen,
  updateCitizen,
  deleteCitizen,
};
