import type {
    NextFunction,
    Request,
    RequestHandler,
    Response
} from 'express';

export const asyncHandler = <
    Params,
    ResponseBody,
    RequestBody,
    Query
>(
    fn: (
        req: Request<Params, ResponseBody, RequestBody, Query>,
        res: Response<ResponseBody>,
        next: NextFunction
    ) => Promise<void>
): RequestHandler<Params, ResponseBody, RequestBody, any> => {
    return (req, res, next): void => {
        fn(req, res, next).catch(next);
    };
};