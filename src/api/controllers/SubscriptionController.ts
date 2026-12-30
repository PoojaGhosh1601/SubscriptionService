import type { Request, Response } from 'express';
import { asyncHandler } from '../middlewares/handlers/asyncHandler';
import SubscriptionService from '../services/SubscriptionService';
import { ForbiddenError, ValidationError } from '../../errors/AppError';

interface SubscribeRequestBody {
    userId?: unknown;
    subscribed?: unknown;
}

interface SubscriptionStatusQuery {
    userId?: string;
}

function requireMatchingUserId(requestedUserId: unknown, authenticatedUserId: string): string {
    if (typeof requestedUserId !== 'string' || requestedUserId.trim().length === 0) {
        throw new ValidationError('userId is required');
    }
    const userId = requestedUserId.trim();
    if (userId !== authenticatedUserId) {
        throw new ForbiddenError('userId must match the authenticated user');
    }
    return userId;
}

class SubscriptionController {
    static register = asyncHandler(async (req: Request, res: Response): Promise<void> => {
        const authenticatedUserId = req.userdata?.userId;
        if (!authenticatedUserId) throw new Error('Authenticated user is missing');
        const body = req.body as SubscribeRequestBody;
        const userId = requireMatchingUserId(body?.userId, authenticatedUserId);
        if (body.subscribed !== true) {
            throw new ValidationError('subscribed must be true');
        }
        const data = await SubscriptionService.register(userId, req.requestId ?? '');
        res.status(201).json({ message: 'Subscription registered', data });
    });

    static getStatus = asyncHandler(async (req: Request<unknown, unknown, unknown, SubscriptionStatusQuery>, res: Response): Promise<void> => {
        const authenticatedUserId = req.userdata?.userId;
        if (!authenticatedUserId) throw new Error('Authenticated user is missing');
        const userId = requireMatchingUserId(req.query.userId, authenticatedUserId);
        const data = await SubscriptionService.getStatus(userId, req.requestId ?? '');
        res.status(200).json({ message: 'Subscription status retrieved', data });
    });
}


export default SubscriptionController;
