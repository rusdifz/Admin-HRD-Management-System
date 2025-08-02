import {ResponseError} from "../../../helper/error/global/index.js";
import {prismaClient} from "../../../application/database/index.js";
import {message,status} from "../../../helper/message/index.js";
import {BASE_URL} from "../../../helper/file/index.js"
import 'dotenv/config';
import { logger } from "../../../application/logging/index.js";

export const serviceListRolesProductDigital = async (request) => {
    try {
        const roles = request.roles;
        logger.info("Request : ", request)
        let data = {}
        if(roles == "product_digital") {
            data = await prismaClient.job_provider.findMany({
                select: {
                    id:true,
                    product_digital_name:true
                }
            });
        } else if (roles == "job_seeker") {
            data = await prismaClient.job_seeker.findMany({
                select: {
                    gender:true
                }
            });
        }
        return data;
    } catch (error) {
        throw new ResponseError (500, error);
    } finally {
        await prismaClient.$disconnect();
    }
}

export const serviceUsersRolesProductDigital = async (request) => {
    try {
        logger.info("Request : ", request)

        // let roles;
        // if(request.roles == 'product_digital'){
        //     roles = 'product digital'
        // } else {
        //     roles = 'job seeker'
        // }
        const data = await prismaClient.users.findMany({
            where: {
                NOT: {
                    roles:"superadmin"
                },
            },
            select: {
                id:true,
                username:true,
                email:true
            }
        });
        return data;
    } catch (error) {
        throw new ResponseError (500, error);
    } finally {
        await prismaClient.$disconnect();
    }
}

export const serviceCreateRoomMessage = async (fileData,request) => {
    try {
        let scheduleDate = new Date(request.schedule);
        if(!request.schedule) {
            scheduleDate = request.currentTime
        }
        logger.info("Request : ", request)

        let pathFile = null;
        if(fileData.file){
            pathFile = fileData.file[0].path;
        } else {
            pathFile = null;
        }

        const dataUsers = await prismaClient.users.findFirst({
            where: {
                id: request.employee_id
            },
            select: {
                username:true,
                email:true,
                roles:true,
                product_digital_id:true,
                job_seeker_id:true
            }
        });

        let product_digital_id;
        if(dataUsers.roles == "product digital"){
            product_digital_id = dataUsers.product_digital_id;
        } else {
            product_digital_id = dataUsers.job_seeker_id;
        }
        
        const resultRoomMessage = await prismaClient.room_message.create({
            data: {
                title: request.title,
                type_user: dataUsers.roles,
                recipent_id: request.employee_id,
                schedule: scheduleDate,
                status: true,
                is_priority: true,
                created_at: request.currentTime,
                updated_at: request.currentTime,
                productDigital: {
                    connect: { id: product_digital_id }
                },
                sender: {
                    connect: { id: request.user_id }
                }
            },
            select: {
                id:true,
                title: true,
                type_user: true,
                sender_id: true,
                schedule: true,
                status: true,
                is_priority: true,
                created_at: true,
                updated_at: true,
            }
        });

        const dataDetailMessage = await prismaClient.detail_message.create({
            data: {
                sender_id: request.user_id,
                room_message_id: resultRoomMessage.id,
                created_at: request.currentTime,
                updated_at: request.currentTime,
                main_text: request.main_text,
                file:pathFile
            }
        });
        logger.info("Data Detail Message : ", dataDetailMessage)
        return {message:message.success};
    } catch (error) {
        throw new ResponseError (500, error);
    } finally {
        await prismaClient.$disconnect();
    }
}


export const serviceCreateRoomMessageInDetail = async (fileData,request) => {
    try {
        let scheduleDate = new Date(request.schedule);
        if(!request.schedule) {
            scheduleDate = request.currentTime
        }
        logger.info("Request : ", request)

        let pathFile = null;
        if(fileData.file){
            pathFile = fileData.file[0].path;
        } else {
            pathFile = null;
        }

        const dataRoomMessage = await prismaClient.room_message.findFirst({
            where: {
                id: request.room_message_id,
            },
            select: {
                recipent_id:true
            }
        });

        const dataUsers = await prismaClient.users.findFirst({
            where: {
                id: dataRoomMessage.recipent_id
            },
            select: {
                username:true,
                email:true,
                roles:true,
                product_digital_id:true,
                job_seeker_id:true
            }
        });

        let product_digital_id;
        if(dataUsers.roles == "product digital"){
            product_digital_id = dataUsers.product_digital_id;
        } else {
            product_digital_id = dataUsers.job_seeker_id;
        }

        const dataDetailMessage = await prismaClient.detail_message.create({
            data: {
                sender_id: request.user_id,
                room_message_id: request.room_message_id,
                created_at: request.currentTime,
                updated_at: request.currentTime,
                main_text: request.main_text,
                file:pathFile
            }
        });
        logger.info("Data Detail Message : ", dataDetailMessage)
        return {message:message.success};
    } catch (error) {
        throw new ResponseError (500, error);
    } finally {
        await prismaClient.$disconnect();
    }
}

