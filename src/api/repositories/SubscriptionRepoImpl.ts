import SubscriptionModel from '../models/Subscription';
import type { SubscriptionRepository, SubscriptionStatus } from './SubscriptionRepository';
import { ConflictError } from '../../errors/AppError';

class SubscriptionRepoImpl implements SubscriptionRepository {
    async createForUser(userId: string): Promise<SubscriptionStatus> {
        try {
            const subscription = await SubscriptionModel.create({ userId });
            return { userId: subscription.userId, subscribed: subscription.subscribed, createdAt: subscription.createdAt };
        } catch (error) {
            if (typeof error === 'object' && error !== null && 'code' in error && error.code === 11000) {
                throw new ConflictError('Subscription already registered');
            }
            throw error;
        }
    }

    async getStatusByUserId(userId: string): Promise<SubscriptionStatus> {
        const subscription = await SubscriptionModel.findOne({ userId }).exec();
        return subscription
            ? { userId, subscribed: subscription.subscribed, createdAt: subscription.createdAt }
            : { userId, subscribed: false };
    }
}

export default SubscriptionRepoImpl;
