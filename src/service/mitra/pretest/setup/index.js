import {prismaClient} from "../../../../application/database/index.js";
import {ResponseError} from "../../../../helper/error/global/index.js";
import {message as message} from "../../../../helper/message/index.js";
import { logger } from "../../../../application/logging/index.js";
import { v4 as uuidv4 } from "uuid";
import { roles } from "../../../../utils/roles/index.js";


export const serviceCreatePretestModulBefore = async (request) => {
    try {
        const uuid = uuidv4();
        const data = await prismaClient.freetest_modul.create({
            data: {
                id: uuid,
                modul_name: request.modul_name,
                active: 'Active',
                createdAt: request.currentTime,
                updatedAt: request.currentTime,
            }
        });
        return {message : data.id}
    } catch (error) {
        throw new ResponseError (500, error);
    } finally {
        await prismaClient.$disconnect();
    }
}

export const serviceCreatePretestModul = async (request) => {
    try {
        logger.info("request : ",request)
        const modulDetail = await prismaClient.pretest_modul_detail.findMany({
            where: {
                pretest_modul_id: request.pretest_modul_id
            }
        })
        if(modulDetail.length === 0 ){
            throw new ResponseError(401, "Modul Detail Cannot be empty");
        }
        const data = await prismaClient.freetest_modul.update({
            where: {
                id: request.pretest_modul_id
            },
            data: {
                modul_name:request.modul_name,
            }
        });
        return {message : message.success}
    } catch (error) {
        throw new ResponseError (500, error);
    } finally {
        await prismaClient.$disconnect();
    }
}

export const serviceCreatePretestQuestionMultipleChoice = async (request) => {
    try {
        console.log("Request body:", request);

        // Validasi jika category_id tidak ditemukan
        const masterCategory = await prismaClient.master_category.findFirst({
            where: {
                id: request.category_id
            }
        });

        if (!masterCategory) {
            throw new ResponseError(401, "Invalid category ID.");
        }

        // Validasi status berdasarkan category_id
        const checkStatus = await prismaClient.pretest_modul_detail.findMany({
            where: {
                category_id: request.category_id,
                active: 'true'
            }
        });

        let status = 'false';
        if (checkStatus.length === 0) {
            status = 'true';
        }

        // Buat data untuk tabel pretestModulDetail
        const dataModulDetail = await prismaClient.pretest_modul_detail.create({
            data: {
                pretest_modul_id: request.pretest_modul_id,
                category_id: masterCategory.id,
                type: request.type,
                title_test: request.title_test,
                instructions: request.instructions,
                logo: request.logo,
                duration: request.duration,
                deadline: new Date(request.deadline),
                active: status,
                createdAt: request.currentTime,
                updatedAt: request.currentTime,
            }
        });

        const pretest_modul_detail_id = dataModulDetail.id;

        // Validasi jika multiple_choice tidak ada atau bukan array
        if (!Array.isArray(request.multiple_choice)) {
            throw new ResponseError(400, "Invalid input: 'multiple_choice' must be an array.");
        }

        // Loop untuk setiap pertanyaan di multiple_choice
        const questionPromises = request.multiple_choice.map(async (mc) => {
            console.log("Processing question:", mc);

            // Buat data untuk tabel pretestQuestion
            const questionData = await prismaClient.freetest_question.create({
                data: {
                    pretest_modul_detail_id: pretest_modul_detail_id,
                    question: mc.question,
                    createdAt: request.currentTime,
                    updatedAt: request.currentTime,
                },
            });

            const pretest_question_id = questionData.id;

            // Validasi jika options tidak ada atau bukan array
            if (!Array.isArray(mc.options)) {
                throw new ResponseError(400, "Invalid input: 'options' for a question must be an array.");
            }

            // Loop untuk setiap opsi jawaban di options
            const optionPromises = mc.options.map((option) =>
                prismaClient.freetest_multiple_choice_answer.create({
                    data: {
                        freetest_question_id: pretest_question_id,
                        alphabet: option.alphabet,
                        text: option.text,
                        is_correction: option.is_correction,
                        createdAt: request.currentTime,
                        updatedAt: request.currentTime,
                    },
                })
            );

            await Promise.all(optionPromises);
        });

        await Promise.all(questionPromises);

        return { message: "Success" };
    } catch (error) {
        console.error("Error in serviceCreatePretestQuestionMultipleChoice:", error);

        // Jika error adalah instance ResponseError, lemparkan error ke client
        if (error instanceof ResponseError) {
            throw error;
        }

        // Tangani error tak terduga
        throw new ResponseError(500, "An unexpected error occurred.");
    } finally {
        await prismaClient.$disconnect();
    }
};

export const serviceCreatePretestQuestion = async (request) => {
    try {
        console.log("request : ",request)
        const masterCategory = await prismaClient.master_category.findFirst({
            where : {
                id : request.category_id
            }
        })

        if(!masterCategory){
            throw new ResponseError (401, message.invalidCategory);
        }

        const checkStatus = await prismaClient.pretest_modul_detail.findMany({
            where: {
                category_id: request.category_id,
                active:true
            }
        })

        let status = false;
        if (checkStatus.length === 0) {
            status = true
        }
        
        const dataModulDetailResult = {
            pretest_modul_id : request.pretest_modul_id,
            category_id : masterCategory.id,
            type : request.type,
            title_test : request.title_test,
            instructions : request.instructions,
            logo : request.logo,
            duration : request.duration,
            deadline : new Date(request.deadline),
            active : status,
            createdAt : request.currentTime,
            updatedAt : request.currentTime,
        }

        const dataModulDetail = await prismaClient.pretest_modul_detail.create({
            data: dataModulDetailResult
        });

        const pretest_modul_detail_id = dataModulDetail.id;

        const questionPromises = request.question.map((questionText) =>
            prismaClient.freetest_question.create({
                data: {
                    pretest_modul_detail_id: pretest_modul_detail_id,
                    question: questionText,
                    createdAt: request.currentTime,
                    updatedAt: request.currentTime,
                },
            })
        );

        await Promise.all(questionPromises);

        return { message: message.success };
    } catch (error) {
        throw new ResponseError (500, error);
    } finally {
        await prismaClient.$disconnect();
    }
}

export const serviceCreateMasterCategory = async (request) => {
    try {
        console.log("request : ",request)
        await prismaClient.master_category.create({
            data: {
                id: uuidv4(),
                category_name: request.category_name,
                type: request.type,
                createdAt: request.currentTime,
                updatedAt: request.currentTime,
            }
        });
        return {message : message.success}
    } catch (error) {
        throw new ResponseError (500, error.messages);
    } finally {
        await prismaClient.$disconnect();
    }
}
