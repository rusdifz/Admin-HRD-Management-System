import {
  serviceGetListAllAvailablePosition,
  serviceListEmployeeTalentExpense,
  serviceListFluktuatif,
} from "../../service/dashboard/index.js";

export const getListDashboard_old = async (req, res, next) => {
  try {
    const user_id = req.user.user_id;
    const request = req.body;
    request.user_id = user_id;
    request.currentTime = req.currentTime;
    request.year = req.year;
    request.month = req.month;
    request.provider = req.provider;
    const result = await serviceListEmployeeTalentExpense(request);
    res.status(200).json({
      data: result,
    });
  } catch (e) {
    next(e);
  }
};
export const getListDashboard = async (req, res, next) => {
  try {
    const user_id = req.user.user_id;
    const request = {
      ...req.body,
      user_id,
      currentTime: req.currentTime,
      year: req.query.year,
      month: req.query.month,
      provider: req.query.provider, // Ambil provider dari query parameter
      page: req.query.page ? parseInt(req.query.page, 10) : 1, // Default ke 1
      limit: req.query.limit ? parseInt(req.query.limit, 10) : 10, // Default ke 10
    };

    const result = await serviceListEmployeeTalentExpense(request);
    res.status(200).json({
      data: result,
    });
  } catch (e) {
    next(e);
  }
};

export const getFluktuatif = async (req, res, next) => {
  try {
    const user_id = req.user.user_id;
    const request = {
      ...req.body,
      user_id,
      currentTime: req.currentTime,
      year: req.query.year,
      page: req.query.page ? parseInt(req.query.page, 10) : 1, // Default ke 1
      limit: req.query.limit ? parseInt(req.query.limit, 10) : 10, // Default ke 10
    };
    const result = await serviceListFluktuatif(request);
    res.status(200).json({
      data: result,
    });
  } catch (e) {
    next(e);
  }
};

export const getListAllAvailablePosition = async(req, res, next) => {
  try {
    const user_id = req.user.user_id;
    const request = {
      ...req.body,
      user_id,
      currentTime: req.currentTime,
      year: req.query.year,
      provider_id: req.query.provider_id,
      month: req.query.month,
    };
      const result = await serviceGetListAllAvailablePosition(request);
      res.status(200).json({
        data: result,
      });
  } catch (e) {
    next(e)
  }
}
