import api from '../lib/api';

const userService = {
    getUsers: async (params = {}) => {
        const response = await api.get('/users', { params });
        return response.data;
    },

    getUser: async (id) => {
        const response = await api.get(`/users/${id}`);
        return response.data.data;
    },

    createUser: async (data) => {
        const response = await api.post('/users', data);
        return response.data.data;
    },

    updateUser: async (id, data) => {
        const response = await api.put(`/users/${id}`, data);
        return response.data.data;
    },

    deleteUser: async (id) => {
        const response = await api.delete(`/users/${id}`);
        return response.data.data;
    },

    changePassword: async (id, data) => {
        const response = await api.patch(`/users/${id}/password`, data);
        return response.data.data;
    }
};

export default userService;
