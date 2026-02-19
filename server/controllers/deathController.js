const pool = require('../config/db');

function validateDeathInput(data) {
  const { citizen_id, death_date, death_place } = data;

  if (!citizen_id || !death_date || !death_place) {
    return 'citizen_id, death_date, and death_place are required';
  }

  return null;
}

async function createDeath(req, res) {
  let client;

  try {
    client = await pool.connect();

    const validationError = validateDeathInput(req.body);
    if (validationError) {
      return res.status(400).json({ message: validationError });
    }

    const { citizen_id, death_date, death_place, cause } = req.body;

    await client.query('BEGIN');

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

    if (citizenResult.rows[0].status === 'deceased') {
      await client.query('ROLLBACK');
      return res.status(400).json({ message: 'Citizen is already deceased' });
    }

    const deathResult = await client.query(
      `INSERT INTO deaths (citizen_id, death_date, death_place, cause)
       VALUES ($1, $2, $3, $4)
       RETURNING id, citizen_id, death_date, death_place, cause, created_at`,
      [citizen_id, death_date, death_place, cause || null]
    );

    await client.query(
      `UPDATE citizens
       SET status = $1
       WHERE id = $2`,
      ['deceased', citizen_id]
    );

    await client.query(
      `UPDATE family_members
       SET is_active = false
       WHERE citizen_id = $1 AND is_active = true`,
      [citizen_id]
    );

    await client.query('COMMIT');

    return res.status(201).json({
      message: 'Death registered successfully',
      death: deathResult.rows[0],
    });
  } catch (error) {
    if (client) {
      try {
        await client.query('ROLLBACK');
      } catch (rollbackError) {
      }
    }

    return res.status(500).json({ message: 'Failed to register death' });
  } finally {
    if (client) {
      client.release();
    }
  }
}

module.exports = {
  createDeath,
};
