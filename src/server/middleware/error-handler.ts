import type {
    Request,
    Response,
    NextFunction
} from "express";

import { HttpError } from "../errors/http-error.js";

export function errorHandler(
    error: unknown,
    _req: Request,
    res: Response,
    next: NextFunction
): void {
    if (res.headersSent) {
        next(error);
        return;
    }

    if (error instanceof HttpError) {
        res.status(error.statusCode).json({
            error: {
                message: error.message
            }
        });

        return;
    }

    if (
        error instanceof SyntaxError &&
        "status" in error &&
        error.status === 400
    ) {
        res.status(400).json({
            error: {
                message: "Invalid JSON body"
            }
        });

        return;
    }

    console.error(error);

    res.status(500).json({
        error: {
            message: "Internal server error"
        }
    });
}