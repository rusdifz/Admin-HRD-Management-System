import { prismaClient } from "../../application/database/index.js";
import { v4 as uuidv4 } from 'uuid';
import { ResponseError } from "../../helper/error/global/index.js";
import { message as message } from "../../helper/message/index.js";
import { logger } from "../../application/logging/index.js";
import { generatePassword, hashPassword } from "../../middleware/auth/index.js";
import { serviceSendEmailRegistrationMitra } from "../../helper/email/index.js";
import { request } from "express";


export const serviceCreateMitraAccount = async (request) => {
    try {


        // validate req.body no null
        if (request?.mitra_data?.length < 1) {
            throw new ResponseError(400, "No data was provided. Please ensure all required fields are filled and try again.");
        }

        // validate duplocate email
        const validateDuplicateEmail = async (email) => {

            const checkedEmail = await prismaClient.users.findUnique({
                where: {
                    email: email
                }
            })

            if (checkedEmail) throw new ResponseError(400, `${email} already registered`)
        }

        // send email
        const sendEmail = async (data) => {

            const { error, message } = await serviceSendEmailRegistrationMitra(data)

            if (error) throw new ResponseError(500, message)
        }

        const arrPayloadMitra = []
        const arrPayloadMember = []
        for (const mitraDatas of request?.mitra_data) {
            // set payload mitra
            const payloadSendMitra = {
                id: uuidv4(),
                name: mitraDatas?.mitra_name,
                created_at: request.currentTime,
                updated_at: request.currentTime
            }

            for (const memberDatas of mitraDatas?.member) {

                await validateDuplicateEmail(memberDatas?.email)

                const { hashedPassword, password } = generatePassword();

                // set array payload member
                arrPayloadMember.push({
                    name: memberDatas?.name,
                    email: memberDatas?.email,
                    password: hashedPassword,
                    role: "mitra",
                    mitra_id: payloadSendMitra.id,
                    created_at: request.currentTime,
                    updated_at: request.currentTime
                })


                // send email process
                await sendEmail({ name: memberDatas?.name, email: memberDatas?.email, password: password, role: "mitra" })

            }
            // set array payload mitra
            arrPayloadMitra.push(payloadSendMitra)
        }



        if (arrPayloadMitra?.length > 0) {

            // save to mitra table
            await prismaClient.mitra.createMany({
                data: arrPayloadMitra,
            })

            // save to users table
            await prismaClient.users.createMany({
                data: arrPayloadMember,
            })
        }


        return { message: message.success }
    } catch (error) {
        throw new ResponseError(500, error);
    } finally {
        await prismaClient.$disconnect();
    }
}

export const serviceListMitraAccount = async (request) => {
    try {


        const page = Number(request.paginate);
        const perPage = Number(request.limit);

        const whereClause = {}

        if (request?.key_search) {
            whereClause.name = {
                contains: request?.key_search,
            };
        }

        const getList = await prismaClient.mitra.findMany({
            where: whereClause,
            select: {
                id: true,
                name: true,
                is_active: true,
            },
            orderBy: {
                name: 'asc',
            },
            take: perPage,
            skip: (page - 1) * perPage,
        });

        const countRecord = await prismaClient.mitra.count()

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
                mitra_list: getList
            }
        }

    } catch (error) {
        throw new ResponseError(500, error);
    } finally {
        await prismaClient.$disconnect();
    }
}

export const serviceMitraAccountDetail = async (request) => {
    try {

        const getData = await prismaClient.mitra.findUnique({
            where: {
                id: request?.mitra_id
            },
            select: {
                id: true,
                name: true,
                is_active: true,
            },
        })

        if (!getData) throw new ResponseError(500, "id invalid");


        const getMember = await prismaClient.users.findMany({
            where: {
                mitra_id: getData?.id,
                role: "mitra",

            },
            select: {
                name: true,
                email: true,
                photo: true
            }
        })

        const objData = {
            ...getData,
            member: getMember?.length > 0 ? getMember : null
        }

        return {
            message: message?.success,
            data: objData
        }
    } catch (error) {
        throw new ResponseError(500, error);
    } finally {
        await prismaClient.$disconnect();
    }
}