import { prismaClient } from "../../application/database/index.js";
import { message, status } from "../../helper/message/index.js";
import { validate } from "../../validation/index.js";
import { mainValidationSchema } from "../../validation/account/index.js";
import { generatePassword } from "../../middleware/auth/index.js";
import { roles } from "../../utils/roles/index.js";
import { ResponseError } from "../../helper/error/global/index.js";
import { logger } from "../../application/logging/index.js";
import { serviceSendEmailRegistrationMitra } from "../../helper/email/index.js";

// export const serviceAccountSetup2 = async (request) => {
//   try {
//     const hashedPassword = generatePassword();
//     const dataAccount = validate(mainValidationSchema, request);

//     logger.info("Request : ", request);

//     const { product_digital_1, product_digital_2 } = dataAccount;

//     const productDigitalData1 = await prismaClient.job_provider.create({
//       data: {
//         product_digital_name: product_digital_1.nama_pt,
//         created_at: request.currentTime,
//         updated_at: request.currentTime,
//       },
//     });

//     const validateInbox = (inbox) => {
//       const validInboxValues = ["view", "reply", "view-reply"];
//       if (!validInboxValues.includes(inbox)) {
//         throw new ResponseError(
//           500,
//           `Invalid inbox value: ${inbox}. Allowed values are 'view' or 'reply' or 'view-reply.`
//         );
//       }
//     };

//     const validateRemun = (remun) => {
//       const validRemunValues = ["normal", "khusus", "normal-khusus"];
//       if (!validRemunValues.includes(remun)) {
//         throw new ResponseError(
//           500,
//           `Invalid Remuneration value: ${remun}. Allowed values are 'normal' or 'khusus' or 'normal-khusus'.`
//         );
//       }
//     };

//     const userPromises1 = product_digital_1.users.map(async (user) => {
//       validateInbox(user.inbox);
//       validateRemun(user.remuneraion);
//       const newUser = await prismaClient.users.create({
//         data: {
//           username: user.username,
//           email: user.email,
//           roles: roles.productDigital,
//           platform_access: 2,
//           password: hashedPassword,
//           created_at: request.currentTime,
//           updated_at: request.currentTime,
//           product_digital_id: productDigitalData1.id,
//         },
//       });

//       await prismaClient.user_access.create({
//         data: {
//           user_id: newUser.id,
//           inbox: user.inbox,
//           remuneration: user.remuneraion,
//           created_at: request.currentTime,
//           updated_at: request.currentTime,
//         },
//       });

//       logger.info("Request Product Digital 1 : ", newUser);
//       return newUser;
//     });

//     const userPromises2 = product_digital_2
//       ? product_digital_2.users.map(async (user) => {
//           validateInbox(user.inbox);
//           validateRemun(user.remuneraion);
//           const productDigitalData2 = await prismaClient.job_provider.create({
//             data: {
//               name: product_digital_2.nama_pt,
//               created_at: request.currentTime,
//               updated_at: request.currentTime,
//             },
//           });

//           const newUser = await prismaClient.users.create({
//             data: {
//               username: user.username,
//               email: user.email,
//               roles: roles.productDigital,
//               password: hashedPassword,
//               created_at: request.currentTime,
//               updated_at: request.currentTime,
//               job_provider_id: productDigitalData2.id,
//             },
//           });

//           await prismaClient.user_access.create({
//             data: {
//               user_id: newUser.id,
//               inbox: user.inbox,
//               remuneration: user.remuneraion,
//               created_at: request.currentTime,
//               updated_at: request.currentTime,
//             },
//           });

//           logger.info("Request Product Digital 2: ", newUser);
//           return newUser;
//         })
//       : [];

//     await Promise.all([...userPromises1, ...userPromises2]);

//     return { message: message.success };
//   } catch (error) {
//     throw new ResponseError(500, error);
//   } finally {
//     await prismaClient.$disconnect();
//   }
// };

