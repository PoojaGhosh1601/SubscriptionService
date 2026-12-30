import type { SubscriptionRepository, SubscriptionStatus } from '../repositories/SubscriptionRepository';
import SubscriptionRepoImpl from '../repositories/SubscriptionRepoImpl';
import Logger from '../../utils/logger';

class SubscriptionService {
    private static readonly repository: SubscriptionRepository = new SubscriptionRepoImpl();

    static async register(userId: string, requestId: string): Promise<SubscriptionStatus> {
        const result = await this.repository.createForUser(userId);
        Logger.info(`Subscription registered: userId=${userId} requestId=${requestId}`);
        return result;
    }

    static async getStatus(userId: string, requestId: string): Promise<SubscriptionStatus> {
        const result = await this.repository.getStatusByUserId(userId);
        Logger.info(`Subscription status retrieved: userId=${userId} subscribed=${result.subscribed} requestId=${requestId}`);
        return result;
    }
}

export default SubscriptionService;
