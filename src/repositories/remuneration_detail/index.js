import { prismaClient } from "../../application/database/index.js";

class RemunerationDetailRepository {
    async countByRequestType(requestType, dateFilter, prisma = prismaClient) {
        const result = await prisma.remuneration_detail.count({
            where: { request_type: requestType, ...dateFilter },
        })
        return result
    }

    async countAll(dateFilter, prisma = prismaClient) {
        const result = await prisma.remuneration_detail.count({
            where: {
                ...dateFilter
            }
        })
        return result
    }
}

export const remunerationDetailRepository = new RemunerationDetailRepository()
