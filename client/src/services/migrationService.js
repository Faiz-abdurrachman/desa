import api from '../lib/api';

const migrationService = {
    getMigrations: async (params = {}) => {
        const response = await api.get('/migrations', { params });
        return response.data;
    },

    getMigration: async (id) => {
        const response = await api.get(`/migrations/${id}`);
        return response.data.data;
    },

    createMigration: async (data) => {
        const response = await api.post('/migrations', data);
        return response.data.data;
    },

    approveMigration: async (id) => {
        const response = await api.post(`/migrations/${id}/approve`);
        return response.data.data;
    },

    rejectMigration: async (id, rejection_reason) => {
        const response = await api.post(`/migrations/${id}/reject`, { rejection_reason });
        return response.data.data;
    },
};

export default migrationService;
