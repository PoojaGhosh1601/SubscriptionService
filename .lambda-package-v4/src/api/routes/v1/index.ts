import { Router } from 'express';
import { registerRouter, statusRouter } from './subscriptions';

const router = Router();
router.use('/Subscribe', registerRouter);
router.use('/subscriptions', statusRouter);
export default router;
