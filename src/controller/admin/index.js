import "dotenv/config";
import moment from "moment-timezone";

import { getDomain } from "../../utils/domain/index.js";

import {
  serviceLoginAdmin,
  serviceForgetAdmin,
  serviceEditAccountAdmin,
  serviceCreateAccountAdmin,
  serviceDetailAccountAdmin,
  serviceListAccountAdmin,
} from "../../service/admin/index.js";

export const login = async (req, res, next) => {
  try {
    const request = req.body;
    request.currentTime = req.currentTime;
    const result = await serviceLoginAdmin(request);
    res.status(200).json({
      data: result,
    });
  } catch (e) {
    next(e);
  }
};

export const forget = async (req, res, next) => {
  try {
    const request = req.body;
    const result = await serviceForgetAdmin(request);
    res.status(200).json({
      data: result,
    });
  } catch (e) {
    next(e);
  }
};

export const editAdminAccount = async (req, res, next) => {
  try {
    const currentTime = moment()
      .add(7, "hours")
      .format(process.env.FORMAT_TIMEZONE);
    const user_id = req.user.user_id;
    const request = req.body;
    request.user_id = user_id;
    request.currentTime = new Date(currentTime).toISOString();
    const result = await serviceEditAccountAdmin(req.files, request);
    res.status(200).json({
      data: result,
    });
  } catch (e) {
    next(e);
  }
};

export const detailAdminAccount = async (req, res, next) => {
  try {
    const currentTime = moment()
      .add(7, "hours")
      .format(process.env.FORMAT_TIMEZONE);
    const user_id = req.user.user_id;
    const request = req.body;
    const domain = getDomain(req);
    const { id } = req.query;
    request.user_id = id ? id : user_id;
    request.currentTime = new Date(currentTime).toISOString();
    const result = await serviceDetailAccountAdmin(request, domain);
    res.status(200).json({
      data: result,
    });
  } catch (e) {
    next(e);
  }
};

export const listAdminAccount = async (req, res, next) => {
  try {
    const domain = getDomain(req);
    const result = await serviceListAccountAdmin(req.query, domain);
    res.status(200).json({
      data: result,
    });
  } catch (e) {
    next(e);
  }
};

export const createAdminAccount = async (req, res, next) => {
  try {
    const request = req.body;
    request.user_id = req.user.user_id;
    request.currentTime = req.currentTime;
    const result = await serviceCreateAccountAdmin(request);
    res.status(200).json({
      data: result,
    });
  } catch (e) {
    next(e);
  }
};
