import moment from "moment-timezone";
import { JSONStringify, JSONParse } from "json-with-bigint";
import { promises } from "fs";

import { generatePassword } from "../../middleware/auth/index.js";
import {
  generateToken,
  isPasswordValid,
  hashPassword,
} from "../../middleware/auth/index.js";

import { prismaClient } from "../../application/database/index.js";
import { logger } from "../../application/logging/index.js";

import { ResponseError } from "../../helper/error/global/index.js";
import { serviceSendEmailForgetAdmin } from "../../helper/email/index.js";
import { BASE_FILE } from "../../helper/file/index.js";
import { message as message } from "../../helper/message/index.js";

import { validate } from "../../validation/index.js";
import {
  loginAdminValidation,
  forgetAdminValidation,
  EditAdminAccount,
} from "../../validation/admin/index.js";

import { roles } from "../../utils/roles/index.js";
import { adminStatus } from "../../utils/admin/index.js";

export const serviceLoginAdmin = async (request) => {
  try {
    const loginRequest = validate(loginAdminValidation, request);
    logger.info("Request : ", request);
    const admin = await prismaClient.users.findFirst({
      where: {
        // email: loginRequest.email ?? loginRequest.username,
        email: loginRequest.email ?? loginRequest.name,
        role: roles.admin,
      },
      select: {
        id: true,
        name: true,
        email: true,
        password: true,
        divisi: true,
        jabatan: true,
        email: true,
      },
    });

    if (!admin) {
      throw new ResponseError(401, message.userNotFound);
    }

    if (!isPasswordValid(loginRequest.password, admin.password)) {
      throw new ResponseError(401, message.wrongPasssword);
    }
    const token = generateToken(admin);
    return { token };
  } catch (error) {
    throw new ResponseError(500, error);
  } finally {
    await prismaClient.$disconnect();
  }
};

export const serviceForgetAdmin = async (request) => {
  try {
    const currentTimestamp = moment().tz("Asia/Jakarta").format();
    const loginRequest = validate(forgetAdminValidation, request);
    logger.info("Request : ", request);
    const admin = await prismaClient.users.findFirst({
      where: {
        email: loginRequest.email ?? loginRequest.name,
      },
      select: {
        id: true,
        name: true,
        email: true,
      },
    });
    if (!admin) {
      throw new ResponseError(401, message.userNotFound);
    }

    const hashedPassword = generatePassword().password;
    const dataAdminProfiles = {
      password: hashPassword(hashedPassword),
      updated_at: currentTimestamp,
    };

    await Promise.all([
      prismaClient.users.update({
        where: {
          id: admin.id,
        },
        data: dataAdminProfiles,
      }),
    ]);

    // send email
    const sendEmail = async (data) => {
      const { error, message } = await serviceSendEmailForgetAdmin(data);

      if (error) throw new ResponseError(500, message);
    };

    await sendEmail({
      name: admin?.name,
      email: admin?.email,
      password: hashedPassword,
    });

    return { message: message.success };
  } catch (error) {
    throw new ResponseError(500, error);
  } finally {
    await prismaClient.$disconnect();
  }
};

