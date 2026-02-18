'use strict';

const db = require('../../config/database');

/**
 * Dashboard Repository — optimized aggregate queries
 */

/**
 * Get population summary statistics
 */
const getSummary = async () => {
    const [
        totalByStatus,
        genderDist,
        religionDist,
        ageGroups,
        kkStats,
    ] = await Promise.all([
        // Total by status
        db('citizens').whereNull('deleted_at')
            .select('status').count('* as count').groupBy('status'),

        // Gender distribution
        db('citizens').whereNull('deleted_at').where('status', 'active')
            .select('gender').count('* as count').groupBy('gender'),

        // Religion distribution
        db('citizens').whereNull('deleted_at').where('status', 'active')
            .select('religion').count('* as count').groupBy('religion'),

        // Age groups
        db.raw(`
      SELECT
        CASE
          WHEN EXTRACT(YEAR FROM AGE(birth_date)) BETWEEN 0 AND 5 THEN '0-5'
          WHEN EXTRACT(YEAR FROM AGE(birth_date)) BETWEEN 6 AND 17 THEN '6-17'
          WHEN EXTRACT(YEAR FROM AGE(birth_date)) BETWEEN 18 AND 25 THEN '18-25'
          WHEN EXTRACT(YEAR FROM AGE(birth_date)) BETWEEN 26 AND 45 THEN '26-45'
          WHEN EXTRACT(YEAR FROM AGE(birth_date)) BETWEEN 46 AND 60 THEN '46-60'
          ELSE '60+'
        END as age_group,
        COUNT(*) as count
      FROM citizens
      WHERE deleted_at IS NULL AND status = 'active'
      GROUP BY age_group
      ORDER BY age_group
    `),

        // KK stats
        db.raw(`
      SELECT
        COUNT(DISTINCT fc.id) as total_kk,
        ROUND(AVG(member_count), 1) as avg_family_size
      FROM family_cards fc
      LEFT JOIN (
        SELECT family_card_id, COUNT(*) as member_count
        FROM family_card_members
        WHERE is_active = true
        GROUP BY family_card_id
      ) m ON fc.id = m.family_card_id
      WHERE fc.is_active = true
    `),
    ]);

    return {
        population: {
            byStatus: totalByStatus,
            byGender: genderDist,
            byReligion: religionDist,
            byAgeGroup: ageGroups.rows,
        },
        familyCards: kkStats.rows[0],
    };
};

/**
 * Get monthly trends for last N months
 */
const getTrends = async (months = 12) => {
    const result = await db.raw(`
    WITH months AS (
      SELECT generate_series(
        DATE_TRUNC('month', NOW() - INTERVAL '${months - 1} months'),
        DATE_TRUNC('month', NOW()),
        '1 month'::interval
      ) as month
    ),
    birth_counts AS (
      SELECT DATE_TRUNC('month', birth_date) as month, COUNT(*) as count
      FROM births WHERE birth_date >= NOW() - INTERVAL '${months} months'
      GROUP BY month
    ),
    death_counts AS (
      SELECT DATE_TRUNC('month', death_date) as month, COUNT(*) as count
      FROM deaths WHERE death_date >= NOW() - INTERVAL '${months} months'
      GROUP BY month
    ),
    migration_in AS (
      SELECT DATE_TRUNC('month', migration_date) as month, COUNT(*) as count
      FROM migrations WHERE migration_type = 'in' AND status = 'approved'
        AND migration_date >= NOW() - INTERVAL '${months} months'
      GROUP BY month
    ),
    migration_out AS (
      SELECT DATE_TRUNC('month', migration_date) as month, COUNT(*) as count
      FROM migrations WHERE migration_type = 'out' AND status = 'approved'
        AND migration_date >= NOW() - INTERVAL '${months} months'
      GROUP BY month
    )
    SELECT
      TO_CHAR(m.month, 'YYYY-MM') as month,
      COALESCE(b.count, 0) as births,
      COALESCE(d.count, 0) as deaths,
      COALESCE(mi.count, 0) as migration_in,
      COALESCE(mo.count, 0) as migration_out
    FROM months m
    LEFT JOIN birth_counts b ON m.month = b.month
    LEFT JOIN death_counts d ON m.month = d.month
    LEFT JOIN migration_in mi ON m.month = mi.month
    LEFT JOIN migration_out mo ON m.month = mo.month
    ORDER BY m.month ASC
  `);
    return result.rows;
};

/**
 * Get letter statistics
 */
const getLetterStats = async (months = 12) => {
    const result = await db('letters as l')
        .join('letter_templates as lt', 'l.template_id', 'lt.id')
        .select('lt.name as template_name', 'lt.code')
        .count('l.id as count')
        .where('l.created_at', '>=', db.raw(`NOW() - INTERVAL '${months} months'`))
        .groupBy('lt.id', 'lt.name', 'lt.code')
        .orderBy('count', 'desc');
    return result;
};

module.exports = { getSummary, getTrends, getLetterStats };
