import { prismaClient } from "../../application/database/index.js";
import { v4 as uuidv4 } from 'uuid';
import { ResponseError } from "../../helper/error/global/index.js";
import { message as message } from "../../helper/message/index.js";
import { logger } from "../../application/logging/index.js";
import { generatePassword, hashPassword } from "../../middleware/auth/index.js";
import { serviceSendEmailRegistrationMitra } from "../../helper/email/index.js";
import { request } from "express";
import { validate } from "../../validation/index.js";
import { validateJobSpecialistCreated, validateJobSpecialistUpdated } from "../../validation/master_data/index.js"


export const masterJobSpecialistGetService = async (request) => {
    try {

        const page = Number(request.queries.paginate);
        const perPage = Number(request.queries.limit);
        const whereClause = {}

        if (request?.queries?.key_search) {
            whereClause.job_specialist_name = {
                contains: request?.queries?.key_search,
            }
        }

        console.log(whereClause)

        const getList = await prismaClient.master_job_specialists.findMany({
            where: whereClause,
            select: {
                id: true,
                job_specialist_name: true,
                status: true
            },
            orderBy: {
                job_specialist_name: 'asc'
            },
            take: perPage,
            skip: (page - 1) * perPage,

        })

        const countRecord = await prismaClient.master_job_specialists.count({
            where: whereClause
        })

        const count = countRecord / perPage

        let paginate = []
        for (let i = 0; i < count; i++) {
            const element = i + 1;
            paginate.push(element)
        }

        return {
            message: 'success',
            data: {
                paginate: paginate,
                pages: page,
                job_specialist_data: getList
            }
        }
    } catch (error) {
        throw new ResponseError(500, error);
    } finally {
        await prismaClient.$disconnect();
    }
}
