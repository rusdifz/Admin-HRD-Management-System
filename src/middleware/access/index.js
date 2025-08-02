// import { prismaClient } from "../../application/database/index.js";
// import { message as message } from "../../helper/message/index.js";
// import {logger} from "../../application/logging/index.js";
// import {ResponseError} from "../../helper/error/global/index.js";

// export const usersAccessDashboard = async (req, res, next) => {
//     try {
//         const data = await prismaClient.usersAccessDashboard.findFirst({where: {user_id: req.user.user_id}});
//         if (!data) {throw new ResponseError(401, message.accessDecline);}
//         next();
//     } catch (error) {
//         next(error);
//     }
// };

// export const usersAccessHelpCenter = async (req, res, next) => {
//     try {
//         const data = await prismaClient.usersAccessHelpCenter.findFirst({where: {user_id: req.user.user_id,view:true}});
//         if (!data) {throw new ResponseError(401, message.accessDecline);}
//         next();
//     } catch (error) {
//         next(error);
//     }
// };

// export const usersAccessSetupAdmin = async (req, res, next) => {
//     try {
//         const data = await prismaClient.usersAccessSetupAdmin.findFirst({where: {user_id: req.user.user_id}});
//         if (!data) {throw new ResponseError(401, message.accessDecline);}
//         next();
//     } catch (error) {
//         next(error);
//     }
// };

// export const usersAccessSetupAccount = async (req, res, next) => {
//     try {
//         const data = await prismaClient.usersAccessSetupAccount.findFirst({where: {user_id: req.user.user_id}});
//         if (!data) {throw new ResponseError(401, message.accessDecline);}
//         next();
//     } catch (error) {
//         next(error);
//     }
// };

// export const usersAccessSetupJobPost = async (req, res, next) => {
//     try {
//         const data = await prismaClient.usersAccessSetupJobPost.findFirst({where: {user_id: req.user.user_id}});
//         if (!data) {throw new ResponseError(401, message.accessDecline);}
//         next();
//     } catch (error) {
//         next(error);
//     }
// };

// export const usersAccessBlashNotif = async (req, res, next) => {
//     try {
//         const data = await prismaClient.usersAccessBlashNotif.findFirst({where: {user_id: req.user.user_id}});
//         if (!data) {throw new ResponseError(401, message.accessDecline);}
//         next();
//     } catch (error) {
//         next(error);
//     }
// };

// export const usersAccessMasterBpjskes = async (req, res, next) => {
//     try {
//         const data = await prismaClient.usersAccessMasterBpjskes.findFirst({where: {user_id: req.user.user_id}});
//         if (!data) {throw new ResponseError(401, message.accessDecline);}
//         next();
//     } catch (error) {
//         next(error);
//     }
// };

// export const usersAccessMasterBpjstk = async (req, res, next) => {
//     try {
//         const data = await prismaClient.usersAccessMasterBpjstk.findFirst({where: {user_id: req.user.user_id}});
//         if (!data) {throw new ResponseError(401, message.accessDecline);}
//         next();
//     } catch (error) {
//         next(error);
//     }
// };

// export const usersAccessMasterSaltab = async (req, res, next) => {
//     try {
//         const data = await prismaClient.usersAccessMasterSaltab.findFirst({where: {user_id: req.user.user_id}});
//         if (!data) {throw new ResponseError(401, message.accessDecline);}
//         next();
//     } catch (error) {
//         next(error);
//     }
// };

// export const usersAccessMasterPajak = async (req, res, next) => {
//     try {
//         const data = await prismaClient.usersAccessMasterPajak.findFirst({where: {user_id: req.user.user_id}});
//         if (!data) {throw new ResponseError(401, message.accessDecline);}
//         next();
//     } catch (error) {
//         next(error);
//     }
// };

