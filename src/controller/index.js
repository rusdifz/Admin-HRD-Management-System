import {
    registerAdmin
} from "../service/index.js";


export const test = async (req, res, next) => {
    try {
        res.status(200).json({
            data: "OK"
        });
    } catch (e) {
        next(e);
    }
}

export const register = async (req, res, next) => {
    try {
        if (!req.files || Object.keys(req.files).length === 0) {
            return res.status(400).json({
                error: "No files uploaded"
            });
        }
        const request = req.body;
        request.currentTime = req.currentTime
        const result = await registerAdmin(req.files, request);
        res.status(200).json({
            data: result
        });
    } catch (e) {
        next(e);
    }
}


