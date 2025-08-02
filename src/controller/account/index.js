import {
  serviceAccountSetup,
  serviceListAccountSetup,
  serviceEditAccountSetup,
  serviceDeleteAccountSetup,
} from "../../service/account/index.js";

// product_digital (name)
// users (username, email, password, roles, product_digital_id, platform_access)
// users_access (inbox, remunarasi)

export const createAccountSetup = async (req, res, next) => {
  try {
    const user_id = req.user.user_id;
    const request = req.body;
    request.user_id = user_id;
    request.currentTime = req.currentTime;
    const result = await serviceAccountSetup(request);
    res.status(200).json({
      data: result,
    });
  } catch (e) {
    next(e);
  }
};

export const listAccountSetup = async (req, res, next) => {
  try {
    const user_id = req.user.user_id;
    const request = req.body;
    request.user_id = user_id;
    request.username = req.query.username;
    request.sortBy = req.query.sort;
    const result = await serviceListAccountSetup(request);
    res.status(200).json({
      data: result,
    });
  } catch (e) {
    next(e);
  }
};

export const editAccountSetup = async (req, res, next) => {
  try {
    const { id } = req.params;
    const request = req.body;
    request.currentTime = req.currentTime;
    const result = await serviceEditAccountSetup(id, request);
    res.status(200).json({
      data: result,
    });
  } catch (e) {
    next(e);
  }
};

export const deleteAccountSetup = async (req, res, next) => {
  try {
    const { id } = req.params;
    const result = await serviceDeleteAccountSetup(id);
    res.status(200).json({
      data: result,
    });
  } catch (e) {
    next(e);
  }
};