export const serviceListRoomMessage = async (request) => {
    try {
        const currentTime = new Date(request.currentTime);
        // const years = request.years ? parseInt(request.years) : currentTime.getUTCFullYear();
        // const month = request.month ? parseInt(request.month) : currentTime.getUTCMonth() + 1;
        const years = request.years ? parseInt(request.years) : currentTime.getUTCFullYear();
        const month = request.month ? parseInt(request.month) : null;
        const roles = request.roles;
        const productDigitalName = request.product_digital_name;
        
        logger.info("Request : ", request)
        
        let startDate = null;
        let endDate = null;

        if (month) {
            startDate = new Date(`${years}-${String(month).padStart(2, '0')}-01T00:00:00Z`);
            if (month === 12) {
                endDate = new Date(`${years + 1}-01-01T00:00:00Z`);
            } else {
                endDate = new Date(`${years}-${String(month + 1).padStart(2, '0')}-01T00:00:00Z`);
            }
        } else if (years) {
            startDate = new Date(`${years}-01-01T00:00:00Z`);
            endDate = new Date(`${years + 1}-01-01T00:00:00Z`);
        }

        console.log("Filter tanggal:", startDate, endDate);

        const data = await prismaClient.room_message.findMany({
            where: {
                sender_id: request.user_id,
                ...(startDate && endDate && {
                    created_at: {
                        gte: startDate,
                        lt: endDate
                    }
                }),
                ...(roles && { type_user: roles }),
                ...(productDigitalName && {
                    job_provider: {
                        name: productDigitalName,
                        mode: status.insensitive
                    }
                })
            },
            include: {
                detail_message: {
                    select: {
                        id: true,
                        main_text: true,
                        is_read:true,
                        file:true
                    }
                },
                job_provider: {
                    select: {
                        id: true,
                        product_digital_name: true
                    }
                },
                //sender id harus dipastikan apakah dia user id
                // sender: {
                //     select: {
                //         id:true,
                //         username:true,
                //         photo:true
                //     }
                // }
            }
        });

        if (!data || data.length === 0) {
            return {};
        }

        const formattedData = data.map(item => {
            const createdAtWithOffset = new Date(item.created_at);
            createdAtWithOffset.setHours(createdAtWithOffset.getHours() + 7);
            let isRead = item.detail_message.length > 0 ? item.detail_message[0].is_read : false;
            return {
                room_message_id: item.id,
                title: item.title,
                sender_name : item?.sender?.name,
                photo:item?.sender?.photo ?? null,
                schedule: item.schedule,
                created_at: createdAtWithOffset,
                is_read:isRead,
                product_digital_name:item.job_provider.name,
                detail_message: item.detail_message
            };
        });

        return formattedData;
    } catch (error) {
        throw new ResponseError (500, error);
    } finally {
        await prismaClient.$disconnect();
    }
}

export const serviceDetailRoomMessage = async (request) => {
    try {
        const dataDetailMessage = await prismaClient.detail_message.findMany({
            where: {
                room_message_id: request.room_message_id,
                sender_id: request.user_id,
            },
        });
    
        logger.info("Request : ", request)
    
        const senderIdsToUpdate = dataDetailMessage.map(item => item.sender_id);
        logger.info("senderIdsToUpdate : ",senderIdsToUpdate)
        const updateDetailMessages = await prismaClient.detail_message.updateMany({
            where: {
                room_message_id: request.room_message_id,
                sender_id: {
                    in: senderIdsToUpdate
                }
            },
            data: {
                is_read: true
            }
        });
    
        const data = await prismaClient.detail_message.findMany({
            where: {
                room_message_id: request.room_message_id,
                sender_id: request.user_id,
            },
            select: {
                id:true,
                sender_id: true,
                opening_text: true,
                main_text: true,
                closing_text: true,
                is_read: true,
                room_message_id: true,
                file:true,
                room_message: {
                    select: {
                        id: true,
                        job_provider_id: true,
                        title:true,
                        job_provider: {
                            select: {
                                name: true,
                            }
                        },
                        //sender id harus dipastikan apakah dia user id
                        // sender: {
                        //     select: {
                        //         id: true,
                        //         username: true,
                        //         photo:true
                        //     }
                        // }
                    }
                }
            }
        });
    
        const formattedData = data.map(item => {
            return {
                photo:item?.room_message?.sender?.photo ?? null,
                opening_text: item.opening_text,
                main_text: item.main_text,
                closing_text: item.closing_text,
                is_read: item.is_read,
                room_message_id: item.room_message_id,
                product_digital_name:item.room_message.job_provider.name,
                sender_name: item.room_message?.sender?.name,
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

export const serviceCreateReplyDetailRoomMessage = async (fileData,request) => {
    try {
        let pathFile = null;
        if(fileData.file){
            pathFile = fileData.file[0].path;
        }
        logger.info("Request : ", request)
        const data = await prismaClient.detail_message.create({
            data: {
                main_text:request.main_text,
                file:pathFile,
                sender_id: request.user_id,
                room_message_id: request.room_message_id,
                created_at: request.currentTime,
                updated_at: request.currentTime,
            }
        });
        logger.info("Data : ", data)
        return {message:message.success};
    } catch (error) {
        throw new ResponseError (500, error);
    } finally {
        await prismaClient.$disconnect();
    }
}