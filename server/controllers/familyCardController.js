const pool = require('../config/db');

function validateFamilyCardInput(data) {
  const { kk_number } = data;

  if (!kk_number) {
    return 'kk_number is required';
  }

  if (String(kk_number).length !== 16) {
    return 'kk_number must be 16 characters';
  }

  return null;
}

function validateMemberInput(data) {
  const { citizen_id, relationship } = data;

  if (!citizen_id || !relationship) {
    return 'citizen_id and relationship are required';
  }

  return null;
}

async function getFamilyCards(req, res) {
  try {
    const result = await pool.query(
      `SELECT id, kk_number, address, rt, rw, created_at
       FROM family_cards
       ORDER BY created_at DESC`
    );

    return res.json(result.rows);
  } catch (error) {
    return res.status(500).json({ message: 'Failed to get family cards' });
  }
}

async function createFamilyCard(req, res) {
  try {
    const validationError = validateFamilyCardInput(req.body);
    if (validationError) {
      return res.status(400).json({ message: validationError });
    }

    const { kk_number, address, rt, rw } = req.body;

    const result = await pool.query(
      `INSERT INTO family_cards (kk_number, address, rt, rw)
       VALUES ($1, $2, $3, $4)
       RETURNING id, kk_number, address, rt, rw, created_at`,
      [kk_number, address || null, rt || null, rw || null]
    );

    return res.status(201).json(result.rows[0]);
  } catch (error) {
    if (error.code === '23505') {
      return res.status(400).json({ message: 'kk_number already exists' });
    }

    return res.status(500).json({ message: 'Failed to create family card' });
  }
}

async function addFamilyMember(req, res) {
  try {
    const { id: familyCardId } = req.params;
    const validationError = validateMemberInput(req.body);

    if (validationError) {
      return res.status(400).json({ message: validationError });
    }

    const { citizen_id, relationship } = req.body;

    const familyCardResult = await pool.query(
      'SELECT id FROM family_cards WHERE id = $1',
      [familyCardId]
    );

    if (familyCardResult.rows.length === 0) {
      return res.status(404).json({ message: 'Family card not found' });
    }

    const citizenResult = await pool.query(
      'SELECT id FROM citizens WHERE id = $1 AND deleted_at IS NULL',
      [citizen_id]
    );

    if (citizenResult.rows.length === 0) {
      return res.status(404).json({ message: 'Citizen not found' });
    }

    const activeMembershipResult = await pool.query(
      `SELECT id
       FROM family_members
       WHERE citizen_id = $1 AND is_active = true`,
      [citizen_id]
    );

    if (activeMembershipResult.rows.length > 0) {
      return res.status(400).json({
        message: 'Citizen already has an active family membership',
      });
    }

    const result = await pool.query(
      `INSERT INTO family_members (family_card_id, citizen_id, relationship, is_active)
       VALUES ($1, $2, $3, $4)
       RETURNING id, family_card_id, citizen_id, relationship, is_active`,
      [familyCardId, citizen_id, relationship, true]
    );

    return res.status(201).json(result.rows[0]);
  } catch (error) {
    return res.status(500).json({ message: 'Failed to add family member' });
  }
}

module.exports = {
  getFamilyCards,
  createFamilyCard,
  addFamilyMember,
};
