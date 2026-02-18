'use strict';

const app = require('./app');
const config = require('./config');
const db = require('./config/database');
const { logger } = require('./middleware/requestLogger');

const PORT = config.port;

const startServer = async () => {
    try {
        // Test database connection
        await db.raw('SELECT 1');
        logger.info('Database connection established');

        const server = app.listen(PORT, () => {
            logger.info(`SiDesa server running`, {
                port: PORT,
                env: config.env,
                url: config.app.url,
            });
        });

        // Graceful shutdown
        const shutdown = async (signal) => {
            logger.info(`${signal} received. Shutting down gracefully...`);
            server.close(async () => {
                await db.destroy();
                logger.info('Database connections closed');
                process.exit(0);
            });
        };

        process.on('SIGTERM', () => shutdown('SIGTERM'));
        process.on('SIGINT', () => shutdown('SIGINT'));

        process.on('unhandledRejection', (reason) => {
            logger.error('Unhandled Promise Rejection', { reason });
        });

        process.on('uncaughtException', (error) => {
            logger.error('Uncaught Exception', { error: error.message, stack: error.stack });
            process.exit(1);
        });

    } catch (err) {
        logger.error('Failed to start server', { error: err.message });
        process.exit(1);
    }
};

startServer();
