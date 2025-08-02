import { request } from "express";
import { message as message } from "../../../helper/message/index.js"
import { prismaClient } from "../../../application/database/index.js"
import { ResponseError } from "../../../helper/error/global/index.js";
import moment from "moment";
import { v4 as uuidv4 } from "uuid";
import { id } from "date-fns/locale";
import fs from "fs";

export const serviceListProductDigital = async (request) => {
    try {

        const getApplyJob = await prismaClient.apply_job.findMany({
            where: {
                job_seeker_id: request.user_id,
            },
            select: {
                job_seeker_id: true,
                jobPost: {
                    select:{
                        id: true,
                        job_title: true,
                        closed_post: true,
                        status_active: true,
                        jobProvider:{
                            select: {
                                id: true,
                                name: true,
                            }
                        }
                    },
                    
                }
            }
        });

        let dataAll = [];

        for (let a = 0; a < getApplyJob.length; a++) {
            
            const jobPost = getApplyJob[a]?.jobPost;
            if (!jobPost || !jobPost.jobProvider) continue;

            let objData = {
                job_post_id: jobPost.id,
                job_provider_name: jobPost.jobProvider.name,
                job_title: jobPost.job_title,
                status_active: jobPost.status_active,
                detail: []
            };
            
            dataAll.push(objData);

            const kategori = await prismaClient.master_category.findMany({
                where: {
                    type: 'pretest',
                },
                select: {
                    id: true,
                    category_name: true,
                },
                orderBy:{
                    createdAt: 'asc',
                }
            });

            for (let kt = 0; kt < kategori.length; kt++) {

                const kategori_id = kategori[kt].id;

                let objAll = {
                    deadline: jobPost.closed_post,
                }
                
                //Query ke Pretest Modul Used
                const getModulUserd = await prismaClient.pretest_modul_detail_used.findMany({
                    where: {
                        job_post_id: jobPost.id,
                    },
                    select: {
                        pretest_modul_detail: true,
                    }
                });

                let modul = null;
                for (let x = 0; x < getModulUserd.length; x++) {
                    
                    const getDetailModul = await prismaClient.pretest_modul_detail.findMany({
                        where:{
                            id: getModulUserd.pretest_modul_detail,
                            category_id: kategori[kt].id,
                            deletedAt: null
                        }
                    });

                    getDetailModul.forEach(async (modulUser) => {

                        modul = modulUser.dataValues;

                        const getScore = await prismaClient.apply_job_score.findMany({
                            where: {
                                job_seeker_id: getApplyJob[a].job_seeker_id,
                                job_post_id: getApplyJob[a].job_post_id,
                                pretest_modul_detail_id: getModulUserd[x].pretest_modul_detail
                            },
                            select: {
                                score: true
                            }
                        });
                        if (getScore.length > 0) {
                            for (let a = 0; a < getScore.length; a++) {
                                if (getScore[a].score) {
                                    objAll.in_review = false;
                                } else {
                                    objAll.in_review = true;
                                }
                                objAll.score = getScore[a].score;
                            }
                        } else {
                            objAll.score = null
                        }
                    });
                    objAll.modul = modul;
                }
                objData.detail.push(objAll);
            }

        }
       return dataAll;


    } catch (error) {
       throw new ResponseError (500, error.message);
    } finally {
       await prismaClient.$disconnect();
    }
}

export const servicePretestByCategory = async (request) => {
    try {
      const query = await prismaClient.freetestModul.findMany({
        where: {
            pretestModulDetail: {
                some: {
                    category_id: request.category_id,
                }
            },
            active: true,
        },
        select: {
            job_provider_id: true,
            modul_name: true,
            active: true,
            created_by: true,
            pretestModulDetail: {
                where: {
                    active: true,
                },
                select: {
                    category_id: true,
                    type: true,
                    title_test: true,
                    instructions: true,
                    duration: true,
                    deadline: true,
                }
            }
        }
      });
      return query;
        
    } catch (error) {
        throw new ResponseError (500, error);
    } finally {
        await prismaClient.$disconnect();
    }
}

