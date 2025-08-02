import { prismaClient } from "../../application/database/index.js";
import { ResponseError } from "../../helper/error/global/index.js";
import { message as message, status } from "../../helper/message/index.js";
import { logger } from "../../application/logging/index.js";
import { v4 as uuid } from "uuid";

export const serviceListNotif = async (request) => {
  try {
    const { order, title, date, page = 1, limit = 10 } = request;

    logger.info("request : ", request);

    // Pagination
    const skip = (page - 1) * limit;
    const take = parseInt(limit, 10);

    const data = await prismaClient.blast_notifications.findMany({
      where: {
        // ...(title && { title: { contains: title, mode: status.insensitive } }),
        ...(title && { title: { contains: title } }),
        ...(date && { created_at: { gte: new Date(date) } }),
      },
      orderBy: {
        created_at: order === "asc" ? "asc" : "desc",
      },
      skip,
      take,
    });

    const formattedData = data.map((item) => {
      return {
        id: item.id,
        recipent_id: item.recipent_id,
        title: item.title,
        content: item.content,
        date: item.date,
        created_at: item.created_at,
        updated_at: item.updated_at,
        type_user: item.type_user,
        sender_id: item.sender_id,
        is_read: item.is_read,
      };
    });
    return formattedData;
  } catch (error) {
    throw new ResponseError(500, error);
  } finally {
    await prismaClient.$disconnect();
  }
};

export const serviceDetailNotif = async (request) => {
  const { notifId } = request;
  try {
    const data = await prismaClient.blast_notifications.findFirst({
      where: { id: notifId },
    });

    if (!data) {
      return { message: `Data with ID ${notifId} Not Found!` };
    }

    return data;
  } catch (error) {
    throw new ResponseError(500, error);
  } finally {
    await prismaClient.$disconnect();
  }
};

export const serviceCreateNotif = async (request) => {
  try {
    const { product_digital, title, content, user_id, currentTime } = request;

    logger.info("request : ", request);

    if (!product_digital || product_digital.length === 0) {
      throw new ResponseError(400, "Product digital is required");
    }

    const notifData = product_digital.map((product) => ({
      recipent_id: product,
      title: title,
      content: content,
      date: new Date(currentTime),
      created_at: new Date(),
      updated_at: new Date(),
      type_user: "user",
      sender_id: user_id,
      is_read: "false",
    }));

    logger.info("notif Data : ", notifData);
    const result = await prismaClient.blast_notifications.createMany({
      data: notifData,
    });

    return { message: message.success };
  } catch (error) {
    throw new ResponseError(500, error);
  } finally {
    await prismaClient.$disconnect();
  }
};

export const serviceDeleteNotif = async (request) => {
  const { notifId } = request;
  try {
    const dataCheck = await prismaClient.blast_notifications.findFirst({
      where: { id: notifId },
    });
    if (!dataCheck) {
      return { message: `Data with ID ${notifId} Not Found!` };
    }
    await prismaClient.blast_notifications.delete({
      where: {
        id: request.notifId,
      },
    });
    return { message: message.success };
  } catch (error) {
    throw new ResponseError(500, error);
  } finally {
    await prismaClient.$disconnect();
  }
};
