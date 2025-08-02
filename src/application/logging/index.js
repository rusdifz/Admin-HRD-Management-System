import winston from "winston";
import { JSONParse, JSONStringify } from 'json-with-bigint';

export const logger = winston.createLogger({
    level: "info",
    format: winston.format.combine(
        winston.format.timestamp(),
        winston.format.printf(({ level, message, timestamp, ...metadata }) => {
            let logMessage = `${timestamp} [${level.toUpperCase()}]: ${message}`;
            if (Object.keys(metadata).length > 0) {
                // logMessage += ` ${JSON.stringify(metadata, null, 2)}`;                metadata = removeCircularReferences(metadata);
                logMessage += ` ${JSONStringify(metadata, null, 2)}`;
            }
            return logMessage;
        })
    ),
    transports: [
        new winston.transports.Console({})
    ]
});