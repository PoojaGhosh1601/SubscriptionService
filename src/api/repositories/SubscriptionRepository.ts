export interface SubscriptionStatus {
    userId: string;
    subscribed: boolean;
    createdAt?: Date;
}

export interface SubscriptionRepository {
    createForUser(userId: string): Promise<SubscriptionStatus>;
    getStatusByUserId(userId: string): Promise<SubscriptionStatus>;
}
