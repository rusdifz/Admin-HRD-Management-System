import 'dotenv/config';
import express from "express";
import path from "path"
import fs from 'fs'
import helmet from "helmet"
import cors from "cors"
import multer from "multer";
import { fileURLToPath } from 'url';
import { rateLimit } from "express-rate-limit";
import { authMiddleware } from "../../middleware/auth/index.js";
import { timezoneMiddleware } from '../../middleware/timezone/index.js';
import { field, getUploadDir } from "../../helper/file/index.js";
import { publicRouter } from "../../route/public/index.js";
import { privateRouter } from "../../route/private/index.js";
import { errorMiddleware } from "../../middleware/error/index.js";
import {logger} from "../../application/logging/index.js";
import { privateRouterMitra } from '../../route/private/mitra.js';
import { privateRouterTalent } from '../../route/private/talent.js';
import {bigintJsonMiddleware } from '../../middleware/bigint/index.js';

const limiter = rateLimit({
    windowMs: 15 * 60 * 1000,
    max: Infinity,
    standardHeaders: true,
    legacyHeaders: false,
    message: "Too much pressing the screen please wait a while longer !!",
})

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const fileStorage = multer.diskStorage({
    destination: (req, file, cb) => {
        const username = req.user.user_id;
        const uploadDir = getUploadDir(file.fieldname, username);

        const customDir = path.join('./public',uploadDir);
        if (!fs.existsSync(customDir)) {
            fs.mkdirSync(customDir, { recursive: true });
            console.log(`Direktori dibuat: ${customDir}`);
        }
        cb(null, customDir);
    },
    filename: (req, file, cb) => {
        cb(null, new Date().getTime() + '-' + file.originalname.replace(/\s/g, ""));
        // cb(null,file.originalname.replace(/\s/g, ""));
    },
});

export const web = express();
web.use((req, res, next) => {
    const url = req.originalUrl;
    logger.info(`URL : ${url}`, { method: req.method, url: url });
    next();
});
web.use(express.json());
web.use(timezoneMiddleware);
web.use(cors({
    origin: "*",
    methods: "GET,HEAD,PUT,PATCH,POST,DELETE,OPTIONS",
    allowedHeaders: "Content-Type, Authorization",
}));
// web.use((req, res, next) => {
//     req.headers["Access-control-allow-origin"] = "*"
//     req.headers["Access-control-allow-methods"] = "GET, POST, PUT, DELETE, OPTIONS, PATCH"
//     req.headers["Access-control-allow-headers"] = "Content-Type, Authorization"
//     if (req.method === 'OPTIONS') {
//         res.header('Access-Control-Allow-Methods', 'PUT, POST, PATCH, DELETE, GET');
//         return res.status(200).json({});
//     }
//     next()
// })
// web.use(cors({origin: "*",}))
web.options('*', cors());
web.set('trust proxy', false);
// web.set('trust proxy', true);

web.use(helmet({crossOriginResourcePolicy: true}))
web.use(limiter)
web.use(express.json({ limit: "100mb" }))
web.use(express.urlencoded({ extended: true }))
// web.use(express.static(path.join(__dirname, "../static")));
web.use('/public', express.static(path.join(__dirname, "../public")));
web.use(publicRouter);
web.use(authMiddleware);
web.use(
    multer({
        storage: fileStorage,
        // fileFilter: fileFilter,
        // limits: {
        //     fileSize: 5 * 1024 * 1024, // 5MB limit in bytes
        // },
    }).fields([
        { name: process.env.FIELD_CV, maxCount: 1, maxSize: 5 * 1024 * 1024 },
        { name: process.env.FIELD_PHOTO_COMPANY, maxCount: 2, maxSize: 5 * 1024 * 1024 },
        { name: process.env.FIELD_PHOTO, maxCount: 2, maxSize: 5 * 1024 * 1024 },
        { name: process.env.FIELD_KTP, maxCount: 1, maxSize: 5 * 1024 * 1024 },
        { name: process.env.FIELD_FILE, maxCount: 1, maxSize: 5 * 1024 * 1024 },
        { name: process.env.FIELD_KK, maxCount: 1, maxSize: 5 * 1024 * 1024 },
        { name: process.env.FIELD_NPWP, maxCount: 1, maxSize: 5 * 1024 * 1024 },
        { name: process.env.FIELD_BPJS, maxCount: 1, maxSize: 5 * 1024 * 1024 },
        { name: process.env.FIELD_FILE_ANSWER, maxCount: 1, maxSize: 5 * 1024 * 1024 },
        { name: process.env.FIELD_FILE_ATTACHMENT, maxCount: 1, maxSize: 5 * 1024 * 1024 },
        { name: process.env.FIELD_FILE_MESSAGE, maxCount: 1, maxSize: 5 * 1024 * 1024 },
        { name: process.env.FIELD_FILE_NON_SELECTION, maxCount: 1 },
        { name: process.env.FIELD_FILE_PROFILE, maxCount: 1, maxSize: 5 * 1024 * 1024 },
        { name: process.env.FIELD_FILE_CONTRACT, maxCount: 1, maxSize: 5 * 1024 * 1024 },
        { name: field.FIELD_FILE_SEND, maxCount: 1, maxSize: 5 * 1024 * 1024 },
        { name: field.FIELD_FILE_EMPLOYEE_SEND, maxCount: 1, maxSize: 5 * 1024 * 1024 },
        { name: field.FIELD_FILE_FULL_SIGNED, maxCount: 1, maxSize: 5 * 1024 * 1024 },
    ])
);
web.use(bigintJsonMiddleware);
web.use(privateRouter);
web.use(privateRouterMitra)
web.use(privateRouterTalent)
web.use(errorMiddleware);