import {prismaClient} from "../../../../application/database/index.js";
import {ResponseError} from "../../../../helper/error/global/index.js";
import {message as message} from "../../../../helper/message/index.js";
import { logger } from "../../../../application/logging/index.js";
import { roles } from "../../../../utils/roles/index.js";

export const serviceListQuestionType = async (request) => {
    try {
        const result = {
            pilihan_ganda : "Modul Pilihan Ganda",
            upload_document : "Modul Upload Document",
            essay : "Modul Essay",
            recording : "Modul Live Recording"
        }
        return result
    } catch (error) {
        throw new ResponseError (500, error);
    } finally {
        await prismaClient.$disconnect();
    }
}

export const serviceListMasterCategory = async (request) => {
    try {
        const data = await prismaClient.masterCategory.findMany({
            where : {
                type: "pretest"
            }
        })
        return data;
    } catch (error) {
        throw new ResponseError (500, error);
    } finally {
        await prismaClient.$disconnect();
    }
}

export const serviceListPretestModul= async (request) => {
    try {

        const dataModul = await prismaClient.freetestModul.findMany({
            where: {
                created_by: roles.admin,
                NOT: {
                    modul_name: null
                }
            },
            include: {
                pretestModulDetail: {}
            }
        })
        return dataModul;
    } catch (error) {
        throw new ResponseError (500, error);
    } finally {
        await prismaClient.$disconnect();
    }
}

export const serviceListPretestModulDetail = async (request) => {
    try {
        const masterCategories = await prismaClient.masterCategory.findMany({
            where: {
                type: "pretest"
            }
        })

        const dataModulDetails = await prismaClient.pretestModulDetail.findMany({
            where: {
                pretest_modul_id: request.pretest_modul_id
            }
        })

        const groupedData = masterCategories.map((category) => ({
            category_id: category.id,
            category_name: category.category_name,
            modul_details: dataModulDetails.filter(
                (detail) => detail.category_id === category.id
            ),
        }));

        return groupedData;
    } catch (error) {
        throw new ResponseError (500, error);
    } finally {
        await prismaClient.$disconnect();
    }
}