'use strict';

const bcrypt = require('bcrypt');
const userRepository = require('./user.repository');
const authRepository = require('../auth/auth.repository');
const { NotFoundError, ConflictError } = require('../../shared/errors/AppError');
const config = require('../../config');

const listUsers = () => userRepository.findAll();

const getUserById = async (id) => {
    const user = await userRepository.findById(id);
    if (!user) throw new NotFoundError('User tidak ditemukan');
    return user;
};

const createUser = async (data) => {
    const existingUsername = await userRepository.findByUsername(data.username);
    if (existingUsername) throw new ConflictError(`Username ${data.username} sudah digunakan`);

    const existingEmail = await userRepository.findByEmail(data.email);
    if (existingEmail) throw new ConflictError(`Email ${data.email} sudah digunakan`);

    const passwordHash = await bcrypt.hash(data.password, config.security.bcryptRounds);

    const [user] = await userRepository.create({
        username: data.username,
        email: data.email,
        password_hash: passwordHash,
        full_name: data.full_name,
        role: data.role,
    });
    return user;
};

const updateUser = async (id, data) => {
    const existing = await userRepository.findById(id);
    if (!existing) throw new NotFoundError('User tidak ditemukan');

    const updateData = {};
    if (data.email) updateData.email = data.email;
    if (data.full_name) updateData.full_name = data.full_name;
    if (data.role) updateData.role = data.role;
    if (data.is_active !== undefined) updateData.is_active = data.is_active;
    if (data.password) {
        updateData.password_hash = await bcrypt.hash(data.password, config.security.bcryptRounds);
        // Revoke all sessions on password change
        await authRepository.revokeAllUserTokens(id);
    }

    const [updated] = await userRepository.update(id, updateData);
    return updated;
};

module.exports = { listUsers, getUserById, createUser, updateUser };
