import mongoose from 'mongoose';
import AppConfig from '../config/appConfig';
import Logger from '../utils/logger';

const { host, port, database, username, password, authSource, pool } = AppConfig.mongo;
const credentials = username ? `${encodeURIComponent(username)}:${encodeURIComponent(password)}@` : '';
const connectionUrl = `mongodb://${credentials}${host}:${port}/${encodeURIComponent(database)}${username ? `?authSource=${encodeURIComponent(authSource)}` : ''}`;

export async function connectDatabase(): Promise<void> {
    await mongoose.connect(connectionUrl, { minPoolSize: pool.min, maxPoolSize: pool.max });
    Logger.info('Connected to MongoDB');
}

export async function disconnectDatabase(): Promise<void> {
    await mongoose.disconnect();
    Logger.info('Disconnected from MongoDB');
}

export async function checkDatabaseHealth(): Promise<void> {
    const connection = mongoose.connection;
    if (connection.readyState !== 1 || !connection.db) throw new Error('MongoDB is not connected');
    await connection.db.admin().ping();
}
