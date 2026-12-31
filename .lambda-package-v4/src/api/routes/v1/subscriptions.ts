import { Router } from 'express';
import Auth from '../../middlewares/auth';
import SubscriptionController from '../../controllers/SubscriptionController';

const registerRouter = Router();
const statusRouter = Router();
registerRouter.use(Auth.authenticate.bind(Auth));
statusRouter.use(Auth.authenticate.bind(Auth));

/**
 * @swagger
 * tags:
 *   name: Subscriptions
 *   description: Self-service subscription status
 * /Subscribe:
 *   post:
 *     summary: Register the authenticated user as subscribed
 *     tags: [Subscriptions]
 *     security:
 *       - cognitoOAuth: [openid]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [userId, subscribed]
 *             properties:
 *               userId:
 *                 type: string
 *                 example: pooja@verified
 *               subscribed:
 *                 type: boolean
 *                 enum: [true]
 *                 example: true
 *     responses:
 *       201:
 *         description: Subscription registered
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 message: { type: string, example: Subscription registered }
 *                 data:
 *                   type: object
 *                   properties:
 *                     userId: { type: string }
 *                     subscribed: { type: boolean, example: true }
 *                     createdAt: { type: string, format: date-time }
 *       401: { description: Missing, invalid, or expired Cognito access token }
 *       403: { description: Request userId does not match the authenticated user }
 *       422: { description: userId is missing or subscribed is not true }
 *       409: { description: Subscription already registered }
 */
registerRouter.post('/', SubscriptionController.register);

/**
 * @swagger
 * /subscriptions/getStatus:
 *   get:
 *     summary: Get a user's subscription status
 *     tags: [Subscriptions]
 *     security:
 *       - cognitoOAuth: [openid]
 *     parameters:
 *       - in: query
 *         name: userId
 *         required: true
 *         schema:
 *           type: string
 *         example: pooja@verified
 *     responses:
 *       200:
 *         description: Current status, false when no record exists
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 message: { type: string, example: Subscription status retrieved }
 *                 data:
 *                   type: object
 *                   properties:
 *                     userId: { type: string }
 *                     subscribed: { type: boolean }
 *       401: { description: Missing, invalid, or expired Cognito access token }
 *       403: { description: Query userId does not match the authenticated user }
 *       422: { description: userId query parameter is missing }
 */
statusRouter.get('/getStatus', SubscriptionController.getStatus);

export { registerRouter, statusRouter };
