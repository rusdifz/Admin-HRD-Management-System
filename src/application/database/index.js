import { PrismaClient } from '@prisma/client';
import { logger } from '../logging/index.js';
import { pool } from '../database/pool.js';
import 'dotenv/config';
import retry from 'async-retry';

const dbUsername = process.env.DB_USERNAME;
const dbPassword = process.env.DB_PASSWORD;
const dbHost = process.env.DB_HOST;
const dbPort = process.env.DB_PORT;
const dbName = process.env.DB_NAME;
const timeout = process.env.DB_TIMEOUT;

const dbUrl = `mysql://${dbUsername}:${dbPassword}@${dbHost}:${dbPort}/${dbName}?schema=public`;

const logLevels = process.env.DB_LOG_LEVELS ? process.env.DB_LOG_LEVELS.split(',') : [];

export const prismaClient = new PrismaClient({
    datasources: {
        db: {
            url: dbUrl,
        },
    },
    log: logLevels.map((level) => ({
        emit: 'event',
        level: level,
    })),
});

prismaClient.$on('error', (e) => logger.error(e));
prismaClient.$on('warn', (e) => logger.warn(e));
prismaClient.$on('info', (e) => logger.info(e));
prismaClient.$on('query', (e) => logger.info(e));

async function initializePrismaClient() {
    try {
        await retry(async (bail, attempt) => {
            logger.info(`Attempt ${attempt} to connect to the database...`);

            await prismaClient.$connect();
            
            logger.info('Connected to the database successfully');
        }, {
            retries: process.env.DB_RETRY_CONNECT,
            minTimeout: process.env.DB_DELAY_CONNECT, // second test
            factor: 2,
            onRetry: (err, attempt) => {
                logger.warn(`Retrying due to error: ${err.message} (Attempt ${attempt})`);
            }
        });
    } catch (err) {
        logger.error(`Failed to connect to the database after multiple attempts: ${err.message}`);
        process.exit(1);
    }
}

initializePrismaClient();

const shutdown = async () => {
    console.log("Shutting down gracefully...");
    await prismaClient.$disconnect();
    await pool.end();
    process.exit(0);
};

process.on('SIGINT', shutdown);
process.on('SIGTERM', shutdown);
