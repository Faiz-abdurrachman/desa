import api from '../lib/api';

const letterService = {
    getLetters: async (params = {}) => {
        const response = await api.get('/letters', { params });
        return response.data;
    },

    getLetter: async (id) => {
        const response = await api.get(`/letters/${id}`);
        return response.data.data;
    },

    generateLetter: async (data) => {
        const response = await api.post('/letters', data);
        return response.data.data;
    },

    revokeLetter: async (id, revoke_reason) => {
        const response = await api.post(`/letters/${id}/revoke`, { revoke_reason });
        return response.data.data;
    },

    // Helper to get PDF URL
    getPdfUrl: (id) => {
        // Assuming API is proxied or base URL is known. 
        // If using Vite proxy, it handles relative paths.
        // If production, might need full URL.
        // For now, return relative API path.
        return `${api.defaults.baseURL}/letters/${id}/pdf`;
    }
};

export default letterService;
