import {prismaClient} from "../../../application/database/index.js";
import {message as message,status} from "../../../helper/message/index.js";
import {paginate} from "../../../helper/pagination/index.js";
import {ResponseError} from "../../../helper/error/global/index.js";
import moment from "moment-timezone";

export const serviceListJobSpecialization = async (request) => {
    try {
        const filters = {};
        if (request.job_specialist_name) {
            filters.job_specialist_name = {
                contains: request.job_specialist_name,
                mode: status.insensitive
            };
        }
        const data = await prismaClient.master_job_specialists.findMany({
            where: filters
        });
        return data;
    } catch (error) {
        throw new ResponseError (500, error);
    } finally {
        await prismaClient.$disconnect();
    }
}

export const serviceCreateJobSpecialization = async (request) => {
    try {
        if (!['Active', 'Deactive'].includes(request.status)) {
            throw new ResponseError(500, message.invalidStatusValue);
        }
        const resultData = {
            job_specialist_name : request.job_specialist_name,
            status : request.status,
            created_at: request.currentTime,
            updated_at: request.currentTime
        }
        const data = await prismaClient.master_job_specialists.create({
            data: resultData
        });
        return {message : message.success};
    } catch (error) {
        throw new ResponseError (500, error);
    } finally {
        await prismaClient.$disconnect();
    }
}

export const serviceEditJobSpecialization = async (request) => {
    try {
        let updatedData = {};
        if(request.job_specialist_name){
            updatedData.job_specialist_name = request.job_specialist_name;
            updatedData.updated_at = moment().tz("Asia/Jakarta").format();
        }
        if(request.status){
            updatedData.status = request.status;
            updatedData.updated_at = moment().tz("Asia/Jakarta").format();
        }

        const data = await prismaClient.master_job_specialists.update({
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

export const serviceDeleteJobSpecialization = async (request) => {
    try {
        const data = await prismaClient.master_job_specialists.delete({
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