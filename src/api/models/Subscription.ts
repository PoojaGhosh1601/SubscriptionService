import { Schema, model } from 'mongoose';

export interface Subscription {
    userId: string;
    subscribed: boolean;
    createdAt: Date;
    updatedAt: Date;
}

const subscriptionSchema = new Schema<Subscription>({
    userId: { type: String, required: true, unique: true, index: true },
    subscribed: { type: Boolean, required: true, default: true }
}, { collection: 'subscriptions', timestamps: true });

export default model<Subscription>('Subscription', subscriptionSchema);