export const serviceListModulQuestion = async (request) => {
    try {

        const getQuestion = await prismaClient.pretest_modul_detail.findMany({
            where: {
                id: request.detailmodul_id,
                deletedAt: null
            },
            select: {
                id: true,
                type: true,
                title_test: true,
                instructions: true,
                duration: true,
                deadline: true,
            }
        });

        if (!getQuestion) {
            throw new ResponseError (401, "Question not exist");
        }

        const count = await prismaClient.freetest_question.count({
            where: {
                pretest_modul_detail_id: request.detailmodul_id,
                deletedAt: null
            }
        })

        const getAll = {
            getQuestion,
            count_question: count,
            job_post_id: request.job_post_id,
        }

        return getAll;
    } catch (error) {
        throw new ResponseError (500, error);
    } finally {
        await prismaClient.$disconnect();
    }
}

export const serviceGetQuestion = async (request) => {
    try {
        const getModulType = await prismaClient.pretest_modul_detail.findFirst({
            where: {
                id: request.detailmodul_id,
                deletedAt: null,
            },
            select: {
                type: true,
            }
        });

        let orderCluse = [];
        if (getModulType) {
            if (getModulType.type === "Modul Live Recording") {
                orderCluse = [['createdAt', 'asc']]
            }
        }
        const page = request.paginate;
        const perPage = 5;
        const getQuestion = await prismaClient.pretest_modul_detail.findMany({
            where: {
                id: request.detailmodul_id,
                deletedAt: null
            },
            select: {
                id: true,
                type: true,
                duration: true,
                title_test: true,
                instructions: true,
            },
            // include: {
            //     freetest_question: {
            //         where: {
            //             deletedAt: null,
            //         },
            //         select: {
            //             id: true,
            //             question: true
            //         },
            //         take: perPage,
            //         skip: (page - 1) * perPage,
            //         orderBy: orderCluse,
            //     }
            // },
        });
        
        if (!getQuestion) {
            throw new ResponseError (401, "Question not exist");
        }

        const countDownData = await prismaClient.temporary_countdown.findFirst({
            where: {
                job_post_id: request.job_post_id,
                pretest_modul_detail_id: request.detailmodul_id,
                job_seeker_id: request.user_id
            },
            select: {
                start_time: true,
                end_time: true,
            }
        });

        let countdowns = {}

        if (!countDownData) {
            const startTime = moment();

            const endTime = startTime.clone().add(getQuestion.duration, 'minutes');
            const payloadTemporaryCountDown = {
                // id: uuidv4(),
                job_post_id: request.job_post_id,
                pretest_modul_detail_id: request.detailmodul_id,
                job_seeker_id: request.user_id,
                start_time: moment(startTime).format('YYYY-MM-DD HH:mm:ss'),
                end_time: moment(endTime).format('YYYY-MM-DD HH:mm:ss')
            }

            const saveemporaryCountDown = await prismaClient.temporary_countdown.create(payloadTemporaryCountDown);
            countdowns.start_time = moment(startTime).format('YYYY-MM-DD HH:mm:ss')
            countdowns.end_time = moment(endTime).format('YYYY-MM-DD HH:mm:ss')
        }else {
            countdowns.start_time = moment(countDownData.start_time).format('YYYY-MM-DD HH:mm:ss');
            countdowns.end_time = moment(countDownData.end_time).format('YYYY-MM-DD HH:mm:ss');
        }
        let dataAll = [];
        for (let x = 0; x < getQuestion.length; x++) {
            // const question = getQuestion[x].freetest_question;
            const listQuestion = await prismaClient.freetest_modul.findMany({
                where: {
                    pretest_modul_detail_id: getQuestion[x].id,
                    deletedAt: null
                },
                select: {
                    id: true,
                    question: true
                },
                take: perPage,
                skip: (page - 1) * perPage,
                orderBy: orderCluse,
            });

            for (let element of listQuestion) {
                let objData = {
                    job_post_id: request.job_post_id,
                    pretest_modul_detail_id: getQuestion[x].id,
                    pretest_question_id: element?.id,
                    question: element.question
                }

                //get multiple_choice
                const getMultiple = await prismaClient.freetest_multiple_choice_answer.findMany({
                    where: {
                        freetest_question_id: element?.id,
                        deletedAt: null
                    },
                    select: {
                        alphabet: true,
                        text: true,
                    },
                    orderBy: {
                        alphabet: 'asc',
                    }
                });
                if (getMultiple && getMultiple.length > 0) {
                    objData.multiple_choise_question = getMultiple
                } else {
                    objData.multiple_choise_question = null;
                }

                const getAnswer = await prismaClient.apply_job_answer.findMany({
                    where: {
                        pretest_question_id: element?.id,
                        job_post_id: request.job_post_id,
                        job_seeker_id: request.job_seeker_id
                    },
                    select: {
                        answer: true,
                        file: true,
                    }
                })
                if (getAnswer && getAnswer.length > 0) {
                    getAnswer.forEach(val => {
                        objData.answer = val.answer ? val.answer : val.file
                    });
                } else {
                    objData.answer = null
                }
                dataAll.push(objData)
            };
        }

        const getCountQuestion = await prismaClient.freetest_question.findMany({
            where: {
                pretest_modul_detail_id: request.detailmodul_id,
                deletedAt: null
            }
        })
        const count = getCountQuestion?.length / 5
        let paginate = []
        for (let i = 0; i < count.length; i++) {
            const element = i + 1;
            paginate.push(element)
        }

        const dataResponse = {
            title_test: getQuestion.title_test,
            type_test: getQuestion.type,
            instructions: getQuestion.instructions,
            paginate: paginate,
            pages: page,
            countdown: countdowns,
            question: dataAll
        }

        return dataResponse;
    } catch (error) {
        throw new ResponseError (500, error.message);
    } finally {
        await prismaClient.$disconnect();
    }
}

