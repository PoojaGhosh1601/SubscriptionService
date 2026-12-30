import './config/loadEnv';
import serverless from 'serverless-http';
import { createServer } from './server';
import AppConfig from './config/appConfig';

if (!AppConfig.cognito.userPoolId || AppConfig.cognito.clientIds.length === 0) {
    throw new Error('COGNITO_USER_POOL_ID and at least one Cognito client ID are required');
}

export const handler = serverless(createServer());
