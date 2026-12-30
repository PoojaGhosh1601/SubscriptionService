import type { NextFunction, Request, Response } from 'express';
import { CognitoJwtVerifier } from 'aws-jwt-verify';
import { FetchError, JwtBaseError } from 'aws-jwt-verify/error';
import { UnauthorizedError } from '../../../errors/AppError';
import { AppError } from '../../../errors/AppError';
import AppConfig from '../../../config/appConfig';

type Verifier = ReturnType<typeof CognitoJwtVerifier.create>;
let verifier: Verifier | undefined;

function getVerifier(): Verifier {
    if (!AppConfig.cognito.userPoolId || AppConfig.cognito.clientIds.length === 0) {
        throw new Error('Cognito configuration is missing');
    }
    verifier ??= CognitoJwtVerifier.create({
        userPoolId: AppConfig.cognito.userPoolId,
        clientId: AppConfig.cognito.clientIds,
        tokenUse: 'access'
    });
    return verifier;
}

class Auth {
    async authenticate(req: Request, _res: Response, next: NextFunction): Promise<void> {
        if (AppConfig.auth.disabled) {
            req.userdata = { userId: AppConfig.auth.developmentUserId };
            next();
            return;
        }
        const match = req.get('authorization')?.match(/^Bearer\s+([^\s]+)$/i);
        if (!match) throw new UnauthorizedError('Missing or invalid bearer token');
        try {
            const payload = await getVerifier().verify(match[1]);
            const userId = payload[AppConfig.cognito.identityClaim];
            if (typeof userId !== 'string' || userId.length === 0) {
                throw new UnauthorizedError('Token does not contain a valid user identity');
            }
            req.userdata = { userId };
            next();
        } catch (error) {
            if (error instanceof UnauthorizedError) throw error;
            if (error instanceof FetchError) {
                throw new AppError('Authentication provider is unavailable', 503);
            }
            if (error instanceof JwtBaseError) {
                throw new UnauthorizedError('Invalid or expired token');
            }
            throw error;
        }
    }
}

export default new Auth();
