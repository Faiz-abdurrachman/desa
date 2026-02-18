'use strict';

const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const path = require('path');

const config = require('./config');
const requestLogger = require('./middleware/requestLogger');
const { globalLimiter } = require('./middleware/rateLimiter');
const errorHandler = require('./middleware/errorHandler');

// Module routes
const authRoutes = require('./modules/auth/auth.routes');
const citizenRoutes = require('./modules/citizen/citizen.routes');
const familyCardRoutes = require('./modules/family-card/familyCard.routes');
const birthRoutes = require('./modules/birth/birth.routes');
const deathRoutes = require('./modules/death/death.routes');
const migrationRoutes = require('./modules/migration/migration.routes');
const letterRoutes = require('./modules/letter/letter.routes');
const dashboardRoutes = require('./modules/dashboard/dashboard.routes');
const auditRoutes = require('./modules/audit/audit.routes');
const userRoutes = require('./modules/user/user.routes');

const app = express();

// Trust proxy (for rate limiting behind Nginx)
app.set('trust proxy', 1);

// Security headers
app.use(helmet({
    contentSecurityPolicy: {
        directives: {
            defaultSrc: ["'self'"],
            scriptSrc: ["'self'"],
            styleSrc: ["'self'", "'unsafe-inline'"],
        },
    },
    hsts: { maxAge: 31536000, includeSubDomains: true },
    frameguard: { action: 'deny' },
    noSniff: true,
    referrerPolicy: { policy: 'strict-origin-when-cross-origin' },
}));

// CORS
app.use(cors({
    origin: config.app.frontendUrl,
    credentials: true,
    methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'Authorization', 'X-Request-ID'],
}));

// Request logging
app.use(requestLogger);

// Global rate limiting
app.use('/api/', globalLimiter);

// Body parsing
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));

// Static file serving (uploads)
app.use('/uploads', express.static(path.join(__dirname, '..', config.upload.dir)));

// Health check
app.get('/api/v1/health', async (req, res) => {
    const db = require('./config/database');
    try {
        await db.raw('SELECT 1');
        return res.json({
            success: true,
            data: {
                status: 'healthy',
                timestamp: new Date().toISOString(),
                version: '1.0.0',
                database: 'connected',
            },
        });
    } catch (err) {
        return res.status(503).json({
            success: false,
            data: {
                status: 'unhealthy',
                timestamp: new Date().toISOString(),
                database: 'disconnected',
            },
        });
    }
});

// API Routes
app.use('/api/v1/auth', authRoutes);
app.use('/api/v1/citizens', citizenRoutes);
app.use('/api/v1/family-cards', familyCardRoutes);
app.use('/api/v1/births', birthRoutes);
app.use('/api/v1/deaths', deathRoutes);
app.use('/api/v1/migrations', migrationRoutes);
app.use('/api/v1/letters', letterRoutes);
app.use('/api/v1/dashboard', dashboardRoutes);
app.use('/api/v1/audit-logs', auditRoutes);
app.use('/api/v1/users', userRoutes);

// 404 handler
app.use((req, res) => {
    res.status(404).json({
        success: false,
        error: {
            code: 'NOT_FOUND',
            message: `Endpoint ${req.method} ${req.originalUrl} tidak ditemukan`,
        },
    });
});

// Global error handler (must be last)
app.use(errorHandler);

module.exports = app;
