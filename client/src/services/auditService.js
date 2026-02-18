import api from '../lib/api';

const auditService = {
    getLogs: async (params = {}) => {
        const response = await api.get('/audit-logs', { params });
        return response.data;
    },

    getLog: async (id) => {
        const response = await api.get(`/audit-logs/${id}`);
        return response.data.data;
    }
};

export default auditService;
