const isDevelopment = ['development', 'dev', 'local'].includes(process.env.SERVER || 'development');

const AppConfig = {
    app: {
        name: process.env.APP_NAME || 'subscription-api',
        server: process.env.SERVER || 'development',
        isDevelopment,
        port: Number(process.env.PORT) || 3001,
        apiVersion: process.env.API_VERSION || 'v1'
    },
    auth: {
        disabled: process.env.AUTH_DISABLED === 'true' &&
            (isDevelopment || process.env.AUTH_DISABLED_IN_PRODUCTION === 'true'),
        developmentUserId: process.env.DEV_AUTH_USER_ID || 'pooja@verified'
    },
    swagger: {
        enabled: process.env.SWAGGER_ENABLED === 'true'
    },
    cognito: {
        userPoolId: process.env.COGNITO_USER_POOL_ID || '',
        clientIds: (process.env.COGNITO_CLIENT_IDS || process.env.COGNITO_CLIENT_ID || '')
            .split(',')
            .map((clientId) => clientId.trim())
            .filter(Boolean),
        swaggerClientId: process.env.COGNITO_SWAGGER_CLIENT_ID || '',
        domain: process.env.COGNITO_DOMAIN || '',
        swaggerRedirectUrl: process.env.COGNITO_SWAGGER_REDIRECT_URL ||
            'http://localhost:3001/docs/v1/oauth2-redirect.html',
        identityClaim: process.env.COGNITO_IDENTITY_CLAIM || 'username'
    },
    cors: { origin: process.env.CORS_ORIGIN || '*' },
    rateLimit: {
        windowMs: Number(process.env.RATE_LIMIT_WINDOW_MS) || 15 * 60 * 1000,
        max: Number(process.env.RATE_LIMIT_MAX) || 100
    },
    mongo: {
        host: process.env.MONGO_HOST || 'localhost',
        port: Number(process.env.MONGO_PORT) || 27017,
        database: process.env.MONGO_DATABASE || 'subscriptions',
        username: process.env.MONGO_USERNAME || '',
        password: process.env.MONGO_PASSWORD || '',
        authSource: process.env.MONGO_AUTH_SOURCE || 'admin',
        pool: {
            min: Number(process.env.MONGO_POOL_MIN) || 2,
            max: Number(process.env.MONGO_POOL_MAX) || 10
        }
    },
    database: {
        provider: process.env.DATABASE_PROVIDER || 'mongodb',
        dynamodbTable: process.env.DYNAMODB_TABLE || 'subscriptions'
    }
};

export default Object.freeze(AppConfig);
