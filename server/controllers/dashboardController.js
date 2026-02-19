const pool = require('../config/db');

async function getDashboard(req, res) {
  try {
    const result = await pool.query(
      `SELECT
        (SELECT COUNT(*) FROM citizens WHERE deleted_at IS NULL) AS total_citizens,
        (SELECT COUNT(*) FROM family_cards) AS total_family_cards,
        (SELECT COUNT(*) FROM citizens WHERE deleted_at IS NULL AND gender = 'L') AS total_male,
        (SELECT COUNT(*) FROM citizens WHERE deleted_at IS NULL AND gender = 'P') AS total_female,
        (SELECT COUNT(*) FROM citizens WHERE deleted_at IS NULL AND status = 'deceased') AS total_deceased`
    );

    const row = result.rows[0];

    return res.json({
      total_citizens: Number(row.total_citizens),
      total_family_cards: Number(row.total_family_cards),
      total_male: Number(row.total_male),
      total_female: Number(row.total_female),
      total_deceased: Number(row.total_deceased),
    });
  } catch (error) {
    return res.status(500).json({ message: 'Failed to get dashboard data' });
  }
}

module.exports = {
  getDashboard,
};
