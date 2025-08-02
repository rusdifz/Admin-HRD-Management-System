import moment from 'moment-timezone';
import 'dotenv/config';

const timezoneMiddleware = (req, res, next) => {
    moment.tz.setDefault(process.env.ZONE);
    const currentTime = moment().format(process.env.FORMAT_TIMEZONE);
    // const currentTime = moment().add(7, 'hours').format(process.env.FORMAT_TIMEZONE);
    
    req.timezone = moment.tz.guess();
    req.currentTime = new Date(currentTime).toISOString();
    // console.log(`Timezone set to: ${req.timezone}`);
    next();
};

export {timezoneMiddleware};