import type { RequestHandler } from 'express';

export const underMaintainance: RequestHandler = () => {
    console.log('System under maintenance');
};