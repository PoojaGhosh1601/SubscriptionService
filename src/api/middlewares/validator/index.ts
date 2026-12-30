import type { RequestHandler } from 'express';
import { validationResult, type ValidationChain } from 'express-validator';

import { ValidationError } from '../../../errors/AppError';

export function Validate(requirements: ValidationChain[]): RequestHandler {
    return async (req, _res, next) => {
        await Promise.all(requirements.map((requirement) => requirement.run(req)));

        const errors = validationResult(req);
        if (!errors.isEmpty()) {
            const message = errors
                .array()
                .map(({ msg }) => String(msg))
                .join(', ');

            next(new ValidationError(message));
            return;
        }

        next();
    };
}
