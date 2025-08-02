import { logger } from "./application/logging/index.js";
import { web } from "./application/web/index.js";
import 'dotenv/config'; 

web.listen(process.env.PORT, () => {
    logger.info("App Start");
    console.log(`
    =====================================
    
        L I S T E N  T O  P O R T ${process.env.PORT}
    
    =====================================
    `)
});
