import {prismaClient} from "../../../application/database/index.js";
import {ResponseError} from "../../../helper/error/global/index.js";
import {message,status} from "../../../helper/message/index.js";
import { v4 as uuid } from "uuid";

export const serviceCreateRemunerationCalculates = async (request) => {
    try {
        const generateData = (data, type) => ({
            type_calculate: type,
            basic_salary: data.basic_salary,
            position_allowance: data.position_allowance,
            bpjstk_jkk_company: data.bpjstk_jkk_company,
            bpjstk_jkm_company: data.bpjstk_jkm_company,
            bpjstk_jht_company: data.bpjstk_jht_company,
            bpjstk_jp_company: data.bpjstk_jp_company,
            premi_bpjskes_company: data.premi_bpjskes_company,
            tax_company: data.tax_company,
            bpjstk_jht_employee: data.bpjstk_jht_employee,
            bpjstk_jp_employee: data.bpjstk_jp_employee,
            premi_bpjskes_employee: data.premi_bpjskes_employee,
            created_at: request.currentTime,
            updated_at: request.currentTime
        });
    
        const handleRemunerationData = async (data, type) => {
            const checkData = await prismaClient.remuneration_calculates.findFirst({
                where: { type_calculate: type }
            });
    
            return checkData
                ? await prismaClient.remuneration_calculates.update({
                    where: { id: checkData.id },
                    data
                })
                : await prismaClient.remuneration_calculates.create({ data });
        };
    
        const bulanData = generateData(request.bulan, status.month);
        const kontrakData = generateData(request.kontrak, status.contract);
    
        const [updateDataMonth, updateDataContract] = await Promise.all([
            handleRemunerationData(bulanData, status.month),
            handleRemunerationData(kontrakData, status.contract)
        ]);
    
        return {
            bulan: updateDataMonth,
            kontrak: updateDataContract
        };
    } catch (error) {
        throw new ResponseError (500, error);
    } finally {
        await prismaClient.$disconnect();
    }
};

export const serviceDetailRemunerationCalculates = async (request) => {
    try {
        const data = await prismaClient.remuneration_calculates.findMany({});
        const formattedData = data.reduce((acc, item) => {
            const key = item.type_calculate === "Per Bulan" ? "bulan" : "kontrak";
            
            acc[key] = {
                id: item.id,
                type_calculate: item.type_calculate,
                basic_salary: item.basic_salary,
                position_allowance: item.position_allowance,
                bpjstk_jkk_company: item.bpjstk_jkk_company,
                bpjstk_jkm_company: item.bpjstk_jkm_company,
                bpjstk_jht_company: item.bpjstk_jht_company,
                bpjstk_jp_company: item.bpjstk_jp_company,
                premi_bpjskes_company: item.premi_bpjskes_company,
                tax_company: item.tax_company,
                bpjstk_jht_employee: item.bpjstk_jht_employee,
                bpjstk_jp_employee: item.bpjstk_jp_employee,
                premi_bpjskes_employee: item.premi_bpjskes_employee,
                created_at: item.created_at,
                updated_at: item.updated_at
            };
            return acc;
        }, {});

        return formattedData;
    } catch (error) {
        throw new ResponseError (500, error);
    } finally {
        await prismaClient.$disconnect();
    }
}