export const serviceEditAccountAdmin = async (fileData, request) => {
  console.log("edwin");

  try {
    // const currentTimestamp = new Date().toISOString().slice(0, 19).replace('T', ' ');
    const currentTimestamp = moment().tz("Asia/Jakarta").format();
    const adminRequest = validate(EditAdminAccount, request);
    logger.info("Request : ", request);
    const admin = await prismaClient.users.findFirst({
      where: {
        email: adminRequest.email,
      },
    });

    if (!admin) {
      throw new ResponseError(404, message.userNotFound);
    }

    const usersData = {
      email: admin.email,
      updated_at: currentTimestamp,
    };

    if (adminRequest.name || adminRequest.username) {
      usersData.name = request.name || request.username;
    }

    if (adminRequest.divisi) {
      usersData.divisi = request.divisi;
    }

    if (adminRequest.jabatan) {
      usersData.jabatan = request.jabatan;
    }

    if (adminRequest.password) {
      usersData.password = hashPassword(request.new_password);
    }

    if (request.permissions) {
      usersData.permissions = JSONStringify(request.permissions);
    }

    if (fileData?.photo?.[0]?.path) {
      usersData.photo = fileData.photo[0].path;
    }

    // Cek apakah admin_profiles ada berdasarkan admin_id
    const adminProfile = await prismaClient.admin_profiles.findFirst({
      where: { admin_id: admin.id },
      select: { id: true }, // Ambil hanya ID
    });

    console.log("adminProfile");
    console.log(adminProfile);

    if (!adminProfile) {
      throw new ResponseError(404, "Admin profile not found");
    }

    const dataAdminProfiles = {
      updated_at: currentTimestamp,
    };

    // if (adminRequest.password) {
    //   if (!request.new_password) {
    //     throw new ResponseError(400, "new password required");
    //   }
    //   if (admin.password !== hashPassword(adminRequest.password)) {
    //     throw new ResponseError(400, message.wrongPassword);
    //   }
    //   dataAdminProfiles.password = hashPassword(request.new_password);
    // }

    if (adminRequest.phone_number) {
      dataAdminProfiles.phone_number = adminRequest.phone_number;
    }

    if (adminRequest.address) {
      dataAdminProfiles.address = adminRequest.address;
    }

    if (fileData?.photo?.[0]?.path) {
      dataAdminProfiles.profile_photo = fileData.photo[0].path;
    }

    logger.info("data admin profiles : ", dataAdminProfiles);

    await Promise.all(
      //update users
      [
        prismaClient.users.update({
          where: {
            email: request.email,
          },
          data: usersData,
        }),

        //update admin_profiles
        prismaClient.admin_profiles.update({
          where: {
            id: adminProfile.id,
          },
          data: dataAdminProfiles,
        }),
      ]
    );

    return { message: message.success };
  } catch (error) {
    throw new ResponseError(500, error);
  } finally {
    await prismaClient.$disconnect();
  }
};

