import 'express';

declare global {
    namespace Express {
        interface Request {
            userdata?: { userId: string };
            requestId?: string;
        }
    }
}
