import api from '../lib/api';

const deathService = {
    getDeaths: async (params = {}) => {
        const response = await api.get('/deaths', { params });
        return response.data;
    },

    getDeath: async (id) => {
        const response = await api.get(`/deaths/${id}`);
        return response.data.data;
    },

    createDeath: async (data) => {
        const response = await api.post('/deaths', data, {
            headers: {
                'Content-Type': 'multipart/form-data',
            },
        });
        return response.data.data;
    },
};

export default deathService;
