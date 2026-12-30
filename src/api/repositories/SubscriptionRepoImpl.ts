import SubscriptionModel from '../models/Subscription';
import type { SubscriptionRepository, SubscriptionStatus } from './SubscriptionRepository';
import { ConflictError } from '../../errors/AppError';
import { DynamoDBClient } from '@aws-sdk/client-dynamodb';
import { DynamoDBDocumentClient, GetCommand, PutCommand } from '@aws-sdk/lib-dynamodb';
import AppConfig from '../../config/appConfig';

const dynamo = DynamoDBDocumentClient.from(new DynamoDBClient({}));

class SubscriptionRepoImpl implements SubscriptionRepository {
    async createForUser(userId: string): Promise<SubscriptionStatus> {
        if (AppConfig.database.provider === 'dynamodb') {
            const createdAt = new Date();
            try {
                await dynamo.send(new PutCommand({
                    TableName: AppConfig.database.dynamodbTable,
                    Item: { userId, subscribed: true, createdAt: createdAt.toISOString() },
                    ConditionExpression: 'attribute_not_exists(userId)'
                }));
            } catch (error) {
                if (typeof error === 'object' && error !== null && 'name' in error && error.name === 'ConditionalCheckFailedException') {
                    throw new ConflictError('Subscription already registered');
                }
                throw error;
            }
            return { userId, subscribed: true, createdAt };
        }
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
        if (AppConfig.database.provider === 'dynamodb') {
            const result = await dynamo.send(new GetCommand({
                TableName: AppConfig.database.dynamodbTable,
                Key: { userId },
                ConsistentRead: true
            }));
            if (!result.Item) return { userId, subscribed: false };
            return {
                userId,
                subscribed: Boolean(result.Item.subscribed),
                createdAt: result.Item.createdAt ? new Date(result.Item.createdAt as string) : undefined
            };
        }
        const subscription = await SubscriptionModel.findOne({ userId }).exec();
        return subscription
            ? { userId, subscribed: subscription.subscribed, createdAt: subscription.createdAt }
            : { userId, subscribed: false };
    }
}

export default SubscriptionRepoImpl;