export const serviceDetailAccountAdmin = async (request, domain) => {
  try {
    logger.info("Request : ", request);
    let data = await prismaClient.users.findFirst({
      where: {
        id: request.user_id,
      },
    });
    console.log(data);

    const dataAdminProfile = await prismaClient.admin_profiles.findFirst({
      where: {
        admin_id: request.user_id,
      },
    });

    const permissions = JSON.parse(data.permissions);

    const dashboard = {
      view: permissions?.dashboard?.view ?? false,
      create: permissions?.dashboard?.create ?? false,
    };

    const help_center = {
      view: permissions?.help_center?.view ?? false,
      edit: permissions?.help_center?.edit ?? false,
      delete: permissions?.help_center?.delete ?? false,
      upload: permissions?.help_center?.upload ?? false,
      download: permissions?.help_center?.download ?? false,
    };

    const setup = {
      admin_view: permissions?.setup?.admin_view ?? false,
      admin_create: permissions?.setup?.admin_create ?? false,
      account_view: permissions?.setup?.account_view ?? false,
      account_create: permissions?.setup?.account_create ?? false,
      account_delete: permissions?.setup?.account_delete ?? false,
      job_post_view: permissions?.setup?.job_post_view ?? false,
      job_post_create: permissions?.setup?.job_post_create ?? false,
    };

    const blast_notification = {
      view: permissions?.blast_notification?.view ?? false,
      create: permissions?.blast_notification?.create ?? false,
    };

    const masterdata = {
      bpjskes_view: permissions?.masterdata?.bpjskes_view ?? false,
      bpjskes_create: permissions?.masterdata?.bpjskes_create ?? false,
      bpjstk_view: permissions?.masterdata?.bpjstk_view ?? false,
      bpjstk_create: permissions?.masterdata?.bpjstk_create ?? false,
      saltab_view: permissions?.masterdata?.saltab_view ?? false,
      saltab_create: permissions?.masterdata?.saltab_create ?? false,
      pajak_view: permissions?.masterdata?.pajak_view ?? false,
      pajak_create: permissions?.masterdata?.pajak_create ?? false,
      merge_view: permissions?.masterdata?.merge_view ?? false,
      merge_create: permissions?.masterdata?.merge_create ?? false,
    };

    const high_level = {
      view: permissions?.high_level?.view ?? false,
      create: permissions?.high_level?.create ?? false,
    };

    const middle_level = {
      company_download: permissions?.middle_level?.company_download ?? false,
      company_upload: permissions?.middle_level?.company_upload ?? false,
      company_view: permissions?.middle_level?.company_view ?? false,
      renewal_view: permissions?.middle_level?.renewal_view ?? false,
      talent_download: permissions?.middle_level?.talent_download ?? false,
      talent_upload: permissions?.middle_level?.talent_upload ?? false,
      talent_view: permissions?.middle_level?.talent_view ?? false,
    };

    const approval_job_post = {
      view: permissions?.approval_job_post?.view ?? false,
      share: permissions?.approval_job_post?.share ?? false,
      approve: permissions?.approval_job_post?.approve ?? false,
      reject: permissions?.approval_job_post?.reject ?? false,
    };

    const approval_remuneration = {
      view: permissions?.approval_remuneration?.view ?? false,
      save: permissions?.approval_remuneration?.save ?? false,
      comment: permissions?.approval_remuneration?.comment ?? false,
    };

    const send_document = {
      view: permissions?.send_document?.view ?? false,
      create: permissions?.send_document?.create ?? false,
      edit: permissions?.send_document?.edit ?? false,
      delete: permissions?.send_document?.delete ?? false,
      send: permissions?.send_document?.send ?? false,
      download: permissions?.send_document?.download ?? false,
      message: permissions?.send_document?.message ?? false,
    };

    const data_talent = {
      view: permissions?.data_talent?.view ?? false,
      download: permissions?.data_talent?.download ?? false,
    };

    const payslip = {
      view: permissions?.payslip?.view ?? false,
    };

    logger.info("data : ", data);
    const result = {
      id: data?.id ?? null,
      // username: dataAdminProfile?.username?? null,
      name: data?.name ?? null,
      email: data?.email ?? null,
      address: dataAdminProfile?.address ?? null,
      roles: data.role,
      divisi: data?.divisi,
      jabatan: data?.jabatan,
      job_provider_id: data.job_provider_id,
      client_id: data.client_id,
      job_seeker_id: data.job_seeker_id,
      phone_number: dataAdminProfile?.phone_number ?? null,
      is_active: data?.is_status != null ? true : false,
      created_at: data?.created_at ?? null,
      updated_at: data?.updated_at ?? null,
      deleted_at: data?.deleted_at ?? null,
      profile_photo: dataAdminProfile?.id
        ? domain + "/download/profile_photo_admin/" + dataAdminProfile.id
        : null,
      company_photo: dataAdminProfile?.id
        ? domain + "/download/company_profile/" + dataAdminProfile.id
        : null,
      dashboard,
      help_center,
      setup,
      blast_notification,
      masterdata,
      high_level,
      middle_level,
      approval_job_post,
      approval_remuneration,
      send_document,
      data_talent,
      payslip,
    };
    if (!data) {
      throw new ResponseError(404, message.userNotFound);
    }
    return result;
  } catch (error) {
    throw new ResponseError(500, error);
  } finally {
    await prismaClient.$disconnect();
  }
};

export const serviceListAccountAdmin = async (param, domain) => {
  try {
    logger.info("Request : ", param);

    const dataAdmin = await prismaClient.admin_profiles.findMany({
      where: param,
    });

    const result = await Promise.all(
      dataAdmin.map(async (a) => {
        const users = await prismaClient.users.findUnique({
          where: { id: a.admin_id },
        });
        return {
          id: users.id,
          admin_id: users?.admin_id ?? a.admin_id,
          users: users?.name,
          //   username: a.username,
          email: users?.email ?? null,
          address: a.address,
          name: users?.name ?? null,
          divisi: users?.divisi ?? null,
          jabatan: users?.jabatan ?? null,
          job_provider_id: users ? users.job_provider_id : null,
          profile_photo: domain + "/download/profile_photo_admin/" + a.id,
          company_photo: domain + "/download/company_profile/" + a.id,
        };
      })
    );

    // console.log(JSON.stringify(dataAdmin, null, 2));
    if (!result || !dataAdmin) {
      throw new ResponseError(404, message.userNotFound);
    }
    return result;
  } catch (error) {
    throw new ResponseError(500, error);
  } finally {
    await prismaClient.$disconnect();
  }
};

