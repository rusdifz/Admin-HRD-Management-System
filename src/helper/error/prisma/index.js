import { ResponseError } from '../global/index.js';

const prismaErrorHandler = (err) => {
    switch (err.code) {
        case 'P2002':{
            const fields = err.meta?.target ? ` on the fields: (${err.meta.target.join(', ')})` : '';
            throw new ResponseError(400, `Unique constraint violation${fields}. Please check your input.`);
        }
        case 'P2003':
            throw new ResponseError(400, 'Foreign key constraint violation. Related record not found.');
        case 'P2025':
            throw new ResponseError(404, 'Record not found.');
        case 'P2011':
            throw new ResponseError(400, 'Null constraint violation. A required field is missing.');
        case 'P2014':
            throw new ResponseError(400, 'Cannot delete record due to foreign key constraints.');
        case 'P2001':
            throw new ResponseError(404, 'No matching record found for the query.');
        case 'P2024':
            throw new ResponseError(408, 'The operation timed out.');
        case 'P2010':
            throw new ResponseError(400, 'Invalid raw query provided.');
        case 'P2015':
            throw new ResponseError(400, 'Related record is required.');
        default:
            throw new ResponseError(500, 'An unexpected error occurred.');
    }
};

export { prismaErrorHandler };
