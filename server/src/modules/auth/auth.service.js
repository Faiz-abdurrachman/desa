'use strict';

const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');
const crypto = require('crypto');
const jwtConfig = require('../../config/jwt');
const config = require('../../config');
const authRepository = require('./auth.repository');
const { getPermissions } = require('../../shared/constants/permissions');
const {
    AuthenticationError,
    NotFoundError,
} = require('../../shared/errors/AppError');

/**
 * Hash a token for secure storage
 * @param {string} token
 * @returns {string}
 */
const hashToken = (token) =>
    crypto.createHash('sha256').update(token).digest('hex');

/**
 * Generate JWT access token
 * @param {Object} user
 * @returns {string}
 */
const generateAccessToken = (user) => {
    const permissions = getPermissions(user.role);
    return jwt.sign(
        {
            userId: user.id,
            username: user.username,
            role: user.role,
            permissions,
        },
        jwtConfig.accessToken.secret,
        {
            expiresIn: jwtConfig.accessToken.expiresIn,
            algorithm: jwtConfig.accessToken.algorithm,
        }
    );
};

/**
 * Generate a secure random refresh token
 * @returns {string}
 */
const generateRefreshToken = () => crypto.randomBytes(64).toString('hex');

/**
 * Login user with username and password
 * @param {string} username
 * @param {string} password
 * @param {Object} req - Express request (for IP, user-agent)
 * @returns {Promise<{accessToken, refreshToken, user}>}
 */
const login = async (username, password, req) => {
    const user = await authRepository.findByUsername(username);

    if (!user) {
        throw new AuthenticationError('Username atau password salah', 'INVALID_CREDENTIALS');
    }

    if (!user.is_active) {
        throw new AuthenticationError('Akun tidak aktif. Hubungi administrator.', 'ACCOUNT_INACTIVE');
    }

    // Check account lock
    if (user.locked_until && new Date(user.locked_until) > new Date()) {
        const lockMinutes = Math.ceil((new Date(user.locked_until) - new Date()) / 60000);
        throw new AuthenticationError(
            `Akun terkunci. Coba lagi dalam ${lockMinutes} menit.`,
            'ACCOUNT_LOCKED'
        );
    }

    // Verify password
    const passwordMatch = await bcrypt.compare(password, user.password_hash);

    if (!passwordMatch) {
        const newFailedAttempts = (user.failed_login_attempts || 0) + 1;
        const updateData = { failed_login_attempts: newFailedAttempts };

        if (newFailedAttempts >= config.security.maxFailedLoginAttempts) {
            const lockUntil = new Date(
                Date.now() + config.security.accountLockDurationMinutes * 60 * 1000
            );
            updateData.locked_until = lockUntil;
        }

        await authRepository.updateLoginTracking(user.id, updateData);
        throw new AuthenticationError('Username atau password salah', 'INVALID_CREDENTIALS');
    }

    // Reset failed attempts on success
    await authRepository.updateLoginTracking(user.id, {
        failed_login_attempts: 0,
        locked_until: null,
        last_login_at: new Date(),
    });

    // Generate tokens
    const accessToken = generateAccessToken(user);
    const refreshToken = generateRefreshToken();
    const tokenHash = hashToken(refreshToken);

    const expiresAt = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000); // 7 days

    await authRepository.storeRefreshToken({
        user_id: user.id,
        token_hash: tokenHash,
        expires_at: expiresAt,
        user_agent: req.get('user-agent'),
        ip_address: req.ip,
    });

    const { password_hash, ...safeUser } = user;

    return { accessToken, refreshToken, user: safeUser };
};

/**
 * Refresh access token using refresh token
 * @param {string} refreshToken
 * @param {Object} req
 * @returns {Promise<{accessToken, refreshToken}>}
 */
const refresh = async (refreshToken, req) => {
    if (!refreshToken) {
        throw new AuthenticationError('Refresh token diperlukan', 'INVALID_TOKEN');
    }

    const tokenHash = hashToken(refreshToken);
    const storedToken = await authRepository.findRefreshToken(tokenHash);

    if (!storedToken) {
        throw new AuthenticationError('Refresh token tidak valid atau sudah kedaluwarsa', 'INVALID_TOKEN');
    }

    const user = await authRepository.findById(storedToken.user_id);
    if (!user || !user.is_active) {
        throw new AuthenticationError('Akun tidak aktif', 'ACCOUNT_INACTIVE');
    }

    // Token rotation: revoke old, issue new
    await authRepository.revokeRefreshToken(tokenHash);

    const newAccessToken = generateAccessToken(user);
    const newRefreshToken = generateRefreshToken();
    const newTokenHash = hashToken(newRefreshToken);

    const expiresAt = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000);

    await authRepository.storeRefreshToken({
        user_id: user.id,
        token_hash: newTokenHash,
        expires_at: expiresAt,
        user_agent: req.get('user-agent'),
        ip_address: req.ip,
    });

    return { accessToken: newAccessToken, refreshToken: newRefreshToken };
};

/**
 * Logout user by revoking refresh token
 * @param {string} refreshToken
 */
const logout = async (refreshToken) => {
    if (refreshToken) {
        const tokenHash = hashToken(refreshToken);
        await authRepository.revokeRefreshToken(tokenHash);
    }
};

/**
 * Get current user profile
 * @param {string} userId
 */
const getMe = async (userId) => {
    const user = await authRepository.findById(userId);
    if (!user) throw new NotFoundError('User tidak ditemukan');
    const { password_hash, ...safeUser } = user;
    return safeUser;
};

module.exports = { login, refresh, logout, getMe, hashToken };
