import {prismaClient} from "../../../application/database/index.js";
import {message as message,status} from "../../../helper/message/index.js";
import {paginate} from "../../../helper/pagination/index.js";
import {ResponseError} from "../../../helper/error/global/index.js";
import moment from "moment-timezone";

export const serviceListWorkLocation = async (request) => {
    try {
        const filters = {};
        if (request.job_location_name) {
            filters.job_location_name = {
                contains: request.job_location_name,
                mode: status.insensitive
            };
        }
        const data = await prismaClient.master_job_locations.findMany({
            where: filters
        });
        return data;
    } catch (error) {
        throw new ResponseError (500, error);
    } finally {
        await prismaClient.$disconnect();
    }
}

export const serviceCreateWorkLocation = async (request) => {
    try {
        if (!['Active', 'Deactive'].includes(request.status)) {
            throw new ResponseError(500, message.invalidStatusValue);
        }
        const resultData = {
            job_location_name : request.job_location_name,
            status : request.status,
            created_at: request.currentTime,
            updated_at: request.currentTime
        }
        const data = await prismaClient.master_job_locations.create({
            data: resultData
        });
        return {message : message.success};
    } catch (error) {
        throw new ResponseError (500, error);
    } finally {
        await prismaClient.$disconnect();
    }
}

export const serviceEditWorkLocation = async (request) => {
    try {
        let updatedData = {};
        if(request.job_location_name){
            updatedData.job_location_name = request.job_location_name;
            updatedData.updated_at = moment().tz("Asia/Jakarta").format();
        }
        if(request.status){
            updatedData.status = request.status;
            updatedData.updated_at = moment().tz("Asia/Jakarta").format();
        }

        const data = await prismaClient.master_job_locations.update({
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
        const data = await prismaClient.master_job_locations.delete({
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