export const servicePostAnswer = async (fileData, request) => {
    try {
        const checkAnswer = await prismaClient.apply_job_answer.findFirst({
            where: {
                job_seeker_id: request.job_seeker_id,
                job_post_id: request.job_post_id,
                pretest_question_id: request.pretest_question_id,
            }
        })

        let sttsPost = false
        if (!checkAnswer) {
            const payloadSave = {
                id: uuidv4(),
                job_seeker_id: request.job_seeker_id,
                job_post_id: request.job_post_id,
                pretest_question_id: request.pretest_question_id,
                pretest_modul_detail_id: request.pretest_modul_detail_id,
                answer: request.answer ? request.answer : null,
                file: fileData.file_answer ? fileData.file_answer[0].path : null
            }

            const saveAnswer = await prismaClient.apply_job_answer.create(payloadSave)
            if (!saveAnswer) {
                throw new ResponseError (500, "Gagal menyimpan pertanyaan");
            }
            sttsPost = true
        } else {
            if (fileData.file_answer) {
                if (checkAnswer?.file) {
                    fs.unlink(fileData.file_answer[0].path);
                }
            }
            const payloadUpdate = {
                answer: request.answer ? request.answer : null,
                file: fileData.file_answer ? fileData.file_answer[0].path : null
            }
            const updateAnswer = await prismaClient.checkAnswer.update(payloadUpdate)
            if (!updateAnswer) {
                throw new ResponseError (500, "Gagal update pertanyaan");   
            }
            sttsPost = true
        }
        if (sttsPost) {
            
            return {
                job_post_id: request.job_post_id,
                pretest_modul_detail_id: request.detailmodul_id
            } 
        }

    } catch (error) {
        throw new ResponseError (500, error);
    } finally {
        await prismaClient.$disconnect();
    }
}

