'use strict';

const authService = require('./auth.service');
const asyncHandler = require('../../shared/utils/asyncHandler');

const REFRESH_COOKIE_NAME = 'refresh_token';
const COOKIE_OPTIONS = {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'strict',
    path: '/api/v1/auth',
    maxAge: 7 * 24 * 60 * 60 * 1000, // 7 days
};

/**
 * POST /api/v1/auth/login
 */
const login = asyncHandler(async (req, res) => {
    const { username, password } = req.body;
    const { accessToken, refreshToken, user } = await authService.login(username, password, req);

    res.cookie(REFRESH_COOKIE_NAME, refreshToken, COOKIE_OPTIONS);

    return res.status(200).json({
        success: true,
        data: {
            accessToken,
            user: {
                id: user.id,
                username: user.username,
                email: user.email,
                fullName: user.full_name,
                role: user.role,
            },
        },
    });
});

/**
 * POST /api/v1/auth/refresh
 */
const refresh = asyncHandler(async (req, res) => {
    const refreshToken = req.cookies?.[REFRESH_COOKIE_NAME];
    const { accessToken, refreshToken: newRefreshToken } = await authService.refresh(refreshToken, req);

    res.cookie(REFRESH_COOKIE_NAME, newRefreshToken, COOKIE_OPTIONS);

    return res.status(200).json({
        success: true,
        data: { accessToken },
    });
});

/**
 * POST /api/v1/auth/logout
 */
const logout = asyncHandler(async (req, res) => {
    const refreshToken = req.cookies?.[REFRESH_COOKIE_NAME];
    await authService.logout(refreshToken);

    res.clearCookie(REFRESH_COOKIE_NAME, { path: '/api/v1/auth' });

    return res.status(200).json({
        success: true,
        data: { message: 'Berhasil logout' },
    });
});

/**
 * GET /api/v1/auth/me
 */
const getMe = asyncHandler(async (req, res) => {
    const user = await authService.getMe(req.user.userId);
    return res.status(200).json({
        success: true,
        data: user,
    });
});

module.exports = { login, refresh, logout, getMe };
