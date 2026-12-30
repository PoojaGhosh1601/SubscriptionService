import './config/loadEnv';

import type { Server } from 'node:net';
import { createServer } from './server';
import AppConfig from './config/appConfig';
import { connectDatabase, disconnectDatabase } from './database/config';
import Logger from './utils/logger';

const PORT = AppConfig.app.port;

async function startServer(): Promise<Server> {
    if (!AppConfig.auth.disabled && (!AppConfig.cognito.userPoolId || AppConfig.cognito.clientIds.length === 0)) {
        throw new Error('COGNITO_USER_POOL_ID and at least one Cognito client ID are required');
    }
    if (AppConfig.auth.disabled) {
        Logger.warn(`Development authentication bypass is enabled for userId=${AppConfig.auth.developmentUserId}`);
    }
    await connectDatabase();

    const app = createServer();

    const server = app.listen(PORT, () => {
        Logger.debug(
            `App ${AppConfig.app.name} with API version ${AppConfig.app.apiVersion} is starting`
        );
        Logger.debug(`App is listening on port ${PORT}`);
    });

    let isShuttingDown = false;

    const shutdown = (signal: string): void => {
        if (isShuttingDown) {
            return;
        }

        isShuttingDown = true;
        Logger.info(`${signal} received. Starting graceful shutdown...`);

        const forceExit = setTimeout(() => {
            Logger.error('Forced exit after shutdown timeout');
            process.exit(1);
        }, 10_000);

        server.close(async (error) => {
            clearTimeout(forceExit);

            if (error) {
                Logger.error(`Error closing HTTP server: ${error}`);
                process.exitCode = 1;
            } else {
                Logger.info('HTTP server closed');
            }

            try {
                await disconnectDatabase();
            } catch (disconnectError) {
                Logger.error(`Error closing MongoDB connection: ${disconnectError}`);
                process.exitCode = 1;
            }
        });
    };

    process.once('SIGTERM', () => shutdown('SIGTERM'));
    process.once('SIGINT', () => shutdown('SIGINT'));

    return server;
}

startServer().catch((error: unknown) => {
    Logger.error(`Application startup failed: ${error}`);
    process.exit(1);
});
