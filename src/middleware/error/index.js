import {ResponseError} from "../../helper/error/global/index.js";
import {prismaErrorHandler} from "../../helper/error/prisma/index.js";
import {message} from "../../helper/message/index.js"
export const errorMiddleware = async (err, req, res, next) => {
    if (!err) {
        next();
        return;
    }

    console.log(err);
    if (err.code && err.code.startsWith('P')) {
        try {
            prismaErrorHandler(err);
        } catch (error) {
            return res.status(error.status).json({
                errors: error.message,
            }).end();
        }
    } else if (err instanceof ResponseError) {
        return res.status(err.status).json({
            errors: err.message,
        }).end();
    } else {
        return res.status(500).json({
            errors: message.internalServerError,
            message: err.message
        }).end();
    }

    // if (err instanceof ResponseError) {
    //     res.status(err.status).json({
    //         errors: err.message
    //     }).end();
    // }  else {
    //     res.status(500).json({
    //         errors: err.message
    //     }).end();
    // }
}