import api from '../lib/api';

const citizenService = {
    /**
     * Get citizens list with pagination and filters
     * @param {Object} params - { page, limit, search, ...filters }
     * @returns {Promise<Object>} - { data, pagination }
     */
    getCitizens: async (params = {}) => {
        const response = await api.get('/citizens', { params });
        return response.data;
    },

    /**
     * Get simple list for dropdowns/search (limit returned fields)
     * @param {string} search - Search term
     * @returns {Promise<Array>}
     */
    searchCitizens: async (search) => {
        const response = await api.get('/citizens', {
            params: { search, limit: 20 }
        });
        return response.data.data;
    },

    /**
     * Get citizen by ID
     * @param {string} id
     * @returns {Promise<Object>}
     */
    getCitizen: async (id) => {
        const response = await api.get(`/citizens/${id}`);
        return response.data.data;
    },

    /**
     * Create new citizen
     * @param {Object} data
     * @returns {Promise<Object>}
     */
    createCitizen: async (data) => {
        const response = await api.post('/citizens', data, {
            headers: {
                'Content-Type': 'multipart/form-data',
            },
        });
        return response.data.data;
    },

    /**
     * Update citizen
     * @param {string} id
     * @param {Object} data
     * @returns {Promise<Object>}
     */
    updateCitizen: async (id, data) => {
        const response = await api.put(`/citizens/${id}`, data, {
            headers: {
                'Content-Type': 'multipart/form-data',
            },
        });
        return response.data.data;
    },

    /**
     * Delete citizen (soft delete)
     * @param {string} id
     * @returns {Promise<Object>}
     */
    deleteCitizen: async (id) => {
        const response = await api.delete(`/citizens/${id}`);
        return response.data;
    },
};

export default citizenService;