export const serviceFinishAnswer = async (request) => {
    try {
        const getType = await prismaClient.pretest_modul_detail.findFirst({
            where: {
                id: request.detailmodul_id
            },
            select: {
                type: true,
            }
        })
        if (!getType) {
            throw new ResponseError (500, "ID Tidak Valid");
        }

        const getCategory = await prismaClient.master_category.findFirst({
            where: {
                category_id: getType.category_id
            },
            select: {
                category_name: true
            }
        })
        const getTempTime = await prismaClient.temporary_countdown.findFirst({
            where: {
                job_seeker_id: request.user_id,
                job_post_id: request.job_post_id,
                pretest_modul_detail_id: request.detailmodul_id
            },
            select: {
                start_time: true,
                end_time: true,      
            }
        })

        console.log({
            job_seeker_id: request.user_id,
            job_post_id: request.job_post_id,
            pretest_modul_detail_id: request.detailmodul_id
        })

        let duration = 0;

        if (getTempTime) {
            const startTime = moment.utc(getTempTime.start_time).format('YYYY-MM-DD HH:mm:ss');
            const endTime = moment(new Date()).format('YYYY-MM-DD HH:mm:ss');
            duration = moment.utc(moment(endTime, "YYYY-MM-DD HH:mm:ss").diff(moment(startTime, "YYYY-MM-DD HH:mm:ss"))).format("HH:mm:ss");
        }

        console.log(duration, 'duration XXX')

        let payload = {
            id: uuidv4(),
            job_seeker_id: request.user_id,
            job_post_id: request.job_post_id,
            pretest_modul_detail_id: request.detailmodul_id,
            duration: duration
        }
        let scores = null;
        if (getType.type == "Modul Pilihan Ganda") {
            let finalyScore;
            const getAnswer = await prismaClient.apply_job_answer.findMany({
                where: {
                    job_seeker_id: request.user_id,
                    job_post_id: request.job_post_id,
                    pretest_modul_detail_id: request.detailmodul_id,
                }
            })
            if (!getAnswer) {
                throw new ResponseError (404, "Data tidak ditemukan");
            }
            let countTrue = 0;

            for (let i = 0; i < getAnswer.length; i++) {
                const element = getAnswer[i].answer;
                const checkAnswer = await prismaClient.freetest_multiple_choice_answer.findMany({
                    where: {
                        freetest_question_id: getAnswer[i].pretest_question_id,
                        alphabet: getAnswer[i].answer
                    }
                })

                checkAnswer.forEach(value => {
                    if (value.is_correction == 1) {
                        countTrue++;
                    }
                });
            }
            const getCountQuestion = await prismaClient.freetest_question.findMany({
                where: {
                    pretest_modul_detail_id: request.detailmodul_id
                }
            })
            const score = countTrue / getCountQuestion.length * 100;
            finalyScore = score;

            payload.score = score
            scores = finalyScore
        }

        const saveScore = await prismaClient.apply_job_score.create(payload);
        if (!saveScore) {
            throw new ResponseError (500, 'save score gagal');
        }

        const updateSttsApply = await prismaClient.apply_job.update({
            where: {
                job_seeker_id: request.user_id,
                job_post_id: request.job_post_id,
            },
            data: {
                status_step: 'tahap 1',
            }
        })
        let result = {
            category_name: getCategory?.category_name,
            score: scores,
        }

        return result;

    } catch (error) {
        throw new ResponseError (500, error);
    } finally {
        await prismaClient.$disconnect();
    }
}

