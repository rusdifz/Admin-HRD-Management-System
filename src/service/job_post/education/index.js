import {prismaClient} from "../../../application/database/index.js";
import {message as message,status} from "../../../helper/message/index.js";
import {paginate} from "../../../helper/pagination/index.js";
import {ResponseError} from "../../../helper/error/global/index.js";
import moment from 'moment-timezone';

export const serviceListEducation = async (request) => {
    try {
        const filters = {};
        if (request.education_name) {
            filters.education_name = {
                contains: request.education_name,
                mode: status.insensitive
            };
        }
        const data = await prismaClient.master_education.findMany({
            where: filters
        });
        return data;
    } catch (error) {
        throw new ResponseError (500, error);
    } finally {
        await prismaClient.$disconnect();
    }
}

export const serviceCreateEducation = async (request) => {
    try {
        if (!['Active', 'Deactive'].includes(request.status)) {
            throw new ResponseError(500, message.invalidStatusValue);
        }
        const resultData = {
            education_name : request.education_name,
            status : request.status,
            created_at: request.currentTime,
            updated_at: request.currentTime
        }
        const data = await prismaClient.master_education.create({
            data: resultData
        });
        return {message : message.success};
    } catch (error) {
        throw new ResponseError (500, error);
    } finally {
        await prismaClient.$disconnect();
    }
}

export const serviceEditEducation = async (request) => {
    try {
        let updatedData = {};
        if(request.education_name){
            updatedData.education_name = request.education_name;
            updatedData.updated_at = moment().tz("Asia/Jakarta").format();
        }
        if(request.status){
            updatedData.status = request.status;
            updatedData.updated_at = moment().tz("Asia/Jakarta").format();
        }

        const data = await prismaClient.master_education.update({
            where: {
                id: request.id
            },
            data: updatedData
        });
        return {
            message: message.success,
            data: data
        };
    } catch (error) {
        throw new ResponseError(500, error);
    } finally {
        await prismaClient.$disconnect();
    }
}

export const serviceDeleteEducation = async (request) => {
    try {
        const data = await prismaClient.master_education.delete({
            where: {
                id: request.id
            }
        });
        return {
            message: message.deleted,
            data: data
        };
    } catch (e){
        throw new ResponseError(500, e);
    } finally {
        await prismaClient.$disconnect();
    }
}