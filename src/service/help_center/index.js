import {prismaClient} from "../../application/database/index.js";
import {ResponseError} from "../../helper/error/global/index.js";
import {message as message} from "../../helper/message/index.js";
import {validate} from "../../validation/index.js";
import { v4 as uuid } from "uuid";
import 'dotenv/config';
import { logger } from "../../application/logging/index.js";
import {BASE_URL} from "../../helper/file/index.js"
import {
    updateHelpCenterValidation,
    createHelpCenterValidation
} from "../../validation/help_center/index.js";


export const serviceGetHelpCenter = async () => {
    try {
        const data = await prismaClient.help_centers.findMany({
            select: {
                id: true,
                category: true,
                content: true,
                file: true,
            }
        })
        
        if (!data || data.length === 0) {
            throw new ResponseError(404, message.notFound);
        }
    
        const formattedData = data.map(item => {
            return {
                id: item.id,
                category: item.category,
                content: item.content,
                file: item.file ? BASE_URL + item.file : null
            };
        });
        return formattedData;
    } catch (error) {
        throw new ResponseError (500, error);
    } finally {
        await prismaClient.$disconnect();
    }
}

export const serviceUpdateHelpCenter = async (fileData, request) => {
    try {
        const helpCenter = validate(updateHelpCenterValidation, request);
        logger.info("Request : ", request)
        const totalDataInDatabase = await prismaClient.help_centers.count({
            where: {
                id: helpCenter.id
            }
        });

        if (totalDataInDatabase !== 1) {
            throw new ResponseError(404, message.notFound);
        }

        let data = {
            category: helpCenter.category,
            content: helpCenter.content,
            updated_at:request.currentTime
        };

        if (fileData.file && fileData.file.length > 0) {
            data.file = fileData.file[0].path;
        }

        const updateHelpCenter = await prismaClient.help_centers.update({
            where: {
                id : helpCenter.id
            },
            data : data
        })

        logger.info("Data : " ,data)
        return {message : message.success};
    } catch (error) {
        throw new ResponseError (500, error);
    } finally {
        await prismaClient.$disconnect();
    }
}

export const serviceCreateHelpCenter = async (fileData, request) => {
    try {
        const helpCenter = validate(createHelpCenterValidation, request);
        logger.info("Request : ", request)
        const data = {
            id: uuid().toString(),
            category: helpCenter.category,
            content: helpCenter.content,
            created_at: request.currentTime,
            updated_at: request.currentTime,
        };

        if (fileData.file && fileData.file.length !== 0) {
            data.file = fileData.file[0].path;
        } else {
            data.file = null;
        }

        logger.info("Data : ", data)

        const result = await prismaClient.help_centers.create({
            data: data
        });

        return {message : message.success};
    }  catch (error) {
        throw new ResponseError (500, error);
    } finally {
        await prismaClient.$disconnect();
    }
}