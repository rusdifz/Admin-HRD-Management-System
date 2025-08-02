import { prismaClient } from "../../application/database/index.js";

class JobPostRepository {
    async getAllByYearAndMonth({tahun, provider_id = null, bulan = null}) {
        const baseQuery = `
            SELECT
                mjs.id,
                mjs.job_specialist_name as label,
                SUM(CASE WHEN MONTH(jp.createdAt) = 1 THEN 1 ELSE 0 END) AS Jan,
                SUM(CASE WHEN MONTH(jp.createdAt) = 2 THEN 1 ELSE 0 END) AS Feb,
                SUM(CASE WHEN MONTH(jp.createdAt) = 3 THEN 1 ELSE 0 END) AS Mar,
                SUM(CASE WHEN MONTH(jp.createdAt) = 4 THEN 1 ELSE 0 END) AS Apr,
                SUM(CASE WHEN MONTH(jp.createdAt) = 5 THEN 1 ELSE 0 END) AS Mei,
                SUM(CASE WHEN MONTH(jp.createdAt) = 6 THEN 1 ELSE 0 END) AS Jun,
                SUM(CASE WHEN MONTH(jp.createdAt) = 7 THEN 1 ELSE 0 END) AS Jul,
                SUM(CASE WHEN MONTH(jp.createdAt) = 8 THEN 1 ELSE 0 END) AS Ags,
                SUM(CASE WHEN MONTH(jp.createdAt) = 9 THEN 1 ELSE 0 END) AS Sep,
                SUM(CASE WHEN MONTH(jp.createdAt) = 10 THEN 1 ELSE 0 END) AS Okt,
                SUM(CASE WHEN MONTH(jp.createdAt) = 11 THEN 1 ELSE 0 END) AS Nov,
                SUM(CASE WHEN MONTH(jp.createdAt) = 12 THEN 1 ELSE 0 END) AS Des,
                count(*) as total
            FROM
                job_post jp
            JOIN
                master_job_specialists mjs ON mjs.id = jp.job_specialist_id
            WHERE
                jp.drafting = 'false'
                AND YEAR(jp.createdAt) = ?
                ${bulan ? 'AND MONTH(jp.createdAt) = ?' : ''}
                ${provider_id ? 'AND job_provider_id = ?' : ''}
            GROUP BY
                mjs.id,
                mjs.job_specialist_name
            ORDER BY
             mjs.id;
        `;

        const params = [tahun];
        if (bulan) params.push(bulan);
        if (provider_id) params.push(provider_id);


        const result = await prismaClient.$queryRawUnsafe(baseQuery, ...params);
        return result;

    }
}

export const jobPostRepository = new JobPostRepository();