export const serviceCreateAccountAdmin = async (request) => {
  try {
    // const currentTimestamp = new Date().toISOString().slice(0, 19).replace('T', ' ');
    const currentTimestamp = moment().tz("Asia/Jakarta").format();
    logger.info("Request : ", request);

    const dashboard = {
      view: request?.dashboard?.view ?? false,
      create: request?.dashboard?.create ?? false,
    };

    const help_center = {
      view: request?.help_center?.view ?? false,
      edit: request?.help_center?.edit ?? false,
      delete: request?.help_center?.delete ?? false,
      upload: request?.help_center?.upload ?? false,
      download: request?.help_center?.download ?? false,
    };

    const setup = {
      admin_view: request?.setup?.admin_view ?? false,
      admin_create: request?.setup?.admin_create ?? false,
      account_view: request?.setup?.account_view ?? false,
      account_create: request?.setup?.account_create ?? false,
      account_delete: request?.setup?.account_delete ?? false,
      job_post_view: request?.setup?.job_post_view ?? false,
      job_post_create: request?.setup?.job_post_create ?? false,
    };

    const blast_notification = {
      view: request?.blast_notification?.view ?? false,
      create: request?.blast_notification?.create ?? false,
    };

    const masterdata = {
      bpjskes_view: request?.masterdata?.bpjskes_view ?? false,
      bpjskes_create: request?.masterdata?.bpjskes_create ?? false,
      bpjstk_view: request?.masterdata?.bpjstk_view ?? false,
      bpjstk_create: request?.masterdata?.bpjstk_create ?? false,
      saltab_view: request?.masterdata?.saltab_view ?? false,
      saltab_create: request?.masterdata?.saltab_create ?? false,
      pajak_view: request?.masterdata?.pajak_view ?? false,
      pajak_create: request?.masterdata?.pajak_create ?? false,
      merge_view: request?.masterdata?.merge_view ?? false,
      merge_create: request?.masterdata?.merge_create ?? false,
    };

    const high_level = {
      view: request?.high_level?.view ?? false,
      create: request?.high_level?.create ?? false,
    };

    const middle_level = {
      company_download: request?.middle_level?.company_download ?? false,
      company_upload: request?.middle_level?.company_upload ?? false,
      company_view: request?.middle_level?.company_view ?? false,
      renewal_view: request?.middle_level?.renewal_view ?? false,
      talent_download: request?.middle_level?.talent_download ?? false,
      talent_upload: request?.middle_level?.talent_upload ?? false,
      talent_view: request?.middle_level?.talent_view ?? false,
    };

    const approval_job_post = {
      view: request?.approval_job_post?.view ?? false,
      share: request?.approval_job_post?.share ?? false,
      approve: request?.approval_job_post?.approve ?? false,
      reject: request?.approval_job_post?.reject ?? false,
    };

    const approval_remuneration = {
      view: request?.approval_remuneration?.view ?? false,
      save: request?.approval_remuneration?.save ?? false,
      comment: request?.approval_remuneration?.comment ?? false,
    };

    const send_document = {
      view: request?.send_document?.view ?? false,
      create: request?.send_document?.create ?? false,
      edit: request?.send_document?.edit ?? false,
      delete: request?.send_document?.delete ?? false,
      send: request?.send_document?.send ?? false,
      download: request?.send_document?.download ?? false,
      message: request?.send_document?.message ?? false,
    };

    const data_talent = {
      view: request?.data_talent?.view ?? false,
      download: request?.data_talent?.download ?? false,
    };

    const payslip = {
      view: request?.payslip?.view ?? false,
    };

    const permissions = {
      dashboard,
      help_center,
      setup,
      blast_notification,
      masterdata,
      high_level,
      middle_level,
      approval_job_post,
      approval_remuneration,
      send_document,
      data_talent,
      payslip,
    };

    const user = await prismaClient.users.create({
      data: {
        name: request.nama ?? null,
        email: request.email,
        job_provider_id: "0000",
        role: roles.admin,
        divisi: request.divisi,
        jabatan: request.jabatan,
        photo: null,
        password: hashPassword(request.password),
        admin_id: request.admin_id,
        created_at: currentTimestamp,
        updated_at: null,
        permissions: JSONStringify(permissions),
        is_status: adminStatus.active,
      },
    });
    const user_id = user.id;

    const data = {
      admin_id: user_id,
      // name: request.nama,
      // email: request.email,
      phone_number: request?.phone_number ?? "",
      address: request?.address ?? "",
      created_at: currentTimestamp,
      updated_at: null,
    };

    logger.info("data : ", data);
    const updateAdminProfiles = await prismaClient.admin_profiles.create({
      data: data,
    });

    return { message: message.success };
  } catch (error) {
    throw new ResponseError(500, error);
  } finally {
    await prismaClient.$disconnect();
  }
};
