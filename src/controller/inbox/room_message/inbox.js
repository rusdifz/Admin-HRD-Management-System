import {
    serviceListRolesProductDigital,
    serviceUsersRolesProductDigital,
    serviceCreateRoomMessage,
    serviceListRoomMessage,
    serviceDetailRoomMessage,
    serviceCreateReplyDetailRoomMessage,
    serviceCreateRoomMessageInDetail
} from "../../../service/inbox/room_message/index.js";

export const getListRolesProductDigital = async (req, res, next) => {
    try {
        const request = req.body;
        const user_id = req.user.user_id;
        request.user_id = user_id;
        request.roles = req.params.roles;
        const data = await serviceListRolesProductDigital(request);
        res.status(200).json({
            data: data
        });
    } catch (e) {
        next(e);
    }
}

export const getUsersProductDigital = async (req, res, next) => {
    try {
        const request = req.body;
        request.user_id = req.user.user_id;
        request.currentTime = req.currentTime;
        const data = await serviceUsersRolesProductDigital(request);
        res.status(200).json({
            data: data
        });
    } catch (e) {
        next(e);
    }
}

export const createRoomMessage = async (req, res, next) => {
    try {
        const request = req.body;
        const user_id = req.user.user_id;
        request.user_id = user_id;
        request.employee_id = req.params.employee_id;
        request.currentTime = req.currentTime;
        const data = await serviceCreateRoomMessage(req.files, request);
        res.status(200).json({
            data: data
        });
    } catch (e) {
        next(e);
    }
}
export const createRoomMessageInDetail = async (req, res, next) => {
    try {
        const request = req.body;
        const user_id = req.user.user_id;
        request.user_id = user_id;
        request.currentTime = req.currentTime;
        const data = await serviceCreateRoomMessageInDetail(req.files, request);
        res.status(200).json({
            data: data
        });
    } catch (e) {
        next(e);
    }
}

export const listRoomMessage = async (req, res, next) => {
    try {
        const request = req.body;
        const user_id = req.user.user_id;
        request.currentTime = req.currentTime;
        request.user_id = user_id;
        request.years = req.query.years;
        request.month = req.query.month;
        request.roles = req.query.roles;
        request.product_digital_name = req.query.product_digital_name;
        const data = await serviceListRoomMessage(request);
        res.status(200).json({
            data: data
        });
    } catch (e) {
        next(e);
    }
}

export const detailRoomMessage = async (req, res, next) => {
    try {
        const request = req.body;
        const user_id = req.user.user_id;
        request.user_id = user_id;
        request.room_message_id = req.params.room_message_id;
        const data = await serviceDetailRoomMessage(request);
        res.status(200).json({
            data: data
        });
    } catch (e) {
        next(e);
    }
}

export const createReplyDetailMessage = async (req, res, next) => {
    try {
        const request = req.body;
        const user_id = req.user.user_id;
        request.user_id = user_id;
        request.room_message_id = req.params.room_message_id;
        request.currentTime = req.currentTime;
        const data = await serviceCreateReplyDetailRoomMessage(req.files,request);
        res.status(200).json({
            data: data
        });
    } catch (e) {
        next(e);
    }
}