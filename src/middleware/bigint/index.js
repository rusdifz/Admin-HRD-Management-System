import { JSONParse, JSONStringify } from 'json-with-bigint';

export const bigintJsonMiddleware = (req, res, next) => {
// Parse request body jika menggunakan JSON
if (req.is('application/json')) {
    const originalBody = req.body;

    try {
    const parse = JSONStringify(originalBody);
    // console.log("parsed: "+parse);
    req.body = originalBody;
    } catch (err) {
    console.error('Failed to parse BigInt in request:', err.message);
    req.body = originalBody; // Fallback jika parsing gagal
    }
}

// Override res.json untuk serialisasi BigInt di response
const originalJson = res.json;
    res.json = function (data) {
        const serializedData = JSONStringify(data);
        const newParsed = JSONParse(serializedData);
        return originalJson.call(this, newParsed);
    };

    next();
};