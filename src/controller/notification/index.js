import {
    serviceListNotif,
    serviceCreateNotif,
    serviceDetailNotif,
    serviceDeleteNotif
} from "../../service/notification/index.js";

export const listNotif = async (req, res, next) => {
    try {
        const user_id = req.user.user_id;
        const request = req.body;
        request.user_id = user_id;
        request.currentTime = req.currentTime;
        request.title = req.query.title;
        request.date = req.query.date; 
        request.order = req.query.order;
        const result = await serviceListNotif(request)
        res.status(200).json({
            data: result
        });
    } catch (e) {
        next(e);
    }
}

export const detailNotif = async (req, res, next) => {
    try {
        const user_id = req.user.user_id;
        const request = req.body;
        request.user_id = user_id;
        request.currentTime = req.currentTime;
        request.notifId = req.params.notifId;
        const result = await serviceDetailNotif(request)
        res.status(200).json({
            data: result
        });
    } catch (e) {
        next(e);
    }
}

export const deleteNotif = async (req, res, next) => {
    try {
        const user_id = req.user.user_id;
        const request = req.body;
        request.user_id = user_id;
        request.currentTime = req.currentTime;
        request.notifId = req.params.notifId;
        const result = await serviceDeleteNotif(request)
        res.status(200).json({
            data: result
        });
    } catch (e) {
        next(e);
    }
}

export const createNotif = async (req, res, next) => {
    try {
        const user_id = req.user.user_id;
        const request = req.body;
        request.user_id = user_id;
        request.currentTime = req.currentTime;
        const result = await serviceCreateNotif(request)
        res.status(200).json({
            data: result
        });
    } catch (e) {
        next(e);
    }
}