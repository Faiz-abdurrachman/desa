import api from '../lib/api';

const dashboardService = {
    getSummary: async () => {
        const response = await api.get('/dashboard/summary');
        return response.data.data;
    },

    getResultLettersStats: async () => {
        // If backend has specific stats endpoint, or reuse summary
        // Let's assume summary has enough for now.
        // If needed, can add /dashboard/stats
        const response = await api.get('/dashboard/stats'); // If exists
        return response.data.data;
    }
};

export default dashboardService;
