import api from '../lib/api';

const birthService = {
    getBirths: async (params = {}) => {
        const response = await api.get('/births', { params });
        return response.data;
    },

    getBirth: async (id) => {
        const response = await api.get(`/births/${id}`);
        return response.data.data;
    },

    createBirth: async (data) => {
        const response = await api.post('/births', data, {
            headers: {
                'Content-Type': 'multipart/form-data',
            },
        });
        return response.data.data;
    },

    // Birth doesn't have edit/update in the current backend modules
    // But usually it should have. Let's check `birth.controller.js`
};

export default birthService;