export const serviceAccountSetup = async (request) => {
  try {
    const { hashedPassword, password } = generatePassword();
    console.log("line 129 : " + hashedPassword);
    const dataAccount = validate(mainValidationSchema, request);

    logger.info("Request : ", request);

    const { product_digital_1, product_digital_2 } = dataAccount;

    const validateEmail = async (email) => {
      const existingUser = await prismaClient.users.findFirst({
        where: { email },
      });

      if (existingUser) {
        throw new ResponseError(400, `Email ${email} is already registered`);
      }
    };

    const productDigitalData1 = await prismaClient.job_provider.create({
      data: {
        name: product_digital_1.nama_pt || "",
        createdAt: new Date(request.currentTime),
        updatedAt: new Date(request.currentTime),
      },
    });

    const validateInbox = (inbox) => {
      const validInboxValues = ["view", "reply", "view-reply"];
      if (!validInboxValues.includes(inbox)) {
        throw new ResponseError(
          500,
          `Invalid inbox value: ${inbox}. Allowed values are 'view', 'reply', or 'view-reply'.`
        );
      }
    };

    const validateRemun = (remun) => {
      const validRemunValues = ["normal", "khusus", "normal-khusus"];
      if (!validRemunValues.includes(remun)) {
        throw new ResponseError(
          500,
          `Invalid Remuneration value: ${remun}. Allowed values are 'normal', 'khusus', or 'normal-khusus'.`
        );
      }
    };

    await Promise.all(
      product_digital_1.users.map((user) => validateEmail(user.email))
    );

    if (product_digital_2) {
      await Promise.all(
        product_digital_2.users.map((user) => validateEmail(user.email))
      );
    }

    // send email
    const sendEmail = async (data) => {
      const { error, message } = await serviceSendEmailRegistrationMitra(data);

      if (error) throw new ResponseError(500, message);
    };

    const userPromises1 = product_digital_1.users.map(async (user) => {
      validateInbox(user.inbox);
      validateRemun(user.remuneraion);

      const newUser = await prismaClient.users.create({
        data: {
          //   username: user.username,
          //   platform_access: 2,
          job_provider_id: productDigitalData1.id,
          email: user.email,
          role: "jobprovider",
          password: hashedPassword,
          created_at: new Date(request.currentTime),
          updated_at: new Date(request.currentTime),
          name: user.username,
        },
      });

      await prismaClient.user_access.create({
        data: {
          user_id: Number(newUser.id),
          inbox: user.inbox,
          remuneration: user.remuneraion,
          createdAt: new Date(request.currentTime),
          updatedAt: new Date(request.currentTime),
        },
      });

      // send email process
      await sendEmail({
        name: user.username,
        email: user.email,
        password: password,
        role: "job Provider",
      });

      logger.info("Request Product Digital 1 : ", newUser);
      return newUser;
    });

    const userPromises2 = product_digital_2
      ? product_digital_2.users.map(async (user) => {
          validateInbox(user.inbox);
          validateRemun(user.remuneraion);

          await validateEmail(user.email);

          const productDigitalData2 = await prismaClient.job_provider.create({
            data: {
              name: product_digital_2.nama_pt || "",
              createdAt: new Date(request.currentTime),
              updatedAt: new Date(request.currentTime),
            },
          });

          const newUser = await prismaClient.users.create({
            data: {
              name: user.username,
              email: user.email,
              role: "jobprovider",
              password: hashedPassword,
              createdAt: new Date(request.currentTime),
              updatedAt: new Date(request.currentTime),
              job_provider_id: productDigitalData2.id,
            },
          });

          await prismaClient.user_access.create({
            data: {
              user_id: Number(newUser.id),
              inbox: user.inbox,
              remuneration: user.remuneraion,
              createdAt: new Date(request.currentTime),
              updatedAt: new Date(request.currentTime),
            },
          });

          // send email process
          await sendEmail({
            name: user.username,
            email: user.email,
            password: password,
            role: "job Provider",
          });

          logger.info("Request Product Digital 2: ", newUser);
          return newUser;
        })
      : [];

    await Promise.all([...userPromises1, ...userPromises2]);

    return { message: message.success };
  } catch (error) {
    throw new ResponseError(500, error);
  } finally {
    await prismaClient.$disconnect();
  }
};

