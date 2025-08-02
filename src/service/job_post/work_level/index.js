import {prismaClient} from "../../../application/database/index.js";
import {message as message,status} from "../../../helper/message/index.js";
import {paginate} from "../../../helper/pagination/index.js";
import {ResponseError} from "../../../helper/error/global/index.js";
import moment from "moment-timezone"

export const serviceListWorkLevel = async (request) => {
    try {
        const filters = {};
        if (request.job_level_name) {
            filters.job_level_name = {
                contains: request.job_level_name,
                mode: status.insensitive
            };
        }
        const data = await prismaClient.master_job_levels.findMany({
            where: filters
        });
        return data;
    } catch (error) {
        throw new ResponseError (500, error);
    } finally {
        await prismaClient.$disconnect();
    }
}

export const serviceCreateWorkLevel = async (request) => {
    try {
        if (!['Active', 'Deactive'].includes(request.status)) {
            throw new ResponseError(500, message.invalidStatusValue);
        }
        const resultData = {
            job_level_name : request.job_level_name,
            status : request.status,
            created_at: request.currentTime,
            updated_at: request.currentTime
        }
        const data = await prismaClient.master_job_levels.create({
            data: resultData
        });
        return {message : message.success};
    } catch (error) {
        throw new ResponseError (500, error);
    } finally {
        await prismaClient.$disconnect();
    }
}

export const serviceEditWorkLevel = async (request) => {
    try {
        let updatedData = {};
        if(request.job_level_name){
            updatedData.job_level_name = request.job_level_name;
            updatedData.updated_at = moment().tz("Asia/Jakarta").format();
        }
        if(request.status){
            updatedData.status = request.status;
            updatedData.updated_at = moment().tz("Asia/Jakarta").format();
        }

        const data = await prismaClient.master_job_levels.update({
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

export const serviceDeleteWorkLevel = async (request) => {
    try {
        const data = await prismaClient.master_job_levels.delete({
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