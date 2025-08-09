import { Request, Response, NextFunction } from 'express';

const errorHandler = (err: Error, req: Request, res: Response, next: NextFunction) => {
    const statusCode = (err as any).statusCode || 500;
    const message = err.message || 'Something went wrong';
    const data = (err as any).data || null;

    res.status(statusCode).json({
        success: false,
        error: {
            message,
            data
        }
    });
};

export default errorHandler;