import { prismaClient } from "../../../../application/database/index.js"
import { ResponseError } from "../../../../helper/error/global/index.js";
import { message } from "../../../../helper/message/index.js";
import { logger } from "../../../../application/logging/index.js";
import { roles } from "../../../../utils/roles/index.js";
import { v4 as uuidv4 } from "uuid";
import { request } from "express";
import { id } from "date-fns/locale";

export const serviceGenerateByJobPost = async (request) => {
    try {
        // Query jobseekers
        const jobseekers = await prismaClient.$queryRaw`
        SELECT A.id, A.name, B.created_at AS waktu_pretest
        FROM job_seeker AS A
        JOIN pretest_modul_detail_used AS B ON A.id = B.job_seeker_id
        WHERE B.job_post_id = ${request.jobpost_id}`;

        // Loop setiap jobseeker dan ambil data kategori
        const generatePromises = jobseekers.map(async (jobseeker) => {
            const kategoriPromises = await prismaClient.pretest_modul_detail_used.findMany({
                where: {
                    job_seeker_id: jobseeker.id
                },
                select: {
                    id: true,
                    category_id: true,
                    
                    kategori: {
                        select: {
                            category_name: true
                        }
                    }  
                }
            });

            const modules = await Promise.all(
                kategoriPromises.map(async (k) => {
                    const jobScore = await prismaClient.applyJobScore.findFirst({
                        where: {
                            pretest_modul_detail_id: k.id,
                        },
                        select: {
                            score: true,
                            duration: true,
                        },
                    });

                    return {
                        pretest_id: k.id,
                        category_id: k.category_id,
                        category_name: k.kategori.category_name,
                        jobScore: jobScore ? jobScore.score : null,
                        duration: jobScore ? jobScore.duration : null,
                    };
                })
            );

            return {
                jobseeker: jobseeker.name,
                waktu_pretest: jobseeker.waktu_pretest,
                modules, // Hasil modules dengan jobScore
            };
        });

        // Tunggu semua promises selesai
        const result = await Promise.all(generatePromises);

        return result;
    } catch (error) {
        throw new ResponseError(500, error);
    } finally {
        await prismaClient.$disconnect();
    }
};


export const serviceListQuestionAnswer = async (request) => {
    try {
        
    } catch (error) {
        throw new ResponseError (500, error);
    } finally {
        await prismaClient.$disconnect();
    }
}

export const serviceCreateEvaluateQuestion = async (request) => {
    try {
        
    } catch (error) {
        throw new ResponseError (500, error);    
    } finally {
        await prismaClient.$disconnect();
    }
}