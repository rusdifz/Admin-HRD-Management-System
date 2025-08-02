import {prismaClient} from "../application/database/index.js";
import { v4 as uuid } from "uuid";

export const registerAdmin = async (fileData,request) => {
    // const admin = validate(registerAdminValidation, request);
    const id = uuid().toString();
    const admin_id = uuid().toString();
    console.log("==============================================")
    console.log(fileData)
    console.log("==============================================")
    const pathFile = fileData.photo[0].path;
    return prismaClient.users.create({
        data: {
            id : id,
            admin_id:admin_id,
            phone_number: request.phone_number,
            address: request.address,
            profile_photo: pathFile,
            created_at: request.currentTime,
            updated_at:request.currentTime
        },
        select: {
            id:true,
            admin_id:true,
            phone_number: true,
            address: true,
            profile_photo: true
        }
    });
}





