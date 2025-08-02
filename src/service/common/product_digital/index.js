import {prismaClient} from "../../../application/database/index.js";
import {ResponseError} from "../../../helper/error/global/index.js";

export const serviceCommonListProductDigital = async (request) => {
    try {
        const userId = request.user_id;
        const data = await prismaClient.job_provider.findMany({
            select: {
                id:true,
                name:true,
                createdAt:true
            }
        });

        const result = data.map(item =>{
            return {
                id: item.id,
                product_digital_name: item.name,
                name: item.name, //ada halaman yang sudah keburu diubah menjadi name dari yang aslinya product_digital_name
                created_at: item.createdAt
            }
        });
        return result;
    } catch (error) {
        throw new ResponseError (500, error);
    } finally {
        await prismaClient.$disconnect();
    }
}