import { logger } from "../../application/logging/index.js";
import { BASE_URL } from "../../helper/file/index.js"
import { prismaClient } from "../../application/database/index.js";
import { ResponseError } from "../../helper/error/global/index.js";
import { message as message, status } from "../../helper/message/index.js";
import axios from 'axios';
import 'dotenv/config';
import sha256 from "sha256";

export const serviceListPayslip = async (request, domain) => {
    try {
        logger.info("Request : ", request)
        const { years, month, product_digital_name } = request;
        const data = await prismaClient.payslip_history.findMany({
            where: {
                year: years ? years : undefined,
                month: month ? month : undefined,
                job_provider_id: {
                    name: product_digital_name ? {
                        contains: product_digital_name,
                        mode: status.insensitive
                    } : undefined,
                },
            },
            include: {
                job_provider: {
                    select: {
                        id: true,
                        name: true
                    }
                },
                employee: {
                    select: {
                        id: true,
                        registration_number_employees: true
                    }
                }
            }
        })
        const formattedData = data.map(item => {
            return {
                // file:item.file,
                file: domain + "/download/payslip/" + item.id,
                created_at: item.created_at,
                employee_id: item.employee?.id || null,
                registration_number_employees: item.employee?.registration_number_employees || null,
                product_digital_id: item?.job_provider_id || null,
                product_digital_name: item.job_provider?.name || null

            };
        });
        return formattedData;
    } catch (error) {
        throw new ResponseError(500, error);
    } finally {
        await prismaClient.$disconnect();
    }
}


export const serviceManualSend = async (request) => {
    try {
        const productDigitalId = request.product_digital_id;

        if (!productDigitalId) {
            throw new ResponseError(401, message.wrongPasssword);
        }
        const url = `https://api-hcms.scalastaging.online/admin/blast_payslip?product_digital_id=${productDigitalId}`;
        let attempts = 0;
        const maxRetries = 3;
        const retryDelay = 2000;

        const requestBody = {
            month: request?.month || null
        };

        logger.info("Request : ", request)

        logger.info("url : " + url)
        // while (attempts < maxRetries) {
        try {
            attempts++;
            const response = await axios({
                method: 'post',
                url: url,
                data: requestBody,
                headers: {
                    'Content-Type': 'multipart/form-data',
                    'screet_key': sha256('superadminhcms')
                }
            })

            if (!response || response.status !== 200 || !response.data) {
                logger.error(`Invalid response from Url. Status: ${response?.status}, Data: ${JSON.stringify(response?.data)}`);
                throw new ResponseError(500, 'Invalid response from Url');
            }

            return response.data;
        } catch (error) {
            logger.error(`Error fetching data from Url (Attempt ${attempts} of ${maxRetries}): ${error.message}`);

            if (attempts >= maxRetries) {
                logger.error('Max retries reached. Unable to fetch data from Url');
                throw new ResponseError(500, 'Unable to fetch data from Url after ' + attempts + ' attempts');
            }

            await new Promise(res => setTimeout(res, retryDelay));
        }
        // }
        return { message: message.success };
    } catch (error) {
        throw new ResponseError(500, error);
    } finally {
        await prismaClient.$disconnect();
    }
}