export const serviceListAccountSetup = async (request) => {
  try {
    const { username, sortBy } = request;
    logger.info("Request : ", request);

    const whereConditions = {
      // job_provider_id: {
      //   not: "0000",
      // },
      role: {
        in: ["product digital", "jobProvider"],
      },
    };

    if (username) {
      whereConditions.username = {
        contains: username,
        mode: status.insensitive,
      };
    }

    let orderBy = {};
    if (sortBy === "A-Z") {
      orderBy = {
        // username: "asc",
        name: "asc",
      };
    } else if (sortBy === "Z-A") {
      orderBy = {
        name: "desc",
      };
    } else {
      orderBy = {
        // username: "asc",
        created_at: "desc",
      };
    }

    const data = await prismaClient.users.findMany({
      where: whereConditions,
      orderBy: orderBy,
      include: {
        job_provider: {
          select: {
            id: true,
            name: true,
          },
        },
        user_access: {
          select: {
            inbox: true,
            remuneration: true,
          },
        },
      },
    });

    // return console.log(data)

    return data.map((user) => ({
      id: user.id,
      inbox: user.user_access?.[0]?.inbox || null,
      remuneration: user.user_access?.[0]?.remuneration || null,
      username: user.name,
      email: user.email,
      created_at: user.created_at,
      product_digital_name: user.job_provider?.name || null,
    }));
  } catch (error) {
    throw new ResponseError(500, error);
  } finally {
    await prismaClient.$disconnect();
  }
};

export const serviceEditAccountSetup = async (id, request) => {
  try {
    // Cek apakah user dengan id tersebut ada
    const user = await prismaClient.users.findUnique({
      where: {
        id: Number(id),
      },
    });

    // Jika user tidak ditemukan, lempar error
    if (!user) {
      throw new ResponseError(404, `User dengan ID ${id} tidak ditemukan`);
    }

    // Update user data
    const updatedUser = await prismaClient.users.update({
      where: {
        id: Number(id),
      },
      data: {
        email: request.email,
        name: request.username,
        updated_at: new Date(request.currentTime),
      },
    });
    // Update user_access data
    if (request.inbox || request.remuneraion) {
      await prismaClient.user_access.updateMany({
        where: {
          user_id: Number(id),
        },
        data: {
          inbox: request.inbox,
          remuneration: request.remuneraion,
          updatedAt: new Date(request.currentTime),
        },
      });
    }

    logger.info("Updated User: ", updatedUser);
    return { message: message.success };
  } catch (error) {
    throw new ResponseError(500, error);
  } finally {
    await prismaClient.$disconnect();
  }
};

export const serviceDeleteAccountSetup = async (id) => {
  try {
    // Cek apakah user dengan id tersebut ada
    const user = await prismaClient.users.findUnique({
      where: {
        id: Number(id),
      },
    });

    // Jika user tidak ditemukan, lempar error
    if (!user) {
      throw new ResponseError(404, `User dengan ID ${id} tidak ditemukan`);
    }

    // Hapus user_access terlebih dahulu
    const user_id_access = await prismaClient.user_access.deleteMany({
      where: {
        user_id: Number(id),
      },
    });
    console.log("line 443  id : " + user_id_access);

    // Hapus user
    const deletedUser = await prismaClient.users.delete({
      where: {
        id: Number(id),
      },
    });

    logger.info("Deleted User: ", deletedUser);
    return { message: message.success };
  } catch (error) {
    // Jika error adalah ResponseError, lempar langsung
    if (error instanceof ResponseError) {
      throw error;
    }
    // Jika error lain, lempar error 500
    throw new ResponseError(500, error.message || "Internal Server Error");
  } finally {
    await prismaClient.$disconnect();
  }
};
