import api from '../lib/api';

const familyCardService = {
    /**
     * Get family cards list with pagination and filters
     * @param {Object} params - { page, limit, search }
     * @returns {Promise<Object>}
     */
    getFamilyCards: async (params = {}) => {
        const response = await api.get('/family-cards', { params });
        return response.data;
    },

    /**
     * Get family card by ID
     * @param {string} id
     * @returns {Promise<Object>}
     */
    getFamilyCard: async (id) => {
        const response = await api.get(`/family-cards/${id}`);
        return response.data.data;
    },

    /**
     * Create new family card
     * @param {Object} data
     * @returns {Promise<Object>}
     */
    createFamilyCard: async (data) => {
        const response = await api.post('/family-cards', data);
        return response.data.data;
    },

    /**
     * Update family card header
     * @param {string} id
     * @param {Object} data
     * @returns {Promise<Object>}
     */
    updateFamilyCard: async (id, data) => {
        const response = await api.put(`/family-cards/${id}`, data);
        return response.data.data;
    },

    /**
     * Add member to family card
     * @param {string} id
     * @param {Object} data - { citizen_id, relationship }
     * @returns {Promise<Object>}
     */
    addMember: async (id, data) => {
        const response = await api.post(`/family-cards/${id}/members`, data);
        return response.data;
    },

    /**
     * Remove member from family card
     * @param {string} id
     * @param {string} citizenId
     * @returns {Promise<Object>}
     */
    removeMember: async (id, citizenId) => {
        const response = await api.delete(`/family-cards/${id}/members/${citizenId}`);
        return response.data;
    },
};

export default familyCardService;