export const serviceAnswerPretestQuestionMultipleChoice = async (request) => {
    try {

        // Find Job Seeker
        // const jobseeker = await prismaClient.job_seeker.findFirst({
        //     where: {
        //         user_id: request.user_id,
        //     },
        //     select: {
        //         id: true,
        //         user_id: true,
        //     }
        // });

        // const cek_detail_used = await prismaClient.pretest_modul_detail_used.findFirst({
        //     where: {
        //         job_post_id: request.job_post_id,
        //         job_provider_id: request.product_digital_id,
        //         category_id: request.category_id,
        //         pretest_modul_detail: request.pretest_modul_id,
        //         job_seeker_id: jobseeker.user_id,
        //     },
        // });

        //NEW CODE
        const getApplyJob = await prismaClient.apply_job.findMany({
            where:{
                job_seeker_id: request.user_id,
            },
            select: {
                id: true,
                job_seeker_id: true,
            }
        });

        if (!getApplyJob) {
            throw new ResponseError (401, "Talent not apply job");
        }

        const result = await prismaClient.$transaction(async (tx) => {
            // if (!cek_detail_used) {
            //     // Input Pretest Modul Detail Used
            //     await tx.pretest_modul_detail_used.create({
            //         data: {
            //             job_post_id: request.job_post_id,
            //             job_provider_id: request.product_digital_id,
            //             category_id: request.category_id,
            //             pretest_modul_detail: request.pretest_modul_id,
            //             created_at: request.currentTime,
            //             updated_at: request.currentTime,
            //         }
            //     });
            // }

            // Input Answer
            const answerPromises = request.answer.map(async (ans) => {

                // await tx.apply_job_answer.create({
                //     data: {
                //         job_seeker_id: jobseeker.id,
                //         pretest_question_id: ans.question_id,
                //         alphabet: ans.alphabet,
                //         text: ans.text,
                //         is_correction: ans.is_correction,
                //         created_at: request.currentTime,
                //         updated_at: request.currentTime,
                //     }
                // });

                //NEW CODE
                // await tx.apply_job_answer.create({
                //     data: {
                //         job_seeker_id: getApplyJob.job_seeker_id,
                //         apply_job_id: getApplyJob.id,
                //         job_post_id: request.job_post_id,
                //         pretest_modul_detail_id: request.pretest_modul_id,
                //         pretest_question_id: ans.question_id,
                //         createdAt: request.currentTime,
                //         updatedAt: request.currentTime,
                //     }
                // });
            });
            
            await Promise.all(answerPromises);
        });

        return { message: message.success };
    } catch (error) {
        throw new ResponseError (500, error);
    } finally {
        await prismaClient.$disconnect();
    }
}

export const serviceAnswerPretestQuestion = async (request) => {
    try {
        const jobseeker = await prismaClient.jobSeeker.findFirst({
            where: {
                user_id: request.user_id,
            },
            select: {
                id: true,
            }
        });

        // const cek_detail_used = await prismaClient.pretestModulDetailUsed.findFirst({
        //     where: {
        //         job_post_id: request.job_post_id,
        //         product_digital_id: request.product_digital_id,
        //         category_id: request.category_id,
        //         pretest_modul_detail: request.pretest_modul_id,
        //         job_seeker_id: jobseeker.id,
        //         pretest_modul_detail_id: request.detailmodul_id,
        //     },
        // });

        if (jobseeker === null) {
            throw new ResponseError (401, "Job Seeker not found");
        }
        const result = await prismaClient.$transaction(async (tx) => {
            // if (cek_detail_used) {
            //     // Input Pretest Modul Detail Used
            //     await tx.pretestModulDetailUsed.create({
            //         data: {
            //             job_post_id: request.job_post_id,
            //             product_digital_id: request.product_digital_id,
            //             category_id: request.category_id,
            //             pretest_modul_detail: request.pretest_modul_id,
            //             job_seeker_id: jobseeker.id,
            //             pretest_modul_detail_id: request.detailmodul_id,
            //             created_at: request.currentTime,
            //             updated_at: request.currentTime,
            //         }
            //     });
            // }

            const answerPromises = request.answer.map(async (ans) => {
                await tx.pretestTalentAnswerQuestion.create({
                    data: {
                        job_seeker_id: jobseeker.id,
                        pretest_question_id: ans.question_id,
                        type: request.type,
                        answer: ans.question_answer,
                        created_at: request.currentTime,
                        updated_at: request.currentTime,
                    }
                });
            });
            await Promise.all(answerPromises);
        });

        return { message: message.success };
    } catch (error) {
        throw new ResponseError (500, error);
    } finally {
        await prismaClient.$disconnect();
    }
}