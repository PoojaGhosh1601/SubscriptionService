import swaggerJsdoc from 'swagger-jsdoc';
import AppConfig from '../../config/appConfig';

const apiVersion = AppConfig.app.apiVersion;

const options = {
    definition: {
        openapi: '3.0.0',
        info: {
            title: 'Subscription API',
            version: '1.0.0',
            description: 'Self-service subscription registration and status API',
            contact: {
                name: 'API Support',
                url: 'https://example.com',
                email: 'support@example.com'
            },
            license: {
                name: 'ISC'
            }
        },
        servers: [
            {
                url: `/api/${apiVersion}`,
                description: `Server ${AppConfig.app.server}`
            }
        ],
        components: {
            securitySchemes: {
                cognitoOAuth: {
                    type: 'oauth2',
                    flows: {
                        authorizationCode: {
                            authorizationUrl: `https://${AppConfig.cognito.domain}/oauth2/authorize`,
                            tokenUrl: `https://${AppConfig.cognito.domain}/oauth2/token`,
                            scopes: {
                                openid: 'Authenticate with the Cognito user pool',
                                email: 'Include the user email claim'
                            }
                        }
                    }
                }
            },
            schemas: {
                SuccessResponse: {
                    type: 'object',
                    properties: {
                        message: { type: 'string' },
                        data: { type: 'object' }
                    }
                },
                PaginatedResponse: {
                    type: 'object',
                    properties: {
                        message: { type: 'string' },
                        items: { type: 'array', items: { type: 'object' } },
                        total: { type: 'integer' },
                        page: { type: 'integer' },
                        limit: { type: 'integer' },
                        totalPages: { type: 'integer' }
                    }
                },
                ErrorResponse: {
                    type: 'object',
                    properties: {
                        message: { type: 'string' },
                        statusCode: { type: 'integer' }
                    }
                }
            },
            responses: {
                '200': { description: 'OK' },
                '201': { description: 'Created' },
                '400': { description: 'Bad Request' },
                '401': { description: 'Unauthorized' },
                '403': { description: 'Forbidden' },
                '404': { description: 'Not Found' },
                '409': { description: 'Conflict' },
                '422': { description: 'Unprocessable Entity' },
                '429': { description: 'Too Many Requests' }
            }
        }
    },
            apis: ['./src/api/routes/**/*.ts', './dist/api/routes/**/*.js']
};

export const specs = swaggerJsdoc(options);

if (AppConfig.auth.disabled) {
    const developmentSpecs = specs as unknown as {
        paths: Record<string, Record<string, { security?: unknown[] } | undefined> | undefined>;
        info: { description: string };
    };
    for (const pathItem of Object.values(developmentSpecs.paths)) {
        if (!pathItem) continue;
        for (const method of ['get', 'post', 'put', 'patch', 'delete'] as const) {
            const operation = pathItem[method];
            if (operation) operation.security = [];
        }
    }
    developmentSpecs.info.description += ' Development authentication bypass is enabled.';
}
