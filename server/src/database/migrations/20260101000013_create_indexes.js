'use strict';

exports.up = async (knex) => {
    // Citizens indexes
    await knex.raw('CREATE INDEX idx_citizens_name_trgm ON citizens USING GIN (full_name gin_trgm_ops)');
    await knex.raw('CREATE INDEX idx_citizens_status ON citizens (status)');
    await knex.raw('CREATE INDEX idx_citizens_rt_rw ON citizens (rt, rw)');
    await knex.raw('CREATE INDEX idx_citizens_birth_date ON citizens (birth_date)');
    await knex.raw('CREATE INDEX idx_citizens_deleted_at ON citizens (deleted_at) WHERE deleted_at IS NULL');

    // Family cards indexes
    await knex.raw('CREATE INDEX idx_kk_number ON family_cards (kk_number)');

    // Family card members indexes
    await knex.raw('CREATE INDEX idx_fcm_family_citizen ON family_card_members (family_card_id, citizen_id)');
    await knex.raw('CREATE INDEX idx_fcm_citizen_active ON family_card_members (citizen_id) WHERE is_active = true');

    // Births indexes
    await knex.raw('CREATE INDEX idx_births_child ON births (child_citizen_id)');
    await knex.raw('CREATE INDEX idx_births_date ON births (birth_date)');

    // Deaths indexes
    await knex.raw('CREATE INDEX idx_deaths_citizen ON deaths (citizen_id)');
    await knex.raw('CREATE INDEX idx_deaths_date ON deaths (death_date)');

    // Migrations indexes
    await knex.raw('CREATE INDEX idx_migrations_citizen ON migrations (citizen_id)');
    await knex.raw('CREATE INDEX idx_migrations_status ON migrations (status)');

    // Letters indexes
    await knex.raw('CREATE INDEX idx_letters_citizen ON letters (citizen_id)');
    await knex.raw('CREATE INDEX idx_letters_template_date ON letters (template_id, created_at)');

    // Audit logs indexes
    await knex.raw('CREATE INDEX idx_audit_entity ON audit_logs (entity_type, entity_id)');
    await knex.raw('CREATE INDEX idx_audit_user_date ON audit_logs (user_id, created_at)');
    await knex.raw('CREATE INDEX idx_audit_created_at ON audit_logs (created_at)');

    // Refresh tokens indexes
    await knex.raw('CREATE INDEX idx_refresh_tokens_user ON refresh_tokens (user_id)');
};

exports.down = async (knex) => {
    const indexes = [
        'idx_citizens_name_trgm', 'idx_citizens_status', 'idx_citizens_rt_rw',
        'idx_citizens_birth_date', 'idx_citizens_deleted_at', 'idx_kk_number',
        'idx_fcm_family_citizen', 'idx_fcm_citizen_active', 'idx_births_child',
        'idx_births_date', 'idx_deaths_citizen', 'idx_deaths_date',
        'idx_migrations_citizen', 'idx_migrations_status', 'idx_letters_citizen',
        'idx_letters_template_date', 'idx_audit_entity', 'idx_audit_user_date',
        'idx_audit_created_at', 'idx_refresh_tokens_user',
    ];
    for (const idx of indexes) {
        await knex.raw(`DROP INDEX IF EXISTS ${idx}`);
    }
};
