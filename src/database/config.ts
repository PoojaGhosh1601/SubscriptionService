import mongoose from 'mongoose';
import AppConfig from '../config/appConfig';
import Logger from '../utils/logger';
import { DynamoDBClient, DescribeTableCommand } from '@aws-sdk/client-dynamodb';

const { host, port, database, username, password, authSource, pool } = AppConfig.mongo;
const credentials = username ? `${encodeURIComponent(username)}:${encodeURIComponent(password)}@` : '';
const connectionUrl = `mongodb://${credentials}${host}:${port}/${encodeURIComponent(database)}${username ? `?authSource=${encodeURIComponent(authSource)}` : ''}`;

export async function connectDatabase(): Promise<void> {
    if (AppConfig.database.provider === 'dynamodb') {
        Logger.info('Using DynamoDB');
        return;
    }
    await mongoose.connect(connectionUrl, { minPoolSize: pool.min, maxPoolSize: pool.max });
    Logger.info('Connected to MongoDB');
}

export async function disconnectDatabase(): Promise<void> {
    if (AppConfig.database.provider === 'dynamodb') return;
    await mongoose.disconnect();
    Logger.info('Disconnected from MongoDB');
}

export async function checkDatabaseHealth(): Promise<void> {
    if (AppConfig.database.provider === 'dynamodb') {
        const client = new DynamoDBClient({});
        await client.send(new DescribeTableCommand({ TableName: AppConfig.database.dynamodbTable }));
        return;
    }
    const connection = mongoose.connection;
    if (connection.readyState !== 1 || !connection.db) throw new Error('MongoDB is not connected');
    await connection.db.admin().ping();
}
