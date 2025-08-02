import { prismaClient } from "../../application/database/index.js";
import { message as message } from "../../helper/message/index.js";
import { logger } from "../../application/logging/index.js";
import crypto from "crypto";
import "dotenv/config";
import jwt from "jsonwebtoken";
import sha256 from "sha256";
import { JSONStringify, JSONParse } from "json-with-bigint";

const secretKey = process.env.SECRET_KEY;

export const authMiddleware = async (req, res, next) => {
  const authHeader = req.get("Authorization");

  if (!authHeader) {
    return res
      .status(401)
      .json({
        errors: message.unauthorized,
      })
      .end();
  }
  const token = authHeader.split(" ")[1];

  let decoded;

  try {
    decoded = jwt.verify(token, secretKey);
  } catch (err) {
    if (err.name === "TokenExpiredError") {
      return res
        .status(401)
        .json({
          errors: message.tokenExpired,
        })
        .end();
    } else {
      return res
        .status(401)
        .json({
          errors: message.invalidToken,
        })
        .end();
    }
  }

  if (!decoded) return;

  try {
    const user = await prismaClient.users.findFirst({
      where: {
        id: decoded.user_id,
      },
    });

    if (!user) {
      return res
        .status(404)
        .json({
          errors: message.unauthorized,
        })
        .end();
    }
    // } else if (user.platform_access !== 2) {
    //     return res.status(403).json({
    //         errors: message.accessDecline
    //     }).end();
    // }

    req.user = {
      user_id: user.id,
      username: user.username,
      user_role: user.roles,
      user_email: user.email,
      // platform_access: user.platform_access,
      parent_data: null,
    };

    next();
  } catch (error) {
    return res
      .status(500)
      .json({
        errors: message.internalServerError,
      })
      .end();
  }
  // next();
};

export const generateToken = (checkUsername) => {
  const payload = {
    user_id: checkUsername?.id,
    username: checkUsername?.username,
    user_role: checkUsername?.roles,
    user_email: checkUsername?.email,
    parent_data: null,
  };

  const payloadBigInt = JSONStringify(payload);
  const token = jwt.sign(JSONParse(payloadBigInt), secretKey, {
    expiresIn: "24h",
  });
  return token;
};

export const verifyToken = (token) => {
  try {
    const decoded = jwt.verify(token, secretKey);
    logger.info("Decode Token : ", decoded);
    return decoded;
  } catch (err) {
    logger.info("Invalid Token : ", err);
    return null;
  }
};

export const isPasswordValid = (inputPassword, storedHashedPassword) => {
  const hashedInputPassword = sha256(inputPassword);
  return hashedInputPassword === storedHashedPassword;
};

export const hashPassword = (inputPassword) => {
  return sha256(inputPassword);
};

export const generatePassword = () => {
  const chars = "ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789";
  let password = "";

  for (let i = 0; i < 6; i++) {
    const randomIndex = Math.floor(Math.random() * chars.length);
    password += chars[randomIndex];
  }

  const hashedPassword = sha256(password);

  return {
    hashedPassword,
    password,
  